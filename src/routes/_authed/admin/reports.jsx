import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ClipboardList, ShieldCheck, ShieldX, Stethoscope, Users, UsersRound } from "lucide-react";
import { adminWeeklyStats, platformStats } from "@/lib/platform-fns";
import { useI18n } from "@/lib/i18n";
import { StatCard } from "@/components/dashboard/Panels";
import { LoadingRow } from "@/components/admin/AdminTable";
import UserGrowthChart from "@/components/admin/UserGrowthChart";
import ActivityChart from "@/components/admin/ActivityChart";

export const Route = createFileRoute("/_authed/admin/reports")({
  ssr: false,
  component: AdminReports,
});

const EMPTY = { parents: 0, children: 0, specialists: 0, pending: 0, approved: 0, rejected: 0, months: [] };

function AdminReports() {
  const { lang } = useI18n();
  const fetchStats = useServerFn(platformStats);
  const fetchWeekly = useServerFn(adminWeeklyStats);
  const [stats, setStats] = useState(null);
  const [weekly, setWeekly] = useState(null);
  const L = (ar, en) => (lang === "ar" ? ar : en);

  const load = useCallback(async () => {
    try {
      const [statsData, weeklyData] = await Promise.all([fetchStats(), fetchWeekly()]);
      setStats(statsData);
      setWeekly(weeklyData);
    } catch {
      setStats(EMPTY);
    }
  }, [fetchStats, fetchWeekly]);

  useEffect(() => {
    load().catch(() => null);
  }, [load]);

  if (!stats) return <LoadingRow text={L("جارٍ تحميل التقارير", "Loading reports")} />;

  const cards = [
    { icon: UsersRound, label: L("أولياء الأمور", "Parents"), value: stats.parents, tone: "bg-grape/10 text-grape" },
    { icon: Users, label: L("الأطفال المسجلون", "Registered children"), value: stats.children, tone: "bg-sky/15 text-sky" },
    { icon: Stethoscope, label: L("المختصون", "Specialists"), value: stats.specialists, tone: "bg-mint/15 text-[#0d7a5c]" },
    { icon: ClipboardList, label: L("طلبات معلقة", "Pending requests"), value: stats.pending, tone: "bg-sun/20 text-[#8a6400]" },
    { icon: ShieldCheck, label: L("طلبات مقبولة", "Approved requests"), value: stats.approved, tone: "bg-mint/15 text-[#0d7a5c]" },
    { icon: ShieldX, label: L("طلبات مرفوضة", "Rejected requests"), value: stats.rejected, tone: "bg-destructive/10 text-destructive" },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <StatCard key={card.label} icon={card.icon} label={card.label} value={card.value ?? 0} tone={card.tone} />
        ))}
      </div>

      <div className="lq-card p-4">
        <p className="mb-1 text-sm font-black text-ink">{L("نمو المستخدمين", "User growth")}</p>
        <p className="mb-3 text-xs font-bold text-ink/45">{L("التسجيلات الجديدة خلال آخر ٦ أشهر", "New registrations over the last 6 months")}</p>
        <UserGrowthChart months={stats.months} lang={lang} />
      </div>

      <div className="lq-card p-4">
        <p className="mb-1 text-sm font-black text-ink">{L("نشاط المنصة", "Platform activity")}</p>
        <p className="mb-3 text-xs font-bold text-ink/45">{L("الأنشطة المكتملة خلال آخر ٧ أيام", "Completed activities over the last 7 days")}</p>
        <ActivityChart days={weekly?.days ?? []} />
      </div>
    </div>
  );
}