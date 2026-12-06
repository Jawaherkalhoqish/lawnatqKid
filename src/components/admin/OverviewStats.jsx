import { ClipboardList, Stethoscope, Users, UsersRound } from "lucide-react";
import { StatCard } from "@/components/dashboard/Panels";

export default function OverviewStats({ stats, lang }) {
  const L = (ar, en) => (lang === "ar" ? ar : en);
  const cards = [
    { icon: UsersRound, label: L("أولياء الأمور", "Parents"), value: stats.totals.parents, tone: "bg-grape/10 text-grape" },
    { icon: Users, label: L("الأطفال المسجلون", "Registered children"), value: stats.totals.children, tone: "bg-sky/15 text-sky" },
    { icon: Stethoscope, label: L("المختصون", "Specialists"), value: stats.totals.specialists, tone: "bg-mint/15 text-[#0d7a5c]" },
    {
      icon: ClipboardList,
      label: L("طلبات تنتظر المراجعة", "Requests awaiting review"),
      value: stats.statuses.pending + stats.statuses.needs_information,
      tone: "bg-sun/20 text-[#8a6400]",
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <StatCard key={card.label} icon={card.icon} label={card.label} value={card.value ?? 0} tone={card.tone} />
      ))}
    </div>
  );
}