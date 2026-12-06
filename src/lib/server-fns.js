import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const TZ_OFFSET = "+03:00"; // Asia/Riyadh
const HOUR = 60 * 60 * 1000;

const toDate = (date, time) => new Date(`${date}T${time}:00${TZ_OFFSET}`);

async function logReminder(service, payload) {
  try {
    await service.entities.ReminderLog.create(payload);
  } catch {
    // logging must never break the booking or reminder flow
  }
}

async function sendEmail(service, { to, subject, body, html }) {
  try {
    await service.integrations.Core.SendEmail(html ? { to, subject, html } : { to, subject, body });
    return { ok: true };
  } catch (err) {
    return { ok: false, message: err?.message || "send_failed" };
  }
}

// Clear, professional booking email: the request, its details and its status.
function bookingEmailHtml({ parentName, childName, specialistName, date, time, modeLabel, priceLabel, notes, ar }) {
  const rows = [
    [ar ? "الطفل" : "Child", childName],
    [ar ? "المختص" : "Specialist", specialistName],
    [ar ? "التاريخ" : "Date", date],
    [ar ? "الوقت" : "Time", `${time} (${ar ? "بتوقيت السعودية" : "Riyadh time"})`],
    [ar ? "نوع الجلسة" : "Session", modeLabel],
    [ar ? "السعر" : "Price", priceLabel],
  ];
  if (notes) rows.push([ar ? "ملاحظاتك" : "Your notes", notes]);

  const rowsHtml = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 12px;color:#6b6478;font-size:14px">${label}</td><td style="padding:8px 12px;font-weight:700;color:#1e152a;font-size:14px">${value}</td></tr>`,
    )
    .join("");

  return `<!doctype html><html dir="${ar ? "rtl" : "ltr"}"><body style="margin:0;padding:24px;background:#faf5ff;font-family:Tajawal,Arial,sans-serif">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e7dcf9;border-radius:24px;overflow:hidden">
    <div style="background:#8a4fff;padding:22px 24px;color:#ffffff">
      <p style="margin:0;font-size:20px;font-weight:800">لونُطق | LAWNATQ</p>
      <p style="margin:6px 0 0;font-size:14px;opacity:.92">${ar ? "تأكيد استلام طلب الموعد" : "Appointment request received"}</p>
    </div>
    <div style="padding:24px">
      <p style="margin:0 0 12px;font-size:16px;color:#1e152a">${ar ? `مرحبًا ${parentName}،` : `Hello ${parentName},`}</p>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.8;color:#4b4458">
        ${
          ar
            ? `تم استلام طلب موعد لطفلك <strong>${childName}</strong> مع <strong>${specialistName}</strong>. سيصلك إشعار فور تأكيد المختص، وبعد التأكيد يمكنك إتمام الدفع من صفحة مواعيدك.`
            : `We received your appointment request for <strong>${childName}</strong> with <strong>${specialistName}</strong>. You will be notified once the specialist confirms, and you can then complete the payment from your appointments page.`
        }
      </p>
      <table style="width:100%;border-collapse:collapse;background:#faf5ff;border-radius:16px">${rowsHtml}</table>
      <p style="margin:16px 0 0;display:inline-block;background:#fff8e5;color:#8a6400;border-radius:999px;padding:6px 14px;font-size:13px;font-weight:800">
        ${ar ? "الحالة: بانتظار تأكيد المختص" : "Status: awaiting specialist confirmation"}
      </p>
      <p style="margin:18px 0 0;font-size:13px;line-height:1.8;color:#6b6478">
        ${ar ? "لا يتم الدفع عند طلب الموعد، فقط بعد موافقة المختص." : "No payment is taken at request time — only after the specialist approves."}
      </p>
      <a href="https://lawnatq-kids-art.base44.app/parent/appointments" style="display:inline-block;margin-top:18px;background:#8a4fff;color:#ffffff;text-decoration:none;border-radius:999px;padding:12px 22px;font-size:14px;font-weight:800">${ar ? "عرض مواعيدي" : "View my appointments"}</a>
    </div>
    <div style="background:#faf5ff;padding:16px 24px;text-align:center;font-size:12px;color:#6b6478">${ar ? "من فريق لونُطق" : "The LAWNATQ team"}</div>
  </div>
</body></html>`;
}

// Payment confirmation: the amount received, the appointment and its status.
function paymentEmailHtml({ parentName, childName, specialistName, date, time, priceLabel, ar }) {
  return `<!doctype html><html dir="${ar ? "rtl" : "ltr"}"><body style="margin:0;padding:24px;background:#faf5ff;font-family:Tajawal,Arial,sans-serif">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e7dcf9;border-radius:24px;overflow:hidden">
    <div style="background:#8a4fff;padding:22px 24px;color:#ffffff">
      <p style="margin:0;font-size:20px;font-weight:800">لونُطق | LAWNATQ</p>
      <p style="margin:6px 0 0;font-size:14px;opacity:.92">${ar ? "تأكيد الدفع" : "Payment confirmed"}</p>
    </div>
    <div style="padding:24px">
      <p style="margin:0 0 12px;font-size:16px;color:#1e152a">${ar ? `مرحبًا ${parentName}،` : `Hello ${parentName},`}</p>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.8;color:#4b4458">
        ${
          ar
            ? `تم استلام مبلغ <strong>${priceLabel}</strong> بنجاح لموعد <strong>${childName}</strong> مع <strong>${specialistName}</strong>. موعدك مؤكد الآن.`
            : `We received <strong>${priceLabel}</strong> for <strong>${childName}</strong>'s appointment with <strong>${specialistName}</strong>. Your appointment is now confirmed.`
        }
      </p>
      <table style="width:100%;border-collapse:collapse;background:#faf5ff;border-radius:16px">
        <tr><td style="padding:8px 12px;color:#6b6478;font-size:14px">${ar ? "التاريخ" : "Date"}</td><td style="padding:8px 12px;font-weight:700;color:#1e152a;font-size:14px">${date}</td></tr>
        <tr><td style="padding:8px 12px;color:#6b6478;font-size:14px">${ar ? "الوقت" : "Time"}</td><td style="padding:8px 12px;font-weight:700;color:#1e152a;font-size:14px">${time} (${ar ? "بتوقيت السعودية" : "Riyadh time"})</td></tr>
        <tr><td style="padding:8px 12px;color:#6b6478;font-size:14px">${ar ? "المبلغ المدفوع" : "Amount paid"}</td><td style="padding:8px 12px;font-weight:800;color:#0f9b78;font-size:14px">${priceLabel}</td></tr>
      </table>
      <a href="https://lawnatq-kids-art.base44.app/parent/appointments" style="display:inline-block;margin-top:18px;background:#8a4fff;color:#ffffff;text-decoration:none;border-radius:999px;padding:12px 22px;font-size:14px;font-weight:800">${ar ? "عرض مواعيدي" : "View my appointments"}</a>
    </div>
    <div style="background:#faf5ff;padding:16px 24px;text-align:center;font-size:12px;color:#6b6478">${ar ? "من فريق لونُطق" : "The LAWNATQ team"}</div>
  </div>
