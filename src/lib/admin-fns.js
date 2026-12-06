import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-middleware";

const APP_URL = "https://lawnatq-kids-art.base44.app";
const LOGIN_URL = `${APP_URL}/login`;
const CONTACT_EMAIL = "lonotq@gmail.com";
const SENDER_NAME = "فريق لونُطق";

const DECISION_STATUS = {
  approve: "approved",
  reject: "rejected",
  needs_information: "needs_information",
  suspend: "suspended",
  reactivate: "approved",
};

const DECISION_ACTION = {
  approve: "approve",
  reject: "reject",
  needs_information: "request_information",
  suspend: "suspend",
  reactivate: "reactivate",
};

function messageFor(decision, profile, note) {
  const name = profile.full_name || "";
  if (decision === "approve" || decision === "reactivate") {
    return {
      subject: "تم قبول طلب انضمامك إلى لونُطق",
      title: "تم اعتماد حسابك في لونُطق",
      body:
        `مرحبًا ${name},\n\n` +
        "يسعدنا إبلاغك بأنه تمت مراجعة طلب انضمامك إلى منصة لونُطق واعتماده بنجاح.\n\n" +
        "نرحب بك ضمن مجتمع المختصين، ويمكنك الآن تسجيل الدخول إلى حسابك والوصول إلى لوحة المختص لاستكمال إعداد ملفك المهني.\n\n" +
        "شكرًا لثقتك بلونُطق، ونتطلع إلى أن تكون جزءًا من رحلتنا.\n\n" +
        `رابط تسجيل الدخول: ${LOGIN_URL}\n\nفريق لونُطق`,
    };
  }
  if (decision === "reject") {
    return {
      subject: "بخصوص طلب انضمامك إلى لونُطق",
      title: "تم رفض طلب الانضمام",
      body:
        `مرحبًا ${name},\n\n` +
        "نشكرك على اهتمامك بالانضمام إلى منصة لونُطق. بعد مراجعة طلبك، نعتذر عن عدم قبول طلب الانضمام في الوقت الحالي." +
        (note ? `\n\nسبب الرفض: ${note}` : "") +
        `\n\nللاستفسار، يمكنك التواصل مع فريق لونُطق عبر البريد الإلكتروني: ${CONTACT_EMAIL}` +
        "\n\nفريق لونُطق",
    };
  }
  if (decision === "needs_information") {
    return {
      subject: "مطلوب استكمال بيانات طلبك في لونُطق",
      title: "مطلوب استكمال بيانات طلبك",
      body:
        `مرحبًا ${name},\n\n` +
        "نراجع طلب انضمامك إلى لونُطق، ونحتاج إلى استكمال البيانات أو المستندات التالية:\n\n" +
        `${note}\n\n` +
        `يمكنك تعديل بياناتك وإعادة إرسال الطلب من صفحة حالة الطلب بعد تسجيل الدخول: ${APP_URL}/specialist/status\n\n` +
        `للاستفسار، يمكنك التواصل مع فريق لونُطق عبر البريد الإلكتروني: ${CONTACT_EMAIL}\n\nفريق لونُطق`,
    };
  }
  return {
    subject: "تم إيقاف حسابك في لونُطق",
    title: "تم إيقاف الحساب",
    body:
      `مرحبًا ${name},\n\n` +
      "تم إيقاف حسابك في منصة لونُطق من قبل الإدارة، ولن يظهر ملفك في دليل المختصين حتى إعادة التفعيل." +
      (note ? `\n\nملاحظات: ${note}` : "") +
      "\n\nفريق لونُطق",
  };
}

// Real delivery only: the caller reports exactly what the provider answered.
async function deliver(service, profile, message) {
  if (!profile.email) return { status: "not_sent", error: "لا يوجد بريد مسجل" };
  try {
    const result = await service.integrations.Core.SendEmail({
      to: profile.email,
      from_name: SENDER_NAME,
      subject: message.subject,
      body: message.body,
      category: "transactional",
    });
    if (result && result.success === false) {
      return { status: "failed", error: result.reason || result.message || "send_failed" };
    }
    return { status: "sent", error: "" };
  } catch (err) {
    return { status: "failed", error: err?.message || "send_failed" };
  }
}

