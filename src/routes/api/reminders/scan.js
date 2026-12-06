import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";

const TZ_OFFSET = "+03:00"; // Asia/Riyadh
const HOUR = 60 * 60 * 1000;

const toDate = (date, time) => new Date(`${date}T${time}:00${TZ_OFFSET}`);

async function log(service, payload) {
  try {
    await service.entities.ReminderLog.create(payload);
  } catch {
    // logging must never break the reminder run
  }
}

async function sendEmail(service, { to, subject, body }) {
  try {
    await service.integrations.Core.SendEmail({ to, subject, body });
    return { ok: true };
  } catch (err) {
    return { ok: false, message: err?.message || "send_failed" };
  }
}

export const Route = createFileRoute("/api/reminders/scan")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ context }) => {
        if (context.user.role !== "admin") {
          return Response.json({ error: "Forbidden" }, { status: 403 });
        }

        const service = context.getBase44().asServiceRole;
        const now = Date.now();

        const page = await service.entities.Appointment.filter(
          { status: { $in: ["pending", "confirmed"] } },
          { sort: "date", limit: 200 },
        );
        const appointments = page?.items ?? [];

        const settingsList = await service.entities.UserSettings.list();
        const settingsByUser = new Map((settingsList ?? []).map((item) => [item.user_id, item]));

        let checked = 0;
        let sent = 0;
        let skipped = 0;
        let failed = 0;

        for (const appointment of appointments) {
          const when = toDate(appointment.date, appointment.time).getTime();
          const diff = when - now;
          if (!Number.isFinite(diff) || diff <= 0 || diff > 24 * HOUR) continue;
          checked += 1;

          const kind = diff <= HOUR ? "h1" : "h24";
          const existing = await service.entities.ReminderLog.filter({
            appointment_id: appointment.id,
            kind,
          });
          const updatedAt = new Date(appointment.updated_date || appointment.created_date).getTime();
          const fresh = existing.filter((entry) => new Date(entry.created_date).getTime() >= updatedAt);

          if (fresh.length > 0) {
            skipped += 1;
            continue;
          }

          // A changed date/time invalidates older reminders: drop them so the new slot is reminded once.
          for (const stale of existing) {
            await service.entities.ReminderLog.delete(stale.id).catch(() => {});
          }

          const settings = settingsByUser.get(appointment.parent_id) || {};
          const label = kind === "h1" ? "بعد ساعة" : "غدًا";

          if (settings.remind_in_app !== false) {
            try {
              await service.entities.Notification.create({
                user_id: appointment.parent_id,
                title: `تذكير بموعد ${label}`,
                body: `موعد ${appointment.child_name} مع ${appointment.specialist_name} بتاريخ ${appointment.date} الساعة ${appointment.time} بتوقيت السعودية.`,
                kind: "reminder",
                link: "/parent/appointments",
              });
              await log(service, {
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
              await log(service, {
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
              subject: "لونُطق — تذكير بموعدك",
              body: `تذكير: موعد ${appointment.child_name} مع ${appointment.specialist_name} بتاريخ ${appointment.date} الساعة ${appointment.time} بتوقيت السعودية.`,
            });
            await log(service, {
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

        return Response.json({ checked, sent, skipped, failed });
      },
    },
  },
});