</body></html>`;
}

/* ------------------------------------------------------------------ */
/* Specialist application + profile                                     */
/* ------------------------------------------------------------------ */

export const submitSpecialistApplication = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      full_name: z.string().min(2).max(120),
      phone: z.string().min(6).max(30),
      specialty: z.string().min(2).max(120),
      qualification: z.string().min(2).max(200),
      workplace: z.string().max(160).optional().default(""),
      years_experience: z.number().min(0).max(60),
      bio: z.string().max(1500).optional().default(""),
      documents: z.array(z.string().max(600)).max(6).optional().default([]),
    }),
  )
  .handler(async ({ context, data }) => {
    const base44 = context.getBase44();
    const existing = await base44.entities.SpecialistProfile.filter({ created_by_id: context.user.id });
    if (existing.length > 0) {
      return { ok: false, reason: "already_applied", id: existing[0].id };
    }
    const profile = await base44.entities.SpecialistProfile.create({
      ...data,
      email: context.user.email,
      status: "pending",
    });
    return { ok: true, id: profile.id, status: profile.status };
  });

export const updateSpecialistProfile = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string().min(1),
      full_name: z.string().min(2).max(120).optional(),
      phone: z.string().max(30).optional(),
      specialty: z.string().max(120).optional(),
      qualification: z.string().max(200).optional(),
      workplace: z.string().max(160).optional(),
      years_experience: z.number().min(0).max(60).optional(),
      bio: z.string().max(1500).optional(),
      avatar: z.string().max(700).optional(),
      price: z.number().min(0).max(100000).optional(),
      session_mode: z.enum(["in_person", "online", "both"]).optional(),
      location: z.string().max(200).optional(),
      meeting_link: z.string().max(600).optional(),
      documents: z.array(z.string().max(700)).max(8).optional(),
    }),
  )
  .handler(async ({ context, data }) => {
    const service = context.getBase44().asServiceRole;
    const profile = await service.entities.SpecialistProfile.get(data.id);
    if (!profile || profile.created_by_id !== context.user.id) {
      throw Object.assign(new Error("Forbidden"), { status: 403 });
    }
    const { id, ...patch } = data;
    const safe = Object.fromEntries(
      Object.entries(patch).filter(([key, value]) => key !== "status" && value !== undefined && value !== ""),
    );
    return await service.entities.SpecialistProfile.update(id, safe);
  });

/* ------------------------------------------------------------------ */
/* Appointments                                                         */
/* ------------------------------------------------------------------ */

export const bookAppointment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      child_id: z.string().min(1),
      specialist_id: z.string().min(1),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      time: z.string().regex(/^\d{2}:\d{2}$/),
      notes: z.string().max(800).optional().default(""),
      session_mode: z.enum(["in_person", "online"]).optional(),
      lang: z.enum(["ar", "en"]).optional().default("ar"),
    }),
  )
  .handler(async ({ context, data }) => {
    const base44 = context.getBase44();
    const service = base44.asServiceRole;

    const child = await base44.entities.Child.get(data.child_id).catch(() => null);
    if (!child) return { ok: false, reason: "child_not_found" };

    const specialist = await service.entities.SpecialistProfile.get(data.specialist_id).catch(() => null);
    if (!specialist || specialist.status !== "approved" || specialist.visible === false) {
      return { ok: false, reason: "specialist_unavailable" };
    }

    const taken = await service.entities.Appointment.filter({
      specialist_id: data.specialist_id,
      date: data.date,
      time: data.time,
      status: { $in: ["pending", "confirmed", "reschedule_requested"] },
    });
    if (taken.length > 0) return { ok: false, reason: "slot_taken" };

    const parentProfiles = await base44.entities.ParentProfile.filter({ created_by_id: context.user.id });
    const parentName = parentProfiles[0]?.full_name || context.user.full_name || context.user.email;
    const when = `${data.date} ${data.time}`;
    const ar = data.lang === "ar";

    // The availability window the parent picked carries its own price and mode;
    // the profile is only the fallback when that day has no matching window.
    const [year, month, day] = data.date.split("-").map(Number);
    const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
    const windows = await service.entities.Availability.filter({
      specialist_id: { $in: [specialist.id, specialist.created_by_id] },
      weekday,
    }).catch(() => []);
    const slotWindow =
      (Array.isArray(windows) ? windows : []).find(
        (slot) => data.time >= slot.start_time && data.time < slot.end_time,
      ) || null;

    const offered = slotWindow?.session_mode || specialist.session_mode || "in_person";
    const mode = offered === "both" ? (data.session_mode === "online" ? "online" : "in_person") : offered;
    const price = Number(slotWindow?.price ?? specialist.price) || 0;
    const modeLabel = mode === "online" ? (ar ? "عن بعد" : "online") : (ar ? "حضوري" : "in person");
    const priceLabel = price > 0 ? `${price} ${ar ? "ر.س" : "SAR"}` : ar ? "مجانًا" : "free";

    const appointment = await base44.entities.Appointment.create({
      parent_id: context.user.id,
      parent_name: parentName,
      parent_email: context.user.email,
      child_id: child.id,
      child_name: child.name,
      specialist_id: data.specialist_id,
      specialist_name: specialist.full_name,
      date: data.date,
      time: data.time,
      timezone: "Asia/Riyadh",
      status: "pending",
      notes: data.notes || "",
      price,
      session_mode: mode,
      location: mode === "in_person" ? specialist.location || "" : "",
      meeting_link: mode === "online" ? specialist.meeting_link || "" : "",
    });

    await service.entities.Notification.create({
      user_id: context.user.id,
      title: ar ? "تم استلام طلب الموعد" : "Appointment request received",
      body: ar
        ? `طلب موعد لـ ${child.name} مع ${specialist.full_name} بتاريخ ${when} بتوقيت السعودية (${modeLabel} · ${priceLabel}). الحالة: بانتظار التأكيد.`
        : `Request for ${child.name} with ${specialist.full_name} on ${when} (Riyadh time), ${modeLabel} · ${priceLabel}. Status: pending.`,
      kind: "appointment",
      link: "/parent/appointments",
    });
    await service.entities.Notification.create({
      user_id: specialist.created_by_id,
      title: ar ? "طلب موعد جديد" : "New appointment request",
      body: ar ? `طلب موعد جديد بتاريخ ${when}.` : `A new appointment request for ${when}.`,
      kind: "appointment",
      link: "/specialist/appointments",
    });

    const emailResult = await sendEmail(service, {
      to: context.user.email,
      subject: ar ? "لونُطق — تأكيد استلام طلب الموعد" : "LAWNATQ — appointment request received",
      html: bookingEmailHtml({
        parentName,
        childName: child.name,
        specialistName: specialist.full_name,
        date: data.date,
        time: data.time,
        modeLabel,
        priceLabel,
        notes: data.notes || "",
        ar,
      }),
    });

    await logReminder(service, {
      appointment_id: appointment.id,
      user_id: context.user.id,
      kind: "confirmation",
      channel: "in_app",
      status: "sent",
      detail: "booking confirmation shown in the parent dashboard",
    });
    await logReminder(service, {
      appointment_id: appointment.id,
      user_id: context.user.id,
      kind: "confirmation",
      channel: "email",
      status: emailResult.ok ? "sent" : "failed",
      detail: emailResult.ok ? "confirmation email accepted by the provider" : emailResult.message,
    });

    return { ok: true, appointment, emailSent: emailResult.ok };
  });

// Payment is completed only after the specialist confirms the appointment.
// The status, the specialist's notification and the parent's receipt are all
// written server-side so nothing stays "unpaid" after a successful payment.
export const payAppointment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ appointment_id: z.string().min(1) }))
  .handler(async ({ context, data }) => {
    const base44 = context.getBase44();
    const service = base44.asServiceRole;

    const appointment = await service.entities.Appointment.get(data.appointment_id).catch(() => null);
    if (!appointment) return { ok: false, reason: "not_found" };
    if (appointment.parent_id !== context.user.id) return { ok: false, reason: "forbidden" };
    if (appointment.status !== "confirmed") return { ok: false, reason: "not_confirmed" };
    if (appointment.payment_status === "paid") {
      return { ok: true, alreadyPaid: true, appointment };
    }

    const paidAt = new Date().toISOString();
    const updated = await service.entities.Appointment.update(appointment.id, {
      payment_status: "paid",
      paid_at: paidAt,
    });

    const ar = true;
    const priceLabel = appointment.price > 0 ? `${appointment.price} ${ar ? "ر.س" : "SAR"}` : ar ? "مجانًا" : "free";

    // The specialist learns the amount was received.
    const specialist = await service.entities.SpecialistProfile.get(appointment.specialist_id).catch(() => null);
    if (specialist?.created_by_id) {
      await service.entities.Notification
        .create({
          user_id: specialist.created_by_id,
          title: ar ? "تم استلام مبلغ الموعد" : "Appointment payment received",
          body: ar
            ? `تم استلام مبلغ ${priceLabel} لموعد ${appointment.child_name} بتاريخ ${appointment.date} الساعة ${appointment.time}.`
            : `Received ${priceLabel} for ${appointment.child_name}'s appointment on ${appointment.date} at ${appointment.time}.`,
          kind: "appointment",
          link: "/specialist/appointments",
        })
        .catch(() => null);
    }

    // The parent gets an in-app confirmation and an email receipt.
    await service.entities.Notification
      .create({
        user_id: appointment.parent_id,
        title: ar ? "تم الدفع بنجاح" : "Payment successful",
        body: ar
          ? `تم استلام مبلغ ${priceLabel} لموعد ${appointment.child_name} مع ${appointment.specialist_name}.`
          : `We received ${priceLabel} for ${appointment.child_name}'s appointment with ${appointment.specialist_name}.`,
        kind: "appointment",
        link: "/parent/appointments",
      })
      .catch(() => null);

    const parentProfiles = await base44.entities.ParentProfile.filter({ created_by_id: context.user.id }).catch(() => []);
    const parentName = parentProfiles[0]?.full_name || context.user.full_name || context.user.email;

    const emailResult = await sendEmail(service, {
      to: context.user.email,
      subject: ar ? "لونُطق — تم الدفع بنجاح" : "LAWNATQ — payment confirmed",
      html: paymentEmailHtml({
        parentName,
        childName: appointment.child_name,
        specialistName: appointment.specialist_name,
        date: appointment.date,
        time: appointment.time,
        priceLabel,
        ar,
      }),
    });

    await logReminder(service, {
      appointment_id: appointment.id,
      user_id: appointment.parent_id,
      kind: "confirmation",
      channel: "email",
      status: emailResult.ok ? "sent" : "failed",
      detail: emailResult.ok ? "payment receipt accepted by the provider" : emailResult.message,
    });

    return { ok: true, appointment: updated, emailSent: emailResult.ok };
  });