async function audit(service, admin, payload) {
  try {
    await service.entities.AdminAuditLog.create({
      admin_id: admin.id,
      admin_name: admin.full_name || admin.email || "",
      ...payload,
    });
  } catch {
    // an audit write must never roll back the decision itself
  }
}

/* ------------------------------------------------------------------ */
/* Overview + lists                                                     */
/* ------------------------------------------------------------------ */

export const adminOverview = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    const service = context.getBase44().asServiceRole;
    const P = service.entities.SpecialistProfile;
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

    const [pending, needs, approved, rejected, suspended, approvedRows, weekRows] = await Promise.all([
      P.count({ status: "pending" }),
      P.count({ status: "needs_information" }),
      P.count({ status: "approved" }),
      P.count({ status: "rejected" }),
      P.count({ status: "suspended" }),
      P.filter({ status: "approved" }, { limit: 500 }),
      P.filter({ created_date: { $gte: weekAgo } }, { limit: 200 }),
    ]);

    const rows = Array.isArray(approvedRows) ? approvedRows : approvedRows?.items ?? [];
    const fresh = Array.isArray(weekRows) ? weekRows : weekRows?.items ?? [];
    return {
      total: pending + needs + approved + rejected + suspended,
      pending,
      needs_information: needs,
      approved,
      rejected,
      suspended,
      new_this_week: fresh.length,
      active: rows.filter((row) => row.visible !== false).length,
    };
  });

export const listSpecialistRequests = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(
    z.object({
      status: z.string().max(40).optional().default("all"),
      specialty: z.string().max(120).optional().default(""),
      q: z.string().max(120).optional().default(""),
      from: z.string().max(30).optional().default(""),
    }),
  )
  .handler(async ({ context, data }) => {
    const service = context.getBase44().asServiceRole;
    const query = {};
    if (data.status && data.status !== "all") query.status = data.status;
    if (data.specialty) query.specialty = data.specialty;
    if (data.from) query.created_date = { $gte: new Date(`${data.from}T00:00:00+03:00`).toISOString() };

    const page = await service.entities.SpecialistProfile.filter(query, { sort: "-created_date", limit: 200 });
    const rows = Array.isArray(page) ? page : page?.items ?? [];
    const q = data.q.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (row) =>
        (row.full_name || "").toLowerCase().includes(q) || (row.email || "").toLowerCase().includes(q),
    );
  });

export const listManagedSpecialists = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(
    z.object({
      specialty: z.string().max(120).optional().default(""),
      q: z.string().max(120).optional().default(""),
    }),
  )
  .handler(async ({ context, data }) => {
    const service = context.getBase44().asServiceRole;
    const page = await service.entities.SpecialistProfile.filter(
      { status: { $in: ["approved", "suspended"] } },
      { sort: "-created_date", limit: 200 },
    );
    const rows = Array.isArray(page) ? page : page?.items ?? [];
    const q = data.q.trim().toLowerCase();
    return rows.filter((row) => {
      if (data.specialty && row.specialty !== data.specialty) return false;
      if (!q) return true;
      return (row.full_name || "").toLowerCase().includes(q) || (row.email || "").toLowerCase().includes(q);
    });
  });

export const recentAdminAudit = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    const page = await context
      .getBase44()
      .asServiceRole.entities.AdminAuditLog.filter({}, { sort: "-created_date", limit: 40 });
    return Array.isArray(page) ? page : page?.items ?? [];
  });

export const listSpecialistAudit = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(z.object({ target_id: z.string().min(1) }))
  .handler(async ({ context, data }) => {
    const service = context.getBase44().asServiceRole;
    const page = await service.entities.AdminAuditLog.filter(
      { target_id: data.target_id },
      { sort: "-created_date", limit: 60 },
    );
    return Array.isArray(page) ? page : page?.items ?? [];
  });

/* ------------------------------------------------------------------ */
/* Decisions                                                            */
/* ------------------------------------------------------------------ */

