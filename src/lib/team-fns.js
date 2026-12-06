import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdmin, requireUser } from "@/lib/auth-middleware";

const APP_URL = "https://lawnatq-kids-art.base44.app";
const SENDER_NAME = "فريق لونُطق";

const SAFE_FIELDS = [
  "id",
  "full_name",
  "email",
  "phone",
  "area",
  "skills",
  "motivation",
  "portfolio_url",
  "permissions",
  "status",
  "review_note",
  "rejection_reason",
  "reviewed_at",
  "reviewed_by",
  "submitted_at",
  "email_status",
  "email_sent_at",
  "email_error",
  "created_date",
];

function pick(application) {
  if (!application) return null;
  return Object.fromEntries(
    SAFE_FIELDS.filter((key) => application[key] !== undefined).map((key) => [key, application[key]]),
  );
}

// The signed-in user's own team application, whatever its status.
export const getMyTeamApplication = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const rows = await context
      .getBase44()
      .entities.TeamApplication.filter({ created_by_id: context.user.id }, { sort: "-created_date", limit: 1 });
    const list = Array.isArray(rows) ? rows : rows?.items ?? [];
    return pick(list[0]);
  });

// A signed-in user sends one team application; the status is always pending.
export const submitTeamApplication = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      full_name: z.string().min(2).max(120),
      phone: z.string().max(30).optional().default(""),
      area: z.string().min(2).max(120),
      skills: z.string().max(1200).optional().default(""),
      motivation: z.string().min(10).max(1500),
      portfolio_url: z.string().max(400).optional().default(""),
    }),
  )
  .handler(async ({ context, data }) => {
    const base44 = context.getBase44();
    const rows = await base44.entities.TeamApplication.filter({ created_by_id: context.user.id });
    const list = Array.isArray(rows) ? rows : rows?.items ?? [];
    const active = list.find((row) => ["pending", "approved"].includes(row.status));
    if (active) return { ok: false, reason: "already_applied", status: active.status };

    const application = await base44.entities.TeamApplication.create({
      ...data,
      email: context.user.email,
      status: "pending",
      submitted_at: new Date().toISOString(),
    });
    return { ok: true, id: application.id, status: application.status };
  });

/* ------------------------------------------------------------------ */
/* Admin review — the existing admin dashboard                          */
/* ------------------------------------------------------------------ */

export const listTeamApplications = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(z.object({ status: z.string().max(40).optional().default("all") }))
  .handler(async ({ context, data }) => {
    const service = context.getBase44().asServiceRole;
    const query = {};
    if (data.status && data.status !== "all") query.status = data.status;
    const page = await service.entities.TeamApplication.filter(query, { sort: "-created_date", limit: 200 });
    const rows = Array.isArray(page) ? page : page?.items ?? [];
    return rows.map(pick);
  });

async function deliver(service, application, decision, note) {
  if (!application.email) return { status: "not_sent", error: "لا يوجد بريد مسجل" };
  const approved = decision === "approve";
  const subject = approved ? "تم قبول انضمامك إلى فريق لونُطق" : "بخصوص طلب انضمامك إلى فريق لونُطق";
  const body = approved
    ? `مرحبًا ${application.full_name},\n\nيسعدنا إبلاغك بأنه تم اعتماد انضمامك إلى فريق لونُطق.\n\nيمكنك الآن تسجيل الدخول والوصول إلى مساحة الفريق:\n${APP_URL}/team\n\nفريق لونُطق`
    : `مرحبًا ${application.full_name},\n\nنشكرك على اهتمامك بالانضمام إلى فريق لونُطق. بعد مراجعة طلبك، نعتذر عن عدم قبول الطلب في الوقت الحالي.` +
      (note ? `\n\nملاحظات: ${note}` : "") +
      "\n\nفريق لونُطق";
  try {
    const result = await service.integrations.Core.SendEmail({
      to: application.email,
      from_name: SENDER_NAME,
      subject,
      body,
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

export const decideTeamApplication = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .validator(
    z.object({
      id: z.string().min(1),
      decision: z.enum(["approve", "reject"]),
      note: z.string().max(2000).optional().default(""),
    }),
  )
  .handler(async ({ context, data }) => {
    const service = context.getBase44().asServiceRole;
    const application = await service.entities.TeamApplication.get(data.id).catch(() => null);
    if (!application) return { ok: false, reason: "not_found" };

    const approved = data.decision === "approve";
    const note = data.note.trim();
    const now = new Date().toISOString();
    const status = approved ? "approved" : "rejected";

    await service.entities.TeamApplication.update(application.id, {
      status,
      reviewed_at: now,
      reviewed_by: context.user.full_name || context.user.email || "",
      reviewed_by_id: context.user.id,
      review_note: note,
      rejection_reason: approved ? "" : note,
      submitted_at: application.submitted_at || application.created_date || now,
    });

    try {
      await service.entities.Notification.create({
        user_id: application.created_by_id,
        title: approved ? "تم قبول انضمامك إلى فريق لونُطق" : "بخصوص طلب انضمامك إلى فريق لونُطق",
        body: approved
          ? "تم اعتماد عضويتك، ويمكنك الآن الدخول إلى مساحة الفريق."
          : `تم رفض طلب الانضمام${note ? `: ${note}` : "."}`,
        kind: "team_review",
        link: "/team",
      });
    } catch {
      // the decision still stands without the in-app notification
    }

    const email = await deliver(service, application, data.decision, note);

    await service.entities.TeamApplication.update(application.id, {
      email_status: email.status,
      email_sent_at: email.status === "sent" ? now : application.email_sent_at || "",
      email_error: email.error || "",
    }).catch(() => null);

    try {
      await service.entities.AdminAuditLog.create({
        admin_id: context.user.id,
        admin_name: context.user.full_name || context.user.email || "",
        action: approved ? "approve" : "reject",
        target_id: application.id,
        target_name: application.full_name || "",
        from_status: application.status,
        to_status: status,
        detail: note,
      });
    } catch {
      // an audit write must never roll back the decision itself
    }

    return { ok: true, status, email };
  });