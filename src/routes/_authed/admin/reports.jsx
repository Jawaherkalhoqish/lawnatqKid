import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ClipboardList, RefreshCw, Stethoscope, Users, UsersRound } from "lucide-react";
import { platformStats } from "@/lib/platform-fns";
import { useI18n } from "@/lib/i18n";
import { StatCard } from "@/components/dashboard/Panels";
import { LoadingRow } from "@/components/admin/AdminTable";
import UserGrowthChart from "@/components/admin/UserGrowthChart";
import ActivityChart from "@/components/admin/ActivityChart";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/admin/reports")({
  ssr: false,
  component: AdminReports,
});

const PERIODS = [
  { days: 7, ar: "٧ أيام", en: "7 days" },
  { days: 30, ar: "٣٠ يومًا", en: "30 days" },
  { days: 90, ar: "٩٠ يومًا", en: "90 days" },
  { days: 180, ar: "٦ أشهر", en: "6 months" },
];

const EMPTY = {
  days: 30,
  totals: { parents: 0, children: 0, specialists: 0 },
  statuses: { pending: 0, needs_information: 0, approved: 0, rejected: 0, suspended: 0 },
  messages: { new: 0, read: 0, replied: 0, archived: 0 },
  window: { parents: 0, children: 0, specialists: 0, activities: 0, drawings: 0, stories: 0 },
  growth: [],
  activity: [],
};

