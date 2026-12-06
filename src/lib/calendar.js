const SLOT_MINUTES = 45;

const pad = (value) => String(value).padStart(2, "0");

const stamp = (date) =>
  `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(
    date.getUTCMinutes(),
  )}00Z`;

// A ready-made "add to Google Calendar" link — works for any signed-in user
// without connecting an account, always in Riyadh time.
export function googleCalendarUrl(appointment, lang = "ar") {
  if (!appointment?.date || !appointment?.time) return "";
  const start = new Date(`${appointment.date}T${appointment.time}:00+03:00`);
  if (Number.isNaN(start.getTime())) return "";
  const end = new Date(start.getTime() + SLOT_MINUTES * 60 * 1000);
  const ar = lang === "ar";

  const title = ar
    ? `جلسة ${appointment.child_name || ""} مع ${appointment.specialist_name || ""} · لونُطق`
    : `${appointment.child_name || "Session"} with ${appointment.specialist_name || ""} · LAWNATQ`;

  const details = [
    ar ? "موعد من منصة لونُطق." : "Appointment from LAWNATQ.",
    appointment.session_mode === "online"
      ? ar
        ? "الجلسة عن بعد."
        : "Online session."
      : appointment.location
        ? `${ar ? "المكان" : "Place"}: ${appointment.location}`
        : "",
    appointment.meeting_link || "",
    ar ? "توقيت السعودية (Asia/Riyadh)." : "Riyadh time (Asia/Riyadh).",
  ]
    .filter(Boolean)
    .join("\n");

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${stamp(start)}/${stamp(end)}`,
    details,
    location: appointment.location || appointment.meeting_link || "",
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}