// Only the busy times of one specialist's calendar: no names, no child data.
export const getBookedSlots = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      specialist_id: z.string().min(1),
      from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    }),
  )
  .handler(async ({ context, data }) => {
    const service = context.getBase44().asServiceRole;
    const rows = await service.entities.Appointment.filter({
      specialist_id: data.specialist_id,
      date: { $gte: data.from },
      status: { $in: ["pending", "confirmed", "reschedule_requested"] },
    });
    return rows.map((row) => ({ date: row.date, time: row.time }));
  });

export const runReminderScan = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44();
    const service = base44.asServiceRole;
    const now = Date.now();

    const rawAppointments = await base44.entities.Appointment.list();
    const appointments = Array.isArray(rawAppointments) ? rawAppointments : rawAppointments?.items ?? [];
    // Reminders belong to confirmed appointments only — a pending, cancelled,
    // completed or rescheduled appointment never sends one.
    const active = appointments.filter((a) => a.status === "confirmed");
    const settingsList = await service.entities.UserSettings.filter({ user_id: context.user.id });
    const settings = settingsList[0] || {};

    let checked = 0;
    let sent = 0;
    let skipped = 0;
    let failed = 0;

    for (const appointment of active) {
      const when = toDate(appointment.date, appointment.time).getTime();
      const diff = when - now;
      if (!Number.isFinite(diff) || diff <= 0) continue;
      checked += 1;

      const kinds = [];
      if (diff <= HOUR) kinds.push("h1");
      else if (diff <= 24 * HOUR) kinds.push("h24");

      for (const kind of kinds) {
        const already = await service.entities.ReminderLog.filter({ appointment_id: appointment.id, kind });
        if (already.length > 0) {
          skipped += 1;
          continue;
        }

        const ar = true;
        const label = kind === "h1" ? "بعد ساعة" : "غدًا";
        if (settings.remind_in_app !== false) {
          try {
            await service.entities.Notification.create({
              user_id: appointment.parent_id,
              title: ar ? `تذكير بموعد ${label}` : `Reminder: appointment ${label}`,
              body: ar
                ? `موعد ${appointment.child_name} مع ${appointment.specialist_name} بتاريخ ${appointment.date} الساعة ${appointment.time}.`
                : `${appointment.child_name}'s appointment with ${appointment.specialist_name} on ${appointment.date} at ${appointment.time}.`,
              kind: "reminder",
              link: "/parent/appointments",
            });
            await logReminder(service, {
              appointment_id: appointment.id,
              user_id: appointment.parent_id,
              kind,
              channel: "in_app",
              status: "sent",
              detail: "in-app reminder created",
            });
            sent += 1;
          } catch (err) {
            failed += 1;
            await logReminder(service, {
              appointment_id: appointment.id,
              user_id: appointment.parent_id,
              kind,
              channel: "in_app",
              status: "failed",
              detail: err?.message || "failed",
            });
          }
        }

        if (settings.remind_email !== false && appointment.parent_email) {
          const result = await sendEmail(service, {
            to: appointment.parent_email,
            subject: ar ? "لونُطق — تذكير بموعدك" : "LAWNATQ — appointment reminder",
            body: ar
              ? `تذكير: موعد ${appointment.child_name} مع ${appointment.specialist_name} بتاريخ ${appointment.date} الساعة ${appointment.time} بتوقيت السعودية.`
              : `Reminder: ${appointment.child_name}'s appointment with ${appointment.specialist_name} on ${appointment.date} at ${appointment.time} (Riyadh time).`,
          });
          await logReminder(service, {
            appointment_id: appointment.id,
            user_id: appointment.parent_id,
            kind,
            channel: "email",
            status: result.ok ? "sent" : "failed",
            detail: result.ok ? "reminder email accepted by the provider" : result.message,
          });
          if (result.ok) sent += 1;
          else failed += 1;
        }
      }
    }

    return { checked, sent, skipped, failed };
  });

