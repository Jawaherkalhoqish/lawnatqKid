import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-middleware";
import { PRIMARY_ADMIN_EMAIL } from "@/lib/adminAccess";

const list = (page) => (Array.isArray(page) ? page : page?.items ?? []);
const CONTENT_ENTITIES = {
  drawings: "Drawing",
  stories: "Story",
  activities: "ActivityLog",
  moods: "MoodLog",
};
const CONTENT_KIND = z.enum(["drawings", "stories", "activities", "moods"]);
const DAY = 24 * 60 * 60 * 1000;

/* ------------------------------------------------------------------ */
/* Overview + reports                                                   */
/* ------------------------------------------------------------------ */

export const platformOverview = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    const s = context.getBase44().asServiceRole;
    const safeCount = (query, entity) => s.entities[entity].count(query).catch(() => 0);
    const [parents, children, drawings, stories, activities, messages, appointments, subscriptions] =
      await Promise.all([
        safeCount({}, "ParentProfile"),
        safeCount({}, "Child"),
        safeCount({}, "Drawing"),
        safeCount({}, "Story"),
        safeCount({}, "ActivityLog"),
        safeCount({ status: "new" }, "ContactMessage"),
        safeCount({ status: { $in: ["pending", "confirmed"] } }, "Appointment"),
        safeCount({ status: "active" }, "Subscription"),
      ]);
    return {
      parents,
      children,
      drawings,
      stories,
      activities,
      messages,
      appointments,
      subscriptions,
    };
  });

export const adminWeeklyStats = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    const s = context.getBase44().asServiceRole;
    const now = Date.now();
    const weekAgo = new Date(now - 7 * DAY).toISOString();
    const safeCount = (query, entity) => s.entities[entity].count(query).catch(() => 0);

    const days = Array.from({ length: 7 }, (_, index) => {
      const start = new Date(now - (6 - index) * DAY);
      start.setHours(0, 0, 0, 0);
      return {
        key: start.toISOString().slice(0, 10),
        from: start.toISOString(),
        to: new Date(start.getTime() + DAY).toISOString(),
      };
    });

    const [
      approvedSpecialists,
      bookedAppointments,
      newAppointments,
      activitiesWeek,
      drawingsWeek,
      storiesWeek,
      moodsWeek,
      activeRows,
    ] = await Promise.all([
      safeCount({ status: "approved" }, "SpecialistProfile"),
      safeCount({ status: { $in: ["pending", "confirmed", "reschedule_requested"] } }, "Appointment"),
      safeCount({ created_date: { $gte: weekAgo } }, "Appointment"),
      safeCount({ created_date: { $gte: weekAgo } }, "ActivityLog"),
      safeCount({ created_date: { $gte: weekAgo } }, "Drawing"),
      safeCount({ created_date: { $gte: weekAgo } }, "Story"),
      safeCount({ created_date: { $gte: weekAgo } }, "MoodLog"),
      s.entities.ActivityLog
        .aggregate({ query: { created_date: { $gte: weekAgo } }, groupBy: "child_id" })
        .catch(() => ({ rows: [] })),
    ]);

    const perDay = await Promise.all(
      days.map((day) =>
        s.entities.ActivityLog
          .count({ created_date: { $gte: day.from, $lt: day.to } })
          .catch(() => 0),
      ),
    );

    return {
      approvedSpecialists,
      bookedAppointments,
      newAppointments,
      activeChildren: (activeRows?.rows ?? []).length,
      activitiesWeek,
      drawingsWeek,
      storiesWeek,
      moodsWeek,
      days: days.map((day, index) => ({ key: day.key, count: perDay[index] })),
    };
  });

export const platformReports = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    const s = context.getBase44().asServiceRole;
    const weekAgo = new Date(Date.now() - 7 * DAY).toISOString();
    const [activityByType, moodsByType, drawingsWeek, storiesWeek, recent, subsByPlan] = await Promise.all([
      s.entities.ActivityLog.aggregate({ query: {}, groupBy: "activity_type" }).catch(() => ({ rows: [] })),
      s.entities.MoodLog.aggregate({ query: {}, groupBy: "mood" }).catch(() => ({ rows: [] })),
      s.entities.Drawing.count({ created_date: { $gte: weekAgo } }).catch(() => 0),
      s.entities.Story.count({ created_date: { $gte: weekAgo } }).catch(() => 0),
      s.entities.ActivityLog.filter({}, { sort: "-created_date", limit: 25 }),
      s.entities.Subscription.aggregate({ query: {}, groupBy: "plan" }).catch(() => ({ rows: [] })),
    ]);
    return {
      activityByType: activityByType?.rows ?? [],
      moods: moodsByType?.rows ?? [],
      subscriptions: subsByPlan?.rows ?? [],
      drawingsWeek,
      storiesWeek,
      recent: list(recent),
    };
  });

