import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const SAFE_FIELDS = [
  "id",
  "full_name",
  "email",
  "phone",
  "specialty",
  "qualification",
  "workplace",
  "years_experience",
  "bio",
  "avatar",
  "documents",
  "status",
  "visible",
  "review_note",
  "rejection_reason",
  "info_request",
  "reviewed_at",
  "reviewed_by",
  "submitted_at",
  "email_status",
  "email_sent_at",
  "email_error",
  "created_date",
];

function pick(profile) {
  if (!profile) return null;
  return Object.fromEntries(SAFE_FIELDS.filter((key) => profile[key] !== undefined).map((key) => [key, profile[key]]));
}

// The signed-in specialist's own application, whatever its status.
export const getMySpecialistProfile = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const service = context.getBase44().asServiceRole;
    const rows = await service.entities.SpecialistProfile.filter(
      { created_by_id: context.user.id },
      { sort: "-created_date", limit: 1 },
    );
    const list = Array.isArray(rows) ? rows : rows?.items ?? [];
    return pick(list[0]);
  });

// The specialist updates their own data and sends the request back for review.
// Only their own record, and never a status of their choosing.
export const resubmitSpecialistApplication = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string().min(1),
      full_name: z.string().min(2).max(120),
      phone: z.string().max(30).optional().default(""),
      specialty: z.string().min(2).max(120),
      qualification: z.string().max(200).optional().default(""),
      workplace: z.string().max(160).optional().default(""),
      years_experience: z.number().min(0).max(60).optional().default(0),
      bio: z.string().max(1500).optional().default(""),
      avatar: z.string().max(700).optional().default(""),
      documents: z.array(z.string().max(700)).max(8).optional().default([]),
    }),
  )
  .handler(async ({ context, data }) => {
    const service = context.getBase44().asServiceRole;
    const profile = await service.entities.SpecialistProfile.get(data.id).catch(() => null);
    if (!profile) return { ok: false, reason: "not_found" };
    if (profile.created_by_id !== context.user.id) {
      throw Object.assign(new Error("Forbidden"), { status: 403 });
    }
    if (!["pending", "needs_information", "rejected"].includes(profile.status)) {
      return { ok: false, reason: "not_editable" };
    }

    const { id, ...fields } = data;
    await service.entities.SpecialistProfile.update(id, {
      ...fields,
      status: "pending",
      info_request: "",
      rejection_reason: "",
      submitted_at: new Date().toISOString(),
    });

    await service.entities.AdminAuditLog.create({
      admin_id: context.user.id,
      admin_name: context.user.full_name || context.user.email || "",
      action: "resubmit",
      target_id: id,
      target_name: profile.full_name || "",
      from_status: profile.status,
      to_status: "pending",
      detail: "أعاد المختص إرسال طلبه للمراجعة",
    }).catch(() => null);

    return { ok: true, status: "pending" };
  });