// A specialist's own appointments: resolved by profile, so the specialist sees
// exactly the bookings made with their profile (never another specialist's).
export const listMyAppointments = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const service = context.getBase44().asServiceRole;
    const profiles = await service.entities.SpecialistProfile.filter({ created_by_id: context.user.id });
    const profile = Array.isArray(profiles) ? profiles[0] : profiles?.items?.[0];
    if (!profile) return [];
    const page = await service.entities.Appointment.filter(
      { specialist_id: profile.id },
      { sort: "date", limit: 200 },
    );
    return Array.isArray(page) ? page : page?.items ?? [];
  });

export const updateMyAppointment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string().min(1),
      status: z.enum(["pending", "confirmed", "completed", "cancelled", "reschedule_requested"]).optional(),
      specialist_note: z.string().max(1000).optional(),
      meeting_link: z.string().max(600).optional(),
      location: z.string().max(200).optional(),
    }),
  )
  .handler(async ({ context, data }) => {
    const service = context.getBase44().asServiceRole;
    const appointment = await service.entities.Appointment.get(data.id).catch(() => null);
    if (!appointment) return { ok: false, reason: "not_found" };

    const profiles = await service.entities.SpecialistProfile.filter({ created_by_id: context.user.id });
    const profile = Array.isArray(profiles) ? profiles[0] : profiles?.items?.[0];
    if (!profile || appointment.specialist_id !== profile.id) return { ok: false, reason: "forbidden" };

    const patch = {};
    if (data.status) patch.status = data.status;
    if (data.specialist_note !== undefined) patch.specialist_note = data.specialist_note;
    if (data.meeting_link !== undefined) patch.meeting_link = data.meeting_link;
    if (data.location !== undefined) patch.location = data.location;
    if (Object.keys(patch).length === 0) return { ok: false, reason: "empty" };

    const updated = await service.entities.Appointment.update(appointment.id, patch);

    if (data.status && data.status !== appointment.status) {
      try {
        const confirmed = data.status === "confirmed";
        await service.entities.Notification.create({
          user_id: appointment.parent_id,
          title: confirmed ? "تم تأكيد موعدك" : "تحديث حالة الموعد",
          body: confirmed
            ? `تم تأكيد موعد ${appointment.child_name} بتاريخ ${appointment.date} الساعة ${appointment.time}. يمكنك الآن إتمام الدفع من صفحة مواعيدك، وستُفتح المحادثة مع المختص بعد التأكيد.`
            : `موعد ${appointment.child_name} بتاريخ ${appointment.date} الساعة ${appointment.time} أصبح: ${data.status}.`,
          kind: "appointment",
          link: "/parent/appointments",
        });
      } catch {
        // the status change stands without the notification
      }
    }

    return { ok: true, appointment: updated };
  });

/* ------------------------------------------------------------------ */
/* Shared reports (parent consent required)                             */
/* ------------------------------------------------------------------ */