/* ------------------------------------------------------------------ */
/* Parents and children                                                 */
/* ------------------------------------------------------------------ */

export const listAccounts = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    const s = context.getBase44().asServiceRole;
    const [parentPage, childPage, subPage] = await Promise.all([
      s.entities.ParentProfile.filter({}, { sort: "-created_date", limit: 200 }),
      s.entities.Child.filter({}, { limit: 500 }),
      s.entities.Subscription.filter({}, { limit: 200 }),
    ]);
    const children = list(childPage);
    const subscriptions = list(subPage);

    return list(parentPage).map((parent) => {
      const owner = parent.created_by_id;
      return {
        id: parent.id,
        full_name: parent.full_name,
        email: parent.email,
        phone: parent.phone || "",
        created_date: parent.created_date,
        children: children
          .filter((child) => child.parent_id === owner || child.created_by_id === owner)
          .map((child) => ({ id: child.id, name: child.name, age: child.age, avatar: child.avatar })),
        subscription: subscriptions.find((sub) => sub.parent_id === owner) || null,
      };
    });
  });

export const deleteChildAccount = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(z.object({ child_id: z.string().min(1) }))
  .handler(async ({ context, data }) => {
    const s = context.getBase44().asServiceRole;
    const child = await s.entities.Child.get(data.child_id).catch(() => null);
    if (!child) return { ok: false, reason: "not_found" };

    await Promise.all([
      s.entities.Drawing.deleteMany({ child_id: child.id }).catch(() => null),
      s.entities.Story.deleteMany({ child_id: child.id }).catch(() => null),
      s.entities.ActivityLog.deleteMany({ child_id: child.id }).catch(() => null),
      s.entities.MoodLog.deleteMany({ child_id: child.id }).catch(() => null),
    ]);
    await s.entities.Child.delete(child.id);
    return { ok: true };
  });

/* ------------------------------------------------------------------ */
/* Creative content                                                     */
/* ------------------------------------------------------------------ */

export const listContent = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(z.object({ kind: CONTENT_KIND, q: z.string().max(120).optional().default("") }))
  .handler(async ({ context, data }) => {
    const s = context.getBase44().asServiceRole;
    const page = await s.entities[CONTENT_ENTITIES[data.kind]].filter({}, { sort: "-created_date", limit: 200 });
    const rows = list(page);

    const childIds = [...new Set(rows.map((row) => row.child_id).filter(Boolean))];
    const children = childIds.length
      ? list(await s.entities.Child.filter({ id: { $in: childIds } }, { limit: 500 }))
      : [];
    const nameOf = Object.fromEntries(children.map((child) => [child.id, child.name]));
    const q = data.q.trim().toLowerCase();

    return rows
      .map((row) => ({ ...row, child_name: nameOf[row.child_id] || "—" }))
      .filter((row) =>
        !q || `${row.title || ""} ${row.child_name} ${row.detail || ""} ${row.activity_type || ""} ${row.mood || ""}`
          .toLowerCase()
          .includes(q),
      );
  });

export const deleteContent = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(z.object({ kind: CONTENT_KIND, id: z.string().min(1) }))
  .handler(async ({ context, data }) => {
    await context.getBase44().asServiceRole.entities[CONTENT_ENTITIES[data.kind]].delete(data.id);
    return { ok: true };
  });

/* ------------------------------------------------------------------ */
/* Subscriptions                                                        */
/* ------------------------------------------------------------------ */

export const listSubscriptions = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    const s = context.getBase44().asServiceRole;
    const [subPage, parentPage] = await Promise.all([
      s.entities.Subscription.filter({}, { sort: "-created_date", limit: 200 }),
      s.entities.ParentProfile.filter({}, { limit: 500 }),
    ]);
    const parents = list(parentPage);
    return list(subPage).map((sub) => {
      const parent = parents.find((row) => row.created_by_id === sub.parent_id);
      return {
        id: sub.id,
        parent_id: sub.parent_id,
        parent_name: parent?.full_name || "—",
        parent_email: parent?.email || "",
        plan: sub.plan,
        status: sub.status,
        amount: sub.amount,
        start_date: sub.start_date,
        end_date: sub.end_date,
        simulated: sub.simulated,
      };
    });
  });

