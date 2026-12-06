import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const MAX_BODY = 2000;

// filter() returns a page when given options, an array otherwise.
const toArray = (page) => (Array.isArray(page) ? page : page?.items ?? []);

async function ownProfile(service, userId) {
  const rows = await service.entities.SpecialistProfile.filter({ created_by_id: userId });
  return Array.isArray(rows) ? rows[0] || null : null;
}

async function parentName(base44, user) {
  const rows = await base44.entities.ParentProfile.filter({ created_by_id: user.id }).catch(() => []);
  return rows[0]?.full_name || user.full_name || user.email;
}

// One thread per parent + specialist pair, built from appointments and messages.
export const listChatThreads = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const service = context.getBase44().asServiceRole;
    const profile = await ownProfile(service, context.user.id);
    const isSpecialist = Boolean(profile && profile.status === "approved");

    const appointments = toArray(
      await service.entities.Appointment.filter(
        isSpecialist ? { specialist_id: profile.id } : { parent_id: context.user.id },
        { sort: "-created_date", limit: 200 },
      ),
    );
    const messages = toArray(
      await service.entities.Message.filter(
        isSpecialist ? { specialist_user_id: context.user.id } : { parent_id: context.user.id },
        { sort: "-created_date", limit: 400 },
      ),
    );

    // A conversation only opens once the specialist has accepted the request.
    const accepted = appointments.filter((item) => ["confirmed", "completed"].includes(item.status));
    const allowedPairs = new Set(accepted.map((item) => `${item.parent_id}|${item.specialist_id}`));

    const threads = new Map();
    const ensure = (key, seed) => {
      if (!threads.has(key)) threads.set(key, { key, ...seed, last: "", at: "", unread: 0 });
      return threads.get(key);
    };

    for (const appointment of accepted) {
      const key = isSpecialist ? appointment.parent_id : appointment.specialist_id;
      if (!key) continue;
      ensure(key, {
        title: isSpecialist ? appointment.parent_name || "ولي أمر" : appointment.specialist_name || "مختص",
        subtitle: appointment.child_name || "",
        parent_id: appointment.parent_id,
        specialist_id: appointment.specialist_id,
      });
    }

    for (const message of messages) {
      if (!allowedPairs.has(`${message.parent_id}|${message.specialist_id}`)) continue;
      const key = isSpecialist ? message.parent_id : message.specialist_id;
      const thread = ensure(key, {
        title: isSpecialist ? message.parent_name || "ولي أمر" : message.specialist_name || "مختص",
        subtitle: "",
        parent_id: message.parent_id,
        specialist_id: message.specialist_id,
      });
      if (!thread.at) {
        thread.last = message.body;
        thread.at = message.created_date;
      }
      const unread = isSpecialist
        ? !message.read_by_specialist && message.sender_role === "parent"
        : !message.read_by_parent && message.sender_role === "specialist";
      if (unread) thread.unread += 1;
    }

    return [...threads.values()].sort((a, b) => String(b.at).localeCompare(String(a.at)));
  });

export const listChatMessages = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ specialist_id: z.string().min(1), parent_id: z.string().min(1) }))
  .handler(async ({ context, data }) => {
    const service = context.getBase44().asServiceRole;
    const profile = await ownProfile(service, context.user.id);
    const allowed = (profile && profile.id === data.specialist_id) || data.parent_id === context.user.id;
    if (!allowed) throw Object.assign(new Error("Forbidden"), { status: 403 });

    const accepted = toArray(
      await service.entities.Appointment.filter({
        parent_id: data.parent_id,
        specialist_id: data.specialist_id,
        status: { $in: ["confirmed", "completed"] },
      }),
    );
    if (accepted.length === 0) throw Object.assign(new Error("Forbidden"), { status: 403 });

    return toArray(
      await service.entities.Message.filter(
        { specialist_id: data.specialist_id, parent_id: data.parent_id },
        { sort: "created_date", limit: 200 },
      ),
    );
  });

export const markChatRead = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ specialist_id: z.string().min(1), parent_id: z.string().min(1) }))
  .handler(async ({ context, data }) => {
    const service = context.getBase44().asServiceRole;
    const profile = await ownProfile(service, context.user.id);
    const asSpecialist = Boolean(profile && profile.id === data.specialist_id);
    if (!asSpecialist && data.parent_id !== context.user.id) {
      throw Object.assign(new Error("Forbidden"), { status: 403 });
    }

    await service.entities.Message.updateMany(
      {
        specialist_id: data.specialist_id,
        parent_id: data.parent_id,
        ...(asSpecialist ? { read_by_specialist: false } : { read_by_parent: false }),
      },
      { $set: asSpecialist ? { read_by_specialist: true } : { read_by_parent: true } },
    );
    return { ok: true };
  });

export const sendChatMessage = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      specialist_id: z.string().min(1),
      parent_id: z.string().optional().default(""),
      body: z.string().min(1).max(MAX_BODY),
    }),
  )
  .handler(async ({ context, data }) => {
    const base44 = context.getBase44();
    const service = base44.asServiceRole;

    const profile = await service.entities.SpecialistProfile.get(data.specialist_id).catch(() => null);
    if (!profile) return { ok: false, reason: "specialist_not_found" };

    const asSpecialist = profile.created_by_id === context.user.id;
    const parentId = asSpecialist ? data.parent_id : context.user.id;
    if (!parentId) return { ok: false, reason: "missing_parent" };

    const appointments = toArray(
      await service.entities.Appointment.filter({ parent_id: parentId, specialist_id: profile.id }),
    );
    // Chat stays closed until the specialist accepts the appointment request.
    const appointment = appointments.find((item) => ["confirmed", "completed"].includes(item.status)) || null;
    if (!appointment) return { ok: false, reason: "no_appointment" };

    const body = data.body.trim();
    if (!body) return { ok: false, reason: "empty" };

    const message = await service.entities.Message.create({
      parent_id: parentId,
      parent_name: asSpecialist ? appointment?.parent_name || "ولي أمر" : await parentName(base44, context.user),
      specialist_id: profile.id,
      specialist_user_id: profile.created_by_id,
      specialist_name: profile.full_name || "مختص",
      sender_id: context.user.id,
      sender_role: asSpecialist ? "specialist" : "parent",
      body,
      read_by_parent: !asSpecialist,
      read_by_specialist: asSpecialist,
    });

    await service.entities.Notification.create({
      user_id: asSpecialist ? parentId : profile.created_by_id,
      title: asSpecialist ? "رسالة من المختص" : "رسالة من ولي الأمر",
      body: body.slice(0, 140),
      kind: "message",
      link: asSpecialist ? "/parent/messages" : "/specialist/messages",
    }).catch(() => null);

    return { ok: true, message };
  });