export const getSharedChildReport = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ share_id: z.string().min(1) }))
  .handler(async ({ context, data }) => {
    const service = context.getBase44().asServiceRole;
    const share = await service.entities.ReportShare.get(data.share_id).catch(() => null);
    if (!share || share.specialist_id !== context.user.id || share.status !== "active") {
      return { ok: false, reason: "no_access" };
    }
    const child = await service.entities.Child.get(share.child_id).catch(() => null);
    const scope = Array.isArray(share.scope) ? share.scope : [];

    // The drawing analysis belongs to the parent only: never hand it to a specialist.
    const drawings = scope.includes("drawings")
      ? (await service.entities.Drawing.filter({ child_id: share.child_id })).map((drawing) => {
          const copy = { ...drawing };
          delete copy.analysis;
          return copy;
        })
      : [];
    const stories = scope.includes("stories")
      ? await service.entities.Story.filter({ child_id: share.child_id })
      : [];
    const moods = scope.includes("moods")
      ? await service.entities.MoodLog.filter({ child_id: share.child_id })
      : [];
    const activities = scope.includes("activities")
      ? await service.entities.ActivityLog.filter({ child_id: share.child_id })
      : [];

    // The specialist's own notes and reports for this child file.
    const noteRows = await service.entities.SpecialistNote.filter({ share_id: share.id }).catch(() => []);
    const noteList = Array.isArray(noteRows) ? noteRows : noteRows?.items ?? [];

    // The responsible parent, shown at the top of the child's file.
    const parentRows = await service.entities.ParentProfile.filter({ created_by_id: share.parent_id }).catch(() => []);
    const parentProfile = Array.isArray(parentRows) ? parentRows[0] : parentRows?.items?.[0];

    return {
      ok: true,
      share: { id: share.id, scope, status: share.status, child_name: share.child_name || child?.name || "" },
      child: child ? { name: child.name, age: child.age, language: child.language, photo: child.photo } : null,
      parent: parentProfile
        ? { full_name: parentProfile.full_name || "", email: parentProfile.email || "", phone: parentProfile.phone || "" }
        : null,
      drawings,
      stories,
      moods,
      activities,
      notes: noteList.filter((item) => item.kind !== "report"),
      reports: noteList.filter((item) => item.kind === "report"),
    };
  });

export const addSpecialistNote = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      share_id: z.string().min(1),
      content: z.string().min(2).max(2000),
      kind: z.enum(["note", "report"]).optional().default("note"),
      title: z.string().max(160).optional().default(""),
    }),
  )
  .handler(async ({ context, data }) => {
    const base44 = context.getBase44();
    const service = base44.asServiceRole;
    const share = await service.entities.ReportShare.get(data.share_id).catch(() => null);
    if (!share || share.specialist_id !== context.user.id || share.status !== "active") {
      return { ok: false, reason: "no_access" };
    }
    const profile = await base44.entities.SpecialistProfile.filter({ created_by_id: context.user.id });
    const specialistName = profile[0]?.full_name || context.user.full_name || "";

    const note = await base44.entities.SpecialistNote.create({
      specialist_id: context.user.id,
      specialist_name: specialistName,
      parent_id: share.parent_id,
      child_id: share.child_id,
      child_name: share.child_name || "",
      share_id: share.id,
      kind: data.kind,
      title: data.title || "",
      content: data.content,
    });

    await service.entities.Notification.create({
      user_id: share.parent_id,
      title: data.kind === "report" ? "تقرير جديد من المختص" : "ملاحظة جديدة من المختص",
      body:
        data.kind === "report"
          ? `${specialistName} أضاف تقريرًا عن ${share.child_name || "طفلك"} في ملفه.`
          : `${specialistName} أضاف ملاحظة عن ${share.child_name || "طفلك"}.`,
      kind: "specialist_note",
      link: "/parent/notes",
    });

    return { ok: true, note };
  });

// Editing a saved note or report inside the child's file.
export const updateSpecialistNote = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string().min(1),
      content: z.string().min(2).max(2000),
      title: z.string().max(160).optional(),
    }),
  )
  .handler(async ({ context, data }) => {
    const service = context.getBase44().asServiceRole;
    const note = await service.entities.SpecialistNote.get(data.id).catch(() => null);
    if (!note || note.specialist_id !== context.user.id) return { ok: false, reason: "forbidden" };

    const patch = { content: data.content };
    if (data.title !== undefined) patch.title = data.title;
    const updated = await service.entities.SpecialistNote.update(note.id, patch);
    return { ok: true, note: updated };
  });

/* ------------------------------------------------------------------ */
/* AI helpers — child-safe, strictly non-diagnostic                     */
/* ------------------------------------------------------------------ */

const STORY_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    pages: {
      type: "array",
      items: {
        type: "object",
        properties: { text: { type: "string" }, emoji: { type: "string" } },
        required: ["text"],
      },
    },
  },
  required: ["title", "pages"],
};

export const generateMyStory = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      child_id: z.string().min(1),
      drawing_id: z.string().optional().default(""),
      answers: z
        .array(z.object({ q: z.string().max(300), a: z.string().max(700) }))
        .min(1)
        .max(6),
      lang: z.enum(["ar", "en"]).optional().default("ar"),
    }),
  )
  .handler(async ({ context, data }) => {
    const base44 = context.getBase44();
    const child = await base44.entities.Child.get(data.child_id).catch(() => null);
    if (!child) {
      return { ok: false, reason: "child_not_found" };
    }

    let drawing = null;
    if (data.drawing_id) {
      drawing = await base44.entities.Drawing.get(data.drawing_id).catch(() => null);
    }

    const answersText = data.answers.map((a) => `- ${a.q} → ${a.a}`).join("\n");
    const language = data.lang === "ar" ? "Arabic" : "English";

    const prompt = `You are a gentle children's story helper inside LAWNATQ, a creative expression platform for children aged 5-10.
Write a short, warm, child-safe story in ${language}, using simple words and short sentences suitable for a young child.
The story MUST be built from the child's own answers and drawing — never invent unrelated events.

Child name: ${child.name}
Child age: ${child.age}
Drawing title: ${drawing?.title || "(no drawing)"}
The child's own words about the drawing: ${drawing?.description || "(none)"}
The child's answers:
${answersText}

Rules:
- 5 pages, each 1-2 short sentences, with one emoji per page.
- Happy, safe, age-appropriate. No violence, no scary content, no danger.
- Do NOT analyze the child, personality, feelings or mental state. Do not diagnose anything. Do not interpret colors or behavior.
- Do not mention that an AI wrote it.
Return JSON with this exact shape: {"title": "...", "pages": [{"text": "...", "emoji": "..."}]}`;

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          title: { type: "string" },
          pages: {
            type: "array",
            items: {
              type: "object",
              properties: { text: { type: "string" }, emoji: { type: "string" } },
              required: ["text"],
            },
          },
        },
        required: ["title", "pages"],
      },
    });

    const pages = Array.isArray(result?.pages)
      ? result.pages
          .slice(0, 8)
          .map((page) => ({ text: String(page?.text ?? "").slice(0, 700), emoji: String(page?.emoji || "✨").slice(0, 4) }))
          .filter((page) => page.text.length > 0)
      : [];

    if (pages.length === 0) return { ok: false, reason: "empty_story" };

    const story = await base44.entities.Story.create({
      child_id: child.id,
      drawing_id: data.drawing_id || "",
      title: (data.lang === "ar" ? "قصة " : "The story of ") + child.name,
      story_type: "my_story",
      pages,
      answers: { items: data.answers, drawing_title: drawing?.title || "" },
      language: data.lang,
    });

    await base44.entities.ActivityLog.create({
      child_id: child.id,
      activity_type: "my_story",
      title: story.title,
      detail: drawing?.title || "",
      completed_at: new Date().toISOString(),
    });

    return { ok: true, story };
  });