export const updateSubscription = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(
    z.object({
      id: z.string().min(1),
      plan: z.enum(["trial", "monthly", "yearly"]),
      status: z.enum(["active", "expired"]),
    }),
  )
  .handler(async ({ context, data }) => {
    const s = context.getBase44().asServiceRole;
    const sub = await s.entities.Subscription.get(data.id).catch(() => null);
    if (!sub) return { ok: false, reason: "not_found" };

    const now = new Date();
    const days = data.plan === "yearly" ? 365 : data.plan === "monthly" ? 30 : 7;
    const patch = { plan: data.plan, status: data.status };
    if (data.status === "active") {
      patch.start_date = now.toISOString();
      patch.end_date = new Date(now.getTime() + days * DAY).toISOString();
    } else {
      patch.end_date = now.toISOString();
    }
    await s.entities.Subscription.update(sub.id, patch);

    try {
      await s.entities.Notification.create({
        user_id: sub.parent_id,
        title: data.status === "active" ? "تم تحديث اشتراكك" : "تم إيقاف اشتراكك",
        body:
          data.status === "active"
            ? `تم تفعيل الباقة (${data.plan}) على حسابك من قبل إدارة لونُطق.`
            : "تم إيقاف الاشتراك من قبل إدارة لونُطق.",
        kind: "system",
        link: "/parent/subscription",
      });
    } catch {
      // the change stands without the notification
    }

    return { ok: true };
  });

/* ------------------------------------------------------------------ */
/* Appointments                                                         */
/* ------------------------------------------------------------------ */

export const listAppointments = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    const page = await context
      .getBase44()
      .asServiceRole.entities.Appointment.filter({}, { sort: "-date", limit: 200 });
    return list(page);
  });

export const setAppointmentStatus = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(
    z.object({
      id: z.string().min(1),
      status: z.enum(["pending", "confirmed", "completed", "cancelled"]),
    }),
  )
  .handler(async ({ context, data }) => {
    const s = context.getBase44().asServiceRole;
    const appointment = await s.entities.Appointment.get(data.id).catch(() => null);
    if (!appointment) return { ok: false, reason: "not_found" };

    await s.entities.Appointment.update(appointment.id, { status: data.status });
    try {
      await s.entities.Notification.create({
        user_id: appointment.parent_id,
        title: "تحديث حالة الموعد",
        body: `موعد ${appointment.child_name} بتاريخ ${appointment.date} الساعة ${appointment.time} أصبح: ${data.status}.`,
        kind: "appointment",
        link: "/parent/appointments",
      });
    } catch {
      // the status change stands without the notification
    }
    return { ok: true };
  });

/* ------------------------------------------------------------------ */
/* Contact messages                                                     */
/* ------------------------------------------------------------------ */

export const listMessages = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    const page = await context
      .getBase44()
      .asServiceRole.entities.ContactMessage.filter({}, { sort: "-created_date", limit: 200 });
    return list(page);
  });

export const updateMessage = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(
    z.object({
      id: z.string().min(1),
      status: z.enum(["new", "read", "replied", "archived"]),
      reply: z.string().max(3000).optional().default(""),
    }),
  )
  .handler(async ({ context, data }) => {
    const s = context.getBase44().asServiceRole;
    const message = await s.entities.ContactMessage.get(data.id).catch(() => null);
    if (!message) return { ok: false, reason: "not_found" };

    const reply = data.reply.trim();
    let email = null;
    if (reply) {
      try {
        const result = await s.integrations.Core.SendEmail({
          to: message.email,
          from_name: "فريق لونُطق",
          subject: `رد على رسالتك — لونُطق${message.subject ? `: ${message.subject}` : ""}`,
          body: `${reply}\n\n— فريق لونُطق`,
          category: "transactional",
        });
        email = result && result.success === false ? { ok: false, error: result.reason || result.message } : { ok: true };
      } catch (err) {
        email = { ok: false, error: err?.message || "send_failed" };
      }
    }

    await s.entities.ContactMessage.update(message.id, {
      status: reply ? "replied" : data.status,
      ...(reply ? { reply, replied_at: new Date().toISOString() } : {}),
    });
    return { ok: true, email };
  });

/* ------------------------------------------------------------------ */
/* Notifications broadcast                                              */
/* ------------------------------------------------------------------ */