function AdminReports() {
  const { lang } = useI18n();
  const fetchStats = useServerFn(platformStats);
  const [days, setDays] = useState(30);
  const [stats, setStats] = useState(null);
  const [busy, setBusy] = useState(false);
  const L = (ar, en) => (lang === "ar" ? ar : en);

  const load = useCallback(async () => {
    setBusy(true);
    try {
      setStats(await fetchStats({ data: { days } }));
    } catch {
      setStats(EMPTY);
    } finally {
      setBusy(false);
    }
  }, [fetchStats, days]);

  useEffect(() => {
    load().catch(() => null);
  }, [load]);

  const statusTotal =
    stats?.statuses.pending +
      stats?.statuses.needs_information +
      stats?.statuses.approved +
      stats?.statuses.rejected +
      stats?.statuses.suspended || 0;

  const statusRows = stats
    ? [
        { key: "pending", label: L("قيد المراجعة", "In review"), value: stats.statuses.pending, tone: "bg-sun" },
        { key: "needs_information", label: L("بانتظار معلومات", "Info needed"), value: stats.statuses.needs_information, tone: "bg-grape" },
        { key: "approved", label: L("مقبول", "Approved"), value: stats.statuses.approved, tone: "bg-mint" },
        { key: "rejected", label: L("مرفوض", "Rejected"), value: stats.statuses.rejected, tone: "bg-destructive" },
        { key: "suspended", label: L("موقوف", "Suspended"), value: stats.statuses.suspended, tone: "bg-ink/30" },
      ]
    : [];

  const periodLabel = L(
    `خلال ${PERIODS.find((period) => period.days === days)?.ar || ""}`,
    `Last ${PERIODS.find((period) => period.days === days)?.en || ""}`,
  );

  return (
    <div className="space-y-4">
      <div className="lq-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-black text-ink/50">{L("الفترة", "Period")}</span>
          {PERIODS.map((period) => (
            <button
              key={period.days}
              type="button"
              onClick={() => setDays(period.days)}
              className={`rounded-full px-4 py-2 text-xs font-black transition ${
                days === period.days ? "bg-grape text-white shadow" : "bg-muted text-ink/60 hover:bg-grape/10 hover:text-grape"
              }`}
            >
              {lang === "ar" ? period.ar : period.en}
            </button>
          ))}
        </div>
        <Button variant="outline" onClick={load} disabled={busy} className="h-10 rounded-full font-black">
          <RefreshCw className={`me-2 h-4 w-4 ${busy ? "animate-spin" : ""}`} />
          {L("تحديث", "Refresh")}
        </Button>
      </div>

      {!stats ? (
        <LoadingRow text={L("جارٍ تحميل التقارير", "Loading reports")} />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={UsersRound} label={L("إجمالي أولياء الأمور", "Total parents")} value={stats.totals.parents} tone="bg-grape/10 text-grape" />
            <StatCard icon={Users} label={L("إجمالي الأطفال", "Total children")} value={stats.totals.children} tone="bg-sky/15 text-sky" />
            <StatCard icon={Stethoscope} label={L("إجمالي المختصين", "Total specialists")} value={stats.totals.specialists} tone="bg-mint/15 text-[#0d7a5c]" />
            <StatCard
              icon={ClipboardList}
              label={L("طلبات معلقة", "Pending requests")}
              value={stats.statuses.pending + stats.statuses.needs_information}
              tone="bg-sun/20 text-[#8a6400]"
            />
          </div>

          <div className="lq-card p-4">
            <p className="text-sm font-black text-ink">{L("أرقام الفترة", "Period figures")}</p>
            <p className="mb-3 text-xs font-bold text-ink/45">{periodLabel}</p>
            <div className="grid gap-2 sm:grid-cols-3 xl:grid-cols-6">
              {[
                { label: L("أولياء أمور جدد", "New parents"), value: stats.window.parents },
                { label: L("أطفال جدد", "New children"), value: stats.window.children },
                { label: L("طلبات مختصين", "Specialist requests"), value: stats.window.specialists },
                { label: L("أنشطة مكتملة", "Completed activities"), value: stats.window.activities },
                { label: L("رسومات", "Drawings"), value: stats.window.drawings },
                { label: L("قصص", "Stories"), value: stats.window.stories },
              ].map((tile) => (
                <div key={tile.label} className="rounded-2xl bg-muted/60 p-3">
                  <p className="text-[10px] font-black text-ink/45">{tile.label}</p>
                  <p className="mt-1 text-xl font-black text-ink">{tile.value ?? 0}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lq-card p-4">
            <p className="mb-1 text-sm font-black text-ink">{L("نمو المستخدمين", "User growth")}</p>
            <p className="mb-3 text-xs font-bold text-ink/45">{L("التسجيلات الجديدة خلال الفترة المختارة", "New registrations in the selected period")}</p>
            <UserGrowthChart data={stats.growth} lang={lang} />
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            <div className="lq-card p-4">
              <p className="mb-1 text-sm font-black text-ink">{L("نشاط المنصة", "Platform activity")}</p>
              <p className="mb-3 text-xs font-bold text-ink/45">{L("الأنشطة المكتملة خلال الفترة", "Completed activities in the period")}</p>
              <ActivityChart data={stats.activity} />
            </div>

            <div className="lq-card p-4">
              <p className="mb-1 text-sm font-black text-ink">{L("تقرير طلبات المختصين", "Specialist requests report")}</p>
              <p className="mb-3 text-xs font-bold text-ink/45">
                {L("حالة كل الطلبات المسجلة في المنصة", "Status of every request recorded on the platform")}
              </p>
              <div className="space-y-3">
                {statusRows.map((row) => (
                  <div key={row.key}>
                    <div className="mb-1 flex items-center justify-between text-[11px] font-black text-ink/60">
                      <span>{row.label}</span>
                      <span>{row.value ?? 0}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full rounded-full ${row.tone}`}
                        style={{ width: `${statusTotal ? Math.round(((row.value || 0) / statusTotal) * 100) : 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {[
                  { label: L("رسائل جديدة", "New messages"), value: stats.messages.new },
                  { label: L("تم الرد عليها", "Replied"), value: stats.messages.replied },
                  { label: L("مقروءة", "Read"), value: stats.messages.read },
                  { label: L("مؤرشفة", "Archived"), value: stats.messages.archived },
                ].map((tile) => (
                  <div key={tile.label} className="rounded-2xl border border-border/70 p-3">
                    <p className="text-[10px] font-black text-ink/45">{tile.label}</p>
                    <p className="text-lg font-black text-ink">{tile.value ?? 0}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}