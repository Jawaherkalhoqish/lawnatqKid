import { BookOpen, CalendarDays, Palette, ShieldCheck, Smile, Sparkles, Users } from "lucide-react";

const L = (lang, ar, en) => (lang === "ar" ? ar : en);

export default function WeeklyStatsPanel({ data, lang }) {
  const days = data?.days ?? [];
  const max = Math.max(1, ...days.map((day) => day.count));

  const heroes = [
    {
      icon: ShieldCheck,
      label: L(lang, "المختصون المعتمدون", "Approved specialists"),
      value: data?.approvedSpecialists,
      tone: "bg-mint/15 text-[#0d7a5c]",
    },
    {
      icon: CalendarDays,
      label: L(lang, "المواعيد المحجوزة", "Booked appointments"),
      value: data?.bookedAppointments,
      tone: "bg-sky/15 text-sky",
      hint: data
        ? L(lang, `${data.newAppointments} حجزًا هذا الأسبوع`, `${data.newAppointments} booked this week`)
        : "",
    },
    {
      icon: Sparkles,
      label: L(lang, "نشاط الأطفال هذا الأسبوع", "Children's activity this week"),
      value: data?.activitiesWeek,
      tone: "bg-grape/10 text-grape",
      hint: data
        ? L(lang, `${data.activeChildren} طفلًا نشطًا`, `${data.activeChildren} active children`)
        : "",
    },
  ];

  const details = [
    {
      icon: Palette,
      label: L(lang, "رسومات", "Drawings"),
      value: data?.drawingsWeek,
      tone: "text-coral",
    },
    {
      icon: BookOpen,
      label: L(lang, "قصص", "Stories"),
      value: data?.storiesWeek,
      tone: "text-grape",
    },
    {
      icon: Smile,
      label: L(lang, "تسجيلات مشاعر", "Mood logs"),
      value: data?.moodsWeek,
      tone: "text-[#8a6400]",
    },
    {
      icon: Users,
      label: L(lang, "أطفال نشطون", "Active children"),
      value: data?.activeChildren,
      tone: "text-sky",
    },
  ];

  return (
    <div className="lq-card overflow-hidden p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-black text-ink">{L(lang, "لوحة الإحصاء الأسبوعية", "Weekly stats panel")}</h3>
          <p className="text-xs font-bold text-ink/55">
            {L(lang, "ملخص آخر ٧ أيام في منصة لونُطق.", "A summary of the last 7 days on LAWNATQ.")}
          </p>
        </div>
        <span className="rounded-full bg-grape/10 px-3 py-1 text-[11px] font-black text-grape">
          {L(lang, "آخر ٧ أيام", "Last 7 days")}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {heroes.map((card) => (
          <div key={card.label} className="rounded-[20px] border border-border bg-white p-4">
            <span className={`grid h-9 w-9 place-items-center rounded-xl ${card.tone}`}>
              <card.icon className="h-4 w-4" />
            </span>
            <p className="mt-3 text-2xl font-black leading-none text-ink">{card.value ?? "—"}</p>
            <p className="mt-1 text-xs font-black text-ink/70">{card.label}</p>
            {card.hint ? <p className="mt-1 text-[11px] font-bold text-ink/45">{card.hint}</p> : null}
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-[20px] bg-muted/60 p-4">
        <p className="mb-3 text-xs font-black text-ink/70">
          {L(lang, "نشاط الأطفال يوميًا", "Children's activity per day")}
        </p>
        <div className="flex h-24 items-end gap-2">
          {days.length === 0
            ? Array.from({ length: 7 }).map((_, index) => (
                <div key={index} className="flex-1 rounded-t-lg bg-white" style={{ height: "12%" }} />
              ))
            : days.map((day) => (
                <div key={day.key} className="flex flex-1 flex-col items-center justify-end gap-1">
                  <span className="text-[10px] font-black text-ink/55">{day.count}</span>
                  <div
                    className="w-full rounded-t-lg bg-gradient-to-t from-grape to-coral"
                    style={{ height: `${Math.max(6, (day.count / max) * 100)}%` }}
                  />
                  <span className="text-[10px] font-bold text-ink/45">
                    {new Date(day.key).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-US", {
                      weekday: "short",
                      timeZone: "UTC",
                    })}
                  </span>
                </div>
              ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {details.map((item) => (
          <div key={item.label} className="rounded-2xl border border-border bg-white p-3">
            <item.icon className={`h-4 w-4 ${item.tone}`} />
            <p className="mt-2 text-lg font-black leading-none text-ink">{item.value ?? "—"}</p>
            <p className="mt-1 text-[11px] font-bold text-ink/55">{item.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}