export const broadcastNotification = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(
    z.object({
      audience: z.enum(["parents", "specialists", "all"]),
      title: z.string().min(2).max(160),
      body: z.string().min(2).max(1200),
      link: z.string().max(200).optional().default(""),
    }),
  )
  .handler(async ({ context, data }) => {
    const s = context.getBase44().asServiceRole;
    const need = (group) => data.audience === "all" || data.audience === group;

    const [parentPage, specialistPage] = await Promise.all([
      need("parents") ? s.entities.ParentProfile.filter({}, { limit: 500 }) : [],
      need("specialists") ? s.entities.SpecialistProfile.filter({ status: "approved" }, { limit: 500 }) : [],
    ]);

    const ids = [
      ...new Set(
        [...list(parentPage), ...list(specialistPage)]
          .map((row) => row.created_by_id)
          .filter(Boolean),
      ),
    ];
    if (ids.length === 0) return { ok: true, recipients: 0 };

    await s.entities.Notification.bulkCreate(
      ids.map((user_id) => ({
        user_id,
        title: data.title,
        body: `${data.body}\n\nمن فريق لونُطق`,
        kind: "system",
        link: data.link || "",
      })),
    );
    return { ok: true, recipients: ids.length };
  });

/* ------------------------------------------------------------------ */
/* Site settings                                                        */
/* ------------------------------------------------------------------ */

export const getSiteSettings = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    const page = await context
      .getBase44()
      .asServiceRole.entities.SiteSetting.filter({}, { sort: "-created_date", limit: 1 });
    const row = list(page)[0];
    return {
      id: row?.id || "",
      support_email: row?.support_email || "lonotq@gmail.com",
      support_phone: row?.support_phone || "",
      announcement_ar: row?.announcement_ar || "",
      announcement_en: row?.announcement_en || "",
      announcement_active: Boolean(row?.announcement_active),
    };
  });

export const saveSiteSettings = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(
    z.object({
      id: z.string().max(60).optional().default(""),
      support_email: z.string().max(160).optional().default(""),
      support_phone: z.string().max(40).optional().default(""),
      announcement_ar: z.string().max(300).optional().default(""),
      announcement_en: z.string().max(300).optional().default(""),
      announcement_active: z.boolean().optional().default(false),
    }),
  )
  .handler(async ({ context, data }) => {
    const s = context.getBase44().asServiceRole;
    const { id, ...fields } = data;
    if (id) {
      await s.entities.SiteSetting.update(id, fields);
      return { ok: true, id };
    }
    const created = await s.entities.SiteSetting.create(fields);
    return { ok: true, id: created.id };
  });

/* ------------------------------------------------------------------ */
/* Access and permissions                                               */
/* ------------------------------------------------------------------ */

export const listAccessUsers = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    const s = context.getBase44().asServiceRole;
    const [userPage, specialistPage, parentPage] = await Promise.all([
      s.entities.User.list(),
      s.entities.SpecialistProfile.filter({ status: "approved" }, { limit: 500 }),
      s.entities.ParentProfile.filter({}, { limit: 500 }),
    ]);
    const specialists = list(specialistPage);
    const parents = list(parentPage);

    return list(userPage).map((user) => {
      const isAdmin = user.role === "admin";
      const isSpecialist = specialists.some((row) => row.created_by_id === user.id);
      const isParent = parents.some((row) => row.created_by_id === user.id);
      return {
        id: user.id,
        email: user.email,
        full_name: user.full_name || "",
        role: user.role || "user",
        kind: isAdmin ? "admin" : isSpecialist ? "specialist" : isParent ? "parent" : "other",
      };
    });
  });

export const setUserRole = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(z.object({ id: z.string().min(1), role: z.enum(["admin", "user"]) }))
  .handler(async ({ context, data }) => {
    const s = context.getBase44().asServiceRole;
    const users = list(await s.entities.User.list());
    const user = users.find((row) => row.id === data.id);
    if (!user) return { ok: false, reason: "not_found" };
    if (String(user.email || "").toLowerCase() === PRIMARY_ADMIN_EMAIL) {
      return { ok: false, reason: "primary_admin" };
    }
    await s.entities.User.update(user.id, { role: data.role });
    return { ok: true };
  });

/* ------------------------------------------------------------------ */
/* Admin reports: real, filterable statistics                           */
/* ------------------------------------------------------------------ */

