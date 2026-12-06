import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";

const TZ_OFFSET = "+03:00"; // Asia/Riyadh — the platform's single timezone
const HOUR = 60 * 60 * 1000;

const toDate = (date, time) => new Date(`${date}T${time}:00${TZ_OFFSET}`);

const toArray = (page) => (Array.isArray(page) ? page : page?.items ?? []);

async function log(service, payload) {
  try {
    await service.entities.ReminderLog.create(payload);
  } catch {
    // logging must never break the reminder run
  }
}

async function sendEmail(service, { to, subject, body }) {
  if (!to) return { ok: false, message: "no_email" };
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

        // Only confirmed appointments are reminded: a pending, cancelled,
        // completed or rescheduled appointment never sends a reminder.
        const page = await service.entities.Appointment.filter(
          { status: "confirmed" },
          { sort: "date", limit: 200 },
        );
        const appointments = page?.items ?? [];

        const settingsList = toArray(await service.entities.UserSettings.list());
        const settingsByUser = new Map(settingsList.map((item) => [item.user_id, item]));

        const profileList = toArray(await service.entities.SpecialistProfile.list());
        const profileById = new Map(profileList.map((item) => [item.id, item]));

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
          const label = kind === "h1" ? "بعد ساعة" : "غدًا";
          const profile = profileById.get(appointment.specialist_id) || null;
          const updatedAt = new Date(appointment.updated_date || appointment.created_date).getTime();

          const recipients = [
            {
              user_id: appointment.parent_id,
              email: appointment.parent_email,
              link: "/parent/appointments",
              role: "parent",
            },
            profile
              ? {
                  user_id: profile.created_by_id,
                  email: profile.email,
                  link: "/specialist/appointments",
                  role: "specialist",
                }
              : null,
          ].filter((item) => item && item.user_id);

          for (const recipient of recipients) {
            // One reminder per appointment, kind and recipient — never twice.
            const existing = await service.entities.ReminderLog.filter({
              appointment_id: appointment.id,
              kind,
              user_id: recipient.user_id,
            });
            const fresh = existing.filter(
              (entry) => new Date(entry.created_date).getTime() >= updatedAt,
            );
            if (fresh.length > 0) {
              skipped += 1;
              continue;
            }

            // A changed date/time invalidates older reminders for this recipient.
            for (const stale of existing) {
              await service.entities.ReminderLog.delete(stale.id).catch(() => {});
            }

            const settings = settingsByUser.get(recipient.user_id) || {};
            const body =
              recipient.role === "parent"
                ? `موعد ${appointment.child_name} مع ${appointment.specialist_name} بتاريخ ${appointment.date} الساعة ${appointment.time} بتوقيت السعودية.`
                : `جلستك مع ${appointment.parent_name} (${appointment.child_name}) بتاريخ ${appointment.date} الساعة ${appointment.time} بتوقيت السعودية.`;

            if (settings.remind_in_app !== false) {
              try {
                await service.entities.Notification.create({
                  user_id: recipient.user_id,
                  title: `تذكير بموعد ${label}`,
                  body,
                  kind: "reminder",
                  link: recipient.link,
                });
                await log(service, {
                  appointment_id: appointment.id,
                  user_id: recipient.user_id,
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
                  user_id: recipient.user_id,
                  kind,
                  channel: "in_app",
                  status: "failed",
                  detail: err?.message || "failed",
                });
              }
            }

            if (settings.remind_email !== false && recipient.email) {
              const result = await sendEmail(service, {
                to: recipient.email,
                subject: "لونُطق — تذكير بموعدك",
                body: `${body}\n\nفريق لونُطق`,
              });
              await log(service, {
                appointment_id: appointment.id,
                user_id: recipient.user_id,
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

        return Response.json({ checked, sent, skipped, failed });
      },
    },
  },
});