export const generateDescriptiveSummary = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ child_id: z.string().min(1), lang: z.enum(["ar", "en"]).optional().default("ar") }))
  .handler(async ({ context, data }) => {
    const base44 = context.getBase44();
    const child = await base44.entities.Child.get(data.child_id).catch(() => null);
    if (!child || child.parent_id !== context.user.id) return { ok: false, reason: "child_not_found" };

    const drawings = await base44.entities.Drawing.filter({ child_id: child.id });
    const stories = await base44.entities.Story.filter({ child_id: child.id });

    if (drawings.length === 0 && stories.length === 0) {
      return { ok: false, reason: "no_content" };
    }

    const drawingLines = drawings
      .slice(0, 10)
      .map((d) => `- "${d.title || "—"}" | child's words: ${d.description || "(none)"} | type: ${d.activity_type}`)
      .join("\n");
    const storyLines = stories
      .slice(0, 6)
      .map((s) => `- "${s.title}" (${s.story_type})`)
      .join("\n");
    const language = data.lang === "ar" ? "Arabic" : "English";

    const prompt = `You write purely descriptive summaries for parents inside LAWNATQ, a creative expression platform for children.
Summarise ONLY what the child made and said, in ${language}. This is not an assessment.

Child: ${child.name}, age ${child.age}
Drawings:
${drawingLines || "(none)"}
Stories:
${storyLines || "(none)"}

Strict rules:
- Describe content only: themes chosen, objects drawn, words the child used.
- NEVER diagnose, classify, or infer a psychological state, disorder, emotion from colors, or personality trait.
- NEVER interpret a single drawing as evidence of anything about the child.
- Use neutral, supportive language, 2-4 short sentences.
- themes: 2-5 short topic labels taken from the content.
- words: up to 6 words the child actually used.
Return JSON only.`;

    const schema = {
      type: "object",
      properties: {
        summary: { type: "string" },
        themes: { type: "array", items: { type: "string" } },
        words: { type: "array", items: { type: "string" } },
      },
      required: ["summary", "themes", "words"],
    };

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: schema,
    });

    return {
      ok: true,
      summary: String(result?.summary || ""),
      themes: Array.isArray(result?.themes) ? result.themes.slice(0, 6) : [],
      words: Array.isArray(result?.words) ? result.words.slice(0, 8) : [],
    };
  });

export const listMyShares = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const service = context.getBase44().asServiceRole;
    const shares = await service.entities.ReportShare.filter({ specialist_id: context.user.id });
    return shares
      .filter((share) => share.status === "active")
      .map((share) => ({
        id: share.id,
        child_id: share.child_id,
        child_name: share.child_name,
        scope: share.scope || [],
        created_date: share.created_date,
        status: share.status,
      }));
  });

/* ------------------------------------------------------------------ */
/* Data deletion request                                                */
/* ------------------------------------------------------------------ */

export const requestDataDeletion = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44();
    const service = base44.asServiceRole;

    await base44.entities.Notification.create({
      user_id: context.user.id,
      title: "تم تسجيل طلب حذف البيانات",
      body: "تم تسجيل طلبك لحذف الحساب وبيانات الأطفال. سيتواصل معك فريق لونُطق لإتمام الحذف.",
      kind: "system",
      link: "/parent/settings",
    });

    const email = await sendEmail(service, {
      to: "lonotq@gmail.com",
      subject: "طلب حذف حساب وبيانات أطفال — لونُطق",
      body: `طلب ولي أمر حذف حسابه وبيانات أطفاله.\nالبريد المسجل: ${context.user.email}\nالمعرّف: ${context.user.id}\nالتاريخ: ${new Date().toISOString()}`,
    });

    return { ok: true, emailed: email.ok };
  });

/* ------------------------------------------------------------------ */
/* Parent AI assistant + ideas — supportive, never diagnostic           */
/* ------------------------------------------------------------------ */

const PARENT_GUARDRAILS = `You support parents inside LAWNATQ, a creative platform where children draw and tell stories.
Rules:
- Never diagnose, assess, classify or interpret the child's personality, feelings, colours or behaviour.
- Never mention disorders, therapy plans or medical advice.
- Only describe what the child made and offer warm, practical, playful ideas for the parent.
- Keep answers short (2-4 sentences), supportive and concrete.`;

async function childContext(base44, userId, childId) {
  const child = await base44.entities.Child.get(childId).catch(() => null);
  if (!child) return null;
  const drawingsPage = await base44.entities.Drawing.filter({ child_id: child.id }, { sort: "-created_date", limit: 6 });
  const storiesPage = await base44.entities.Story.filter({ child_id: child.id }, { sort: "-created_date", limit: 6 });
  const drawings = Array.isArray(drawingsPage) ? drawingsPage : drawingsPage?.items ?? [];
  const stories = Array.isArray(storiesPage) ? storiesPage : storiesPage?.items ?? [];
  const lines = [
    `Child: ${child.name}, age ${child.age}`,
    drawings.length
      ? `Drawings: ${drawings
          .map((item) => `"${item.title || "—"}"${item.description ? ` (child's own words: ${item.description})` : ""}`)
          .join("; ")}`
      : "Drawings: none yet",
    stories.length ? `Stories: ${stories.map((item) => `"${item.title}"`).join("; ")}` : "Stories: none yet",
  ].join("\n");
  return { child, lines };
}