export const decideSpecialist = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(
    z.object({
      id: z.string().min(1),
      decision: z.enum(["approve", "reject", "needs_information", "suspend", "reactivate"]),
      note: z.string().max(2000).optional().default(""),
    }),
  )
  .handler(async ({ context, data }) => {
    const service = context.getBase44().asServiceRole;
    const profile = await service.entities.SpecialistProfile.get(data.id).catch(() => null);
    if (!profile) return { ok: false, reason: "not_found" };

    const note = data.note.trim();
    if (data.decision === "needs_information" && note.length < 3) {
      return { ok: false, reason: "note_required" };
    }

    const nextStatus = DECISION_STATUS[data.decision];
    const now = new Date().toISOString();
    const message = messageFor(data.decision, profile, note);

    const patch = {
      status: nextStatus,
      reviewed_at: now,
      reviewed_by: context.user.full_name || context.user.email || "",
      reviewed_by_id: context.user.id,
      review_note: note,
      submitted_at: profile.submitted_at || profile.created_date || now,
      visible: data.decision === "suspend" ? false : true,
    };
    if (data.decision === "reject") patch.rejection_reason = note;
    if (data.decision === "needs_information") patch.info_request = note;
    if (data.decision === "approve" || data.decision === "reactivate") {
      patch.rejection_reason = "";
      patch.info_request = "";
    }

    await service.entities.SpecialistProfile.update(profile.id, patch);

    // In-app notification (always) + real email (result reported honestly).
    try {
      await service.entities.Notification.create({
        user_id: profile.created_by_id,
        title: message.title,
        body: note && data.decision !== "approve" ? `${message.title}. ${note}` : message.title,
        kind: "specialist_review",
        link: "/specialist/status",
      });
    } catch {
      // the decision still stands without the in-app notification
    }

    const email = await deliver(service, profile, message);

    await service.entities.SpecialistProfile
      .update(profile.id, {
        email_status: email.status,
        email_sent_at: email.status === "sent" ? now : profile.email_sent_at || "",
        email_error: email.error || "",
      })
      .catch(() => null);

    await audit(service, context.user, {
      action: DECISION_ACTION[data.decision],
      target_id: profile.id,
      target_name: profile.full_name || "",
      from_status: profile.status,
      to_status: nextStatus,
      detail: note,
    });

    return { ok: true, status: nextStatus, email };
  });

export const setSpecialistVisibility = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(z.object({ id: z.string().min(1), visible: z.boolean() }))
  .handler(async ({ context, data }) => {
    const service = context.getBase44().asServiceRole;
    const profile = await service.entities.SpecialistProfile.get(data.id).catch(() => null);
    if (!profile) return { ok: false, reason: "not_found" };
    if (profile.status !== "approved") return { ok: false, reason: "not_approved" };

    await service.entities.SpecialistProfile.update(profile.id, { visible: data.visible });
    await audit(service, context.user, {
      action: "visibility",
      target_id: profile.id,
      target_name: profile.full_name || "",
      from_status: profile.status,
      to_status: profile.status,
      detail: data.visible ? "إظهار في الدليل" : "إخفاء من الدليل",
    });
    return { ok: true };
  });

export const updateSpecialistByAdmin = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(
    z.object({
      id: z.string().min(1),
      full_name: z.string().min(2).max(120).optional(),
      specialty: z.string().max(120).optional(),
      qualification: z.string().max(200).optional(),
      workplace: z.string().max(160).optional(),
      years_experience: z.number().min(0).max(60).optional(),
      bio: z.string().max(1500).optional(),
      phone: z.string().max(30).optional(),
    }),
  )
  .handler(async ({ context, data }) => {
    const service = context.getBase44().asServiceRole;
    const profile = await service.entities.SpecialistProfile.get(data.id).catch(() => null);
    if (!profile) return { ok: false, reason: "not_found" };

    const { id, ...patch } = data;
    const safe = Object.fromEntries(
      Object.entries(patch).filter(([, value]) => value !== undefined && value !== ""),
    );
    await service.entities.SpecialistProfile.update(id, safe);
    await audit(service, context.user, {
      action: "update",
      target_id: id,
      target_name: profile.full_name || "",
      from_status: profile.status,
      to_status: profile.status,
      detail: Object.keys(safe).join(", "),
    });
    return { ok: true };
  });