export const platformStats = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(z.object({ days: z.number().int().min(7).max(365).optional().default(30) }))
  .handler(async ({ context, data }) => {
    const s = context.getBase44().asServiceRole;
    const P = s.entities.SpecialistProfile;
    const since = new Date(Date.now() - data.days * DAY).toISOString();
    const unit = data.days <= 31 ? "day" : "week";
    const count = (query, entity) => s.entities[entity].count(query).catch(() => 0);
    const series = (entity) =>
      s.entities[entity]
        .aggregate({ query: { created_date: { $gte: since } }, dateBucket: { field: "created_date", unit } })
        .then((result) => result?.rows ?? [])
        .catch(() => []);

    const [
      parents,
      children,
      specialists,
      pending,
      needs,
      approved,
      rejected,
      suspended,
      messageNew,
      messageRead,
      messageReplied,
      messageArchived,
      newParents,
      newChildren,
      newSpecialists,
      activities,
      drawings,
      stories,
      parentsSeries,
      childrenSeries,
      specialistsSeries,
      activitySeries,
      requestsPage,
      messagesPage,
    ] = await Promise.all([
      count({}, "ParentProfile"),
      count({}, "Child"),
      P.count({}).catch(() => 0),
      P.count({ status: "pending" }).catch(() => 0),
      P.count({ status: "needs_information" }).catch(() => 0),
      P.count({ status: "approved" }).catch(() => 0),
      P.count({ status: "rejected" }).catch(() => 0),
      P.count({ status: "suspended" }).catch(() => 0),
      count({ status: "new" }, "ContactMessage"),
      count({ status: "read" }, "ContactMessage"),
      count({ status: "replied" }, "ContactMessage"),
      count({ status: "archived" }, "ContactMessage"),
      count({ created_date: { $gte: since } }, "ParentProfile"),
      count({ created_date: { $gte: since } }, "Child"),
      P.count({ created_date: { $gte: since } }).catch(() => 0),
      count({ created_date: { $gte: since } }, "ActivityLog"),
      count({ created_date: { $gte: since } }, "Drawing"),
      count({ created_date: { $gte: since } }, "Story"),
      series("ParentProfile"),
      series("Child"),
      series("SpecialistProfile"),
      series("ActivityLog"),
      P.filter({ status: { $in: ["pending", "needs_information"] } }, { sort: "-created_date", limit: 6 }),
      s.entities.ContactMessage.filter({ status: "new" }, { sort: "-created_date", limit: 6 }),
    ]);

    const merged = new Map();
    const addSeries = (rows, key) => {
      rows.forEach((row) => {
        const label = String(row.created_date || "").slice(0, 10);
        if (!label) return;
        const entry = merged.get(label) || { key: label, parents: 0, children: 0, specialists: 0 };
        entry[key] += row.count ?? 0;
        merged.set(label, entry);
      });
    };
    addSeries(parentsSeries, "parents");
    addSeries(childrenSeries, "children");
    addSeries(specialistsSeries, "specialists");

    return {
      days: data.days,
      totals: { parents, children, specialists },
      statuses: { pending, needs_information: needs, approved, rejected, suspended },
      messages: { new: messageNew, read: messageRead, replied: messageReplied, archived: messageArchived },
      window: {
        parents: newParents,
        children: newChildren,
        specialists: newSpecialists,
        activities,
        drawings,
        stories,
      },
      growth: [...merged.values()].sort((a, b) => a.key.localeCompare(b.key)),
      activity: activitySeries
        .map((row) => ({ key: String(row.created_date || "").slice(0, 10), count: row.count ?? 0 }))
        .sort((a, b) => a.key.localeCompare(b.key)),
      recentRequests: list(requestsPage).map((row) => ({
        id: row.id,
        full_name: row.full_name || row.email || "",
        specialty: row.specialty || "",
        status: row.status,
        created_date: row.created_date,
      })),
      recentMessages: list(messagesPage).map((row) => ({
        id: row.id,
        name: row.name || "",
        subject: row.subject || "",
        email: row.email || "",
        created_date: row.created_date,
      })),
    };
  });

export const adminAlerts = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    const s = context.getBase44().asServiceRole;
    const P = s.entities.SpecialistProfile;
    const [pending, needs, newMessages, requestsPage, messagesPage] = await Promise.all([
      P.count({ status: "pending" }).catch(() => 0),
      P.count({ status: "needs_information" }).catch(() => 0),
      s.entities.ContactMessage.count({ status: "new" }).catch(() => 0),
      P.filter({ status: { $in: ["pending", "needs_information"] } }, { sort: "-created_date", limit: 5 }),
      s.entities.ContactMessage.filter({ status: "new" }, { sort: "-created_date", limit: 5 }),
    ]);

    const items = [
      ...list(requestsPage).map((row) => ({
        id: `request-${row.id}`,
        kind: "request",
        title: row.full_name || row.email,
        subtitle: row.specialty || "",
        date: row.created_date,
        link: "/admin/requests",
      })),
      ...list(messagesPage).map((row) => ({
        id: `message-${row.id}`,
        kind: "message",
        title: row.subject || row.name,
        subtitle: row.email || "",
        date: row.created_date,
        link: "/admin/messages",
      })),
    ].sort((a, b) => String(b.date).localeCompare(String(a.date)));

    return { pending, needs_information: needs, newMessages, items: items.slice(0, 8) };
  });