export const parentAssistant = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      messages: z
        .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(1200) }))
        .min(1)
        .max(12),
      child_id: z.string().max(60).optional().default(""),
      lang: z.enum(["ar", "en"]).optional().default("ar"),
    }),
  )
  .handler(async ({ context, data }) => {
    const base44 = context.getBase44();
    const info = data.child_id ? await childContext(base44, context.user.id, data.child_id) : null;
    if (data.child_id && !info) return { ok: false, reason: "child_not_found" };

    const transcript = data.messages
      .map((message) => `${message.role === "user" ? "Parent" : "You"}: ${message.content}`)
      .join("\n");
    const language = data.lang === "ar" ? "Arabic" : "English";

    const prompt = `${PARENT_GUARDRAILS}

Reply in ${language}.
${info ? `The parent's child context (reference only):\n${info.lines}\n` : ""}
Conversation:
${transcript}
You:`;

    const reply = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
    return { ok: true, reply: String(reply || "").trim().slice(0, 2000) };
  });

export const parentIdeas = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      kind: z.enum(["conversation", "activity"]),
      child_id: z.string().max(60).optional().default(""),
      lang: z.enum(["ar", "en"]).optional().default("ar"),
    }),
  )
  .handler(async ({ context, data }) => {
    const base44 = context.getBase44();
    const info = data.child_id ? await childContext(base44, context.user.id, data.child_id) : null;
    const language = data.lang === "ar" ? "Arabic" : "English";

    const instruction =
      data.kind === "conversation"
        ? `Write 4 short, warm questions a parent can ask their child about the activities above. Each question 8-16 words, open-ended, playful, never about problems, fears or analysing feelings. Put the question itself in "text" and a 2-3 word theme in "title".`
        : `Write 4 short, practical creative activities a parent can do at home with the child, inspired by the activities above. Each has a short "title" (2-4 words) and "text" (1-2 sentences).`;

    const prompt = `${PARENT_GUARDRAILS}

Reply in ${language}.
${info ? `${info.lines}\n` : ""}
${instruction}
Return JSON only.`;

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          items: {
            type: "array",
            items: {
              type: "object",
              properties: { title: { type: "string" }, text: { type: "string" } },
              required: ["title", "text"],
            },
          },
        },
        required: ["items"],
      },
    });

    const items = Array.isArray(result?.items)
      ? result.items
          .slice(0, 4)
          .map((item) => ({
            title: String(item?.title || "").slice(0, 90),
            text: String(item?.text || "").slice(0, 400),
          }))
          .filter((item) => item.text.length > 0)
      : [];

    return { ok: items.length > 0, items };
  });

/* ------------------------------------------------------------------ */
/* Kid story chat — AI asks about the day, then the story is written    */
/* ------------------------------------------------------------------ */

export const storyChat = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      child_id: z.string().min(1),
      messages: z
        .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(600) }))
        .max(14),
      lang: z.enum(["ar", "en"]).optional().default("ar"),
    }),
  )
  .handler(async ({ context, data }) => {
    const base44 = context.getBase44();
    const child = await base44.entities.Child.get(data.child_id).catch(() => null);
    if (!child) return { ok: false, reason: "child_not_found" };

    const answers = data.messages.filter((message) => message.role === "user").length;
    const transcript = data.messages
      .map((message) => `${message.role === "user" ? "Child" : "You"}: ${message.content}`)
      .join("\n");
    const language = data.lang === "ar" ? "Arabic" : "English";

    const prompt = `You are "لونُطق", a gentle story friend talking with a child aged 5-10 (name: ${child.name}).
Reply in ${language}.
Ask ONE very short question at a time (max 20 words) about the child's day: what they did, who they were with, something that made them smile or laugh.
Keep it playful and safe. Never ask about fears, sadness, problems, family conflict or anything sensitive. Never analyse or diagnose the child.
When the child has answered at least 3 questions, stop asking and set "ready" to true with a short happy closing line.
Conversation so far:
${transcript || "(nothing yet)"}
Return JSON only.`;

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: { reply: { type: "string" }, ready: { type: "boolean" } },
        required: ["reply", "ready"],
      },
    });

    return {
      ok: true,
      reply: String(result?.reply || "").slice(0, 600),
      ready: Boolean(result?.ready) || answers >= 4,
    };
  });

/* ------------------------------------------------------------------ */
/* Google Calendar — appointments land on the connected calendar        */
/* ------------------------------------------------------------------ */

const GOOGLE_CALENDAR = "googlecalendar";
const SLOT_MINUTES = 45;

export const googleCalendarStatus = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    try {
      await context.getBase44().asServiceRole.connectors.getConnection(GOOGLE_CALENDAR);
      return { connected: true };
    } catch {
      return { connected: false };
    }
  });

export const syncAppointmentToGoogle = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ appointment_id: z.string().min(1) }))
  .handler(async ({ context, data }) => {
    const service = context.getBase44().asServiceRole;
    const appointment = await service.entities.Appointment.get(data.appointment_id).catch(() => null);
    if (!appointment) return { ok: false, reason: "not_found" };

    const profile = await service.entities.SpecialistProfile.get(appointment.specialist_id).catch(() => null);
    if (profile?.created_by_id !== context.user.id && context.user.role !== "admin") {
      return { ok: false, reason: "forbidden" };
    }

    let connection;
    try {
      connection = await service.connectors.getConnection(GOOGLE_CALENDAR);
    } catch {
      return { ok: false, reason: "not_connected" };
    }

    const start = toDate(appointment.date, appointment.time);
    const end = new Date(start.getTime() + SLOT_MINUTES * 60 * 1000);
    const response = await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${connection.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        summary: `${appointment.child_name || "جلسة"} · لونُطق`,
        description: appointment.notes || "",
        start: { dateTime: start.toISOString(), timeZone: "Asia/Riyadh" },
        end: { dateTime: end.toISOString(), timeZone: "Asia/Riyadh" },
      }),
    });

    if (!response.ok) return { ok: false, reason: "google_error", status: response.status };
    const event = await response.json();
    await service.entities.Appointment
      .update(appointment.id, {
        calendar_event_id: event.id || "",
        calendar_synced_at: new Date().toISOString(),
      })
      .catch(() => null);

    return { ok: true, event_id: event.id || "" };
  });

/* ------------------------------------------------------------------ */
/* Per-drawing descriptive analysis — no diagnosis, ever               */
/* ------------------------------------------------------------------ */

export const analyzeDrawing = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      drawing_id: z.string().min(1),
      lang: z.enum(["ar", "en"]).optional().default("ar"),
    }),
  )
  .handler(async ({ context, data }) => {
    const base44 = context.getBase44();
    const service = base44.asServiceRole;

    const drawing = await base44.entities.Drawing.get(data.drawing_id).catch(() => null);
    if (!drawing) return { ok: false, reason: "drawing_not_found" };
    const child = drawing.child_id
      ? await base44.entities.Child.get(drawing.child_id).catch(() => null)
      : null;

    if (!drawing.image_url) return { ok: false, reason: "no_image" };

    const language = data.lang === "ar" ? "Arabic" : "English";
    const prompt = `You are looking at ONE drawing made by a child (age 5-10). Describe the picture itself, thoroughly and precisely, in ${language}.

How to work:
1. Scan the whole page: corners, edges, centre, background.
2. List EVERY separate element you can actually see: each object, person, animal, tree, sun, house, vehicle, shape, line, scribble, letter, number, symbol or text.
   For each element give "name" (2-5 words) and "detail": 2 short sentences describing that part visually - what it is, its exact colours, where it sits on the page (top / bottom / left / right / centre), its size compared to the page, and the shapes, lines or strokes it is drawn with.
3. Note the colours actually used. The child draws with this approved palette only: red, yellow, blue, light green, dark green, sky blue, navy, purple, pink, black, light brown, dark brown, grey, mauve (each with a light, base and dark shade). Name each colour with these names when it matches.
4. Write "summary": 3-5 sentences that walk through the whole drawing - the main subject first, then what surrounds it, then the background, then the general style (crayon, marker, pencil, digital brush, flat fills, outlines).

Hard rules — visual description only:
- Describe ONLY what is really visible in THIS image: colours, shapes, elements and the details the child drew. Never invent elements, never use generic filler.
- If an area is empty or unclear, say so plainly instead of guessing.
- This is a description, never an interpretation: do not mention or infer the child's feelings, emotions, personality, character, mood, behaviour or mental state, and never explain what a colour or shape "means". No diagnosis of any kind.
- "themes" = short labels of the subjects actually drawn (e.g. sea, house, family), never psychological themes.
- "words" = only words or letters actually written in the drawing, or words the child said about it in the context below; never invented.
- Do not mention that an AI wrote this.

Context only (never copy it as picture content):
Child: ${child?.name || "(unknown)"}, age ${child?.age || "(unknown)"}
Drawing title: ${drawing.title || "(no title)"}
The child's own words: ${drawing.description || "(none)"}
Return JSON only.`;

    const result = await service.integrations.Core.InvokeLLM({
      prompt,
      file_urls: [drawing.image_url],
      model: "claude-sonnet-5",
      response_json_schema: {
        type: "object",
        properties: {
          summary: { type: "string" },
          parts: {
            type: "array",
            items: {
              type: "object",
              properties: { name: { type: "string" }, detail: { type: "string" } },
              required: ["name", "detail"],
            },
          },
          colors: { type: "array", items: { type: "string" } },
          themes: { type: "array", items: { type: "string" } },
          words: { type: "array", items: { type: "string" } },
        },
        required: ["summary", "parts", "themes", "words"],
      },
    });

    const summary = String(result?.summary || "").slice(0, 3000);
    if (!summary) return { ok: false, reason: "empty_analysis" };

    const list = (value, max, length) =>
      Array.isArray(value) ? value.slice(0, max).map((item) => String(item).slice(0, length)) : [];

    const analysis = {
      summary,
      parts: Array.isArray(result?.parts)
        ? result.parts
            .slice(0, 12)
            .map((part) => ({
              name: String(part?.name || "").slice(0, 60),
              detail: String(part?.detail || "").slice(0, 240),
            }))
            .filter((part) => part.name)
        : [],
      colors: list(result?.colors, 10, 20),
      themes: list(result?.themes, 5, 40),
      words: list(result?.words, 6, 40),
      at: new Date().toISOString(),
    };

    // Cached on the drawing so the parent sees it instantly next time.
    await base44.entities.Drawing.update(drawing.id, { analysis }).catch(() => null);

    return { ok: true, ...analysis };
  });

/* ------------------------------------------------------------------ */
/* Child profile deletion — one owner, cascade, safe to repeat          */
/* ------------------------------------------------------------------ */

// Records that belong to a single child and must go with the profile.
const CHILD_OWNED = ["Drawing", "Story", "ActivityLog", "MoodLog", "ReportShare", "SpecialistNote", "Appointment"];

export const deleteChildProfile = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ child_id: z.string().min(1) }))
  .handler(async ({ context, data }) => {
    const service = context.getBase44().asServiceRole;

    const child = await service.entities.Child.get(data.child_id).catch((error) => {
      if (error?.status === 404) return null;
      throw error;
    });

    // Already gone: the list just needs refreshing, not an error.
    if (!child) return { ok: true, alreadyDeleted: true, removed: {} };

    const owns = child.created_by_id === context.user.id || child.parent_id === context.user.id;
    if (!owns && context.user.role !== "admin") return { ok: false, reason: "forbidden" };

    const removed = {};
    for (const entity of CHILD_OWNED) {
      try {
        const result = await service.entities[entity].deleteMany({ child_id: child.id });
        removed[entity] = result?.deleted ?? 0;
      } catch {
        removed[entity] = 0;
      }
    }

    try {
      await service.entities.Child.delete(child.id);
    } catch (error) {
      if (error?.status !== 404) throw error;
    }

    return { ok: true, alreadyDeleted: false, removed };
  });