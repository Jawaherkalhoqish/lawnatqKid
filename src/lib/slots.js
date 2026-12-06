export const DEFAULT_WINDOWS = [{ weekday: null, start_time: "09:00", end_time: "17:00" }];

export function slotsForDate(availability, dateStr, stepMinutes = 45) {
  if (!dateStr) return [];
  const day = new Date(`${dateStr}T00:00:00+03:00`).getDay();
  const windows = (availability || []).filter((item) => Number(item.weekday) === day);
  const effective = windows.length > 0 ? windows : [{ start_time: "09:00", end_time: "17:00" }];
  const slots = [];
  for (const window of effective) {
    const [startHour, startMinute] = String(window.start_time).split(":").map(Number);
    const [endHour, endMinute] = String(window.end_time).split(":").map(Number);
    let cursor = startHour * 60 + startMinute;
    const end = endHour * 60 + endMinute;
    while (cursor + stepMinutes <= end) {
      slots.push(`${String(Math.floor(cursor / 60)).padStart(2, "0")}:${String(cursor % 60).padStart(2, "0")}`);
      cursor += stepMinutes;
    }
  }
  return slots;
}

export function todayIso() {
  return new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
}