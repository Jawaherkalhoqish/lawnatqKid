import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowRight, BarChart3, ClipboardList, MessageSquare, RefreshCw, ShieldCheck } from "lucide-react";
import { platformStats } from "@/lib/platform-fns";
import { useAuth } from "@/lib/AuthContext";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { LoadingRow } from "@/components/admin/AdminTable";
import OverviewStats from "@/components/admin/OverviewStats";
import OverviewFeed from "@/components/admin/OverviewFeed";

export const Route = createFileRoute("/_authed/admin/")({
  ssr: false,
  component: AdminOverview,
});

function AdminOverview() {
  const { user } = useAuth();
  const { lang } = useI18n();
  const fetchStats = useServerFn(platformStats);
  const [stats, setStats] = useState(null);
  const [busy, setBusy] = useState(false);
  const L = (ar, en) => (lang === "ar" ? ar : en);
  const Arrow = lang === "ar" ? ArrowLeft : ArrowRight;

  const load = useCallback(async () => {
    setBusy(true);
    try {
      setStats(await fetchStats({ data: { days: 30 } }));
    } catch {
      setStats(null);
    } finally {
      setBusy(false);
    }
  }, [fetchStats]);

  useEffect(() => {
    load().catch(() => null);
  }, [load]);

  const quick = stats
    ? [
        {
          to: "/admin/requests",
          icon: ClipboardList,
          label: L("طلبات تنتظر المراجعة", "Requests awaiting review"),
          value: stats.statuses.pending + stats.statuses.needs_information,
        },
        { to: "/admin/messages", icon: MessageSquare, label: L("رسائل جديدة", "New messages"), value: stats.messages.new },
        { to: "/admin/reports", icon: BarChart3, label: L("تقارير المنصة", "Platform reports"), value: null },
        { to: "/admin/access", icon: ShieldCheck, label: L("الأمان والصلاحيات", "Security & permissions"), value: null },
      ]
    : [];

  return (
    <div className="space-y-4">
      <div className="lq-card flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <p className="text-xs font-black uppercase tracking-wide text-grape">{L("لوحة إدارة لونُطق", "LAWNATQ admin")}</p>
          <h1 className="mt-1 text-xl font-black text-ink">
            {L("مرحبًا", "Welcome")} {user?.full_name || user?.email || ""}
          </h1>
          <p className="mt-1 text-xs font-bold text-ink/50">
            {L(
              "ملخص مباشر للمنصة خلال آخر ٣٠ يومًا، مع كل ما يحتاج قرارًا منك.",
              "A live summary of the platform over the last 30 days, with everything that needs your decision.",
            )}
          </p>
        </div>
        <Button variant="outline" onClick={load} disabled={busy} className="h-11 rounded-full font-black">
          <RefreshCw className={`me-2 h-4 w-4 ${busy ? "animate-spin" : ""}`} />
          {L("تحديث", "Refresh")}
        </Button>
      </div>

      {!stats ? (
        <LoadingRow text={L("جارٍ تحميل ملخص المنصة", "Loading the platform summary")} />
      ) : (
        <>
          <OverviewStats stats={stats} lang={lang} />

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {quick.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="lq-card lq-card-hover flex items-center justify-between gap-3 p-4"
              >
                <span className="flex items-center gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-grape/10 text-grape">
                    <item.icon className="h-4 w-4" />
                  </span>
                  <span className="text-xs font-black text-ink">{item.label}</span>
                </span>
                <span className="flex items-center gap-1 text-sm font-black text-grape">
                  {item.value !== null ? item.value : <Arrow className="h-4 w-4" />}
                </span>
              </Link>
            ))}
          </div>

          <OverviewFeed stats={stats} lang={lang} />

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: L("تسجيلات أولياء الأمور", "Parent sign-ups"), value: stats.window.parents },
              { label: L("ملفات أطفال جديدة", "New child profiles"), value: stats.window.children },
              { label: L("طلبات مختصين", "Specialist requests"), value: stats.window.specialists },
              { label: L("أنشطة مكتملة", "Completed activities"), value: stats.window.activities },
            ].map((tile) => (
              <div key={tile.label} className="lq-card p-4">
                <p className="text-[11px] font-black text-ink/45">{tile.label}</p>
                <p className="mt-1 text-2xl font-black text-ink">{tile.value ?? 0}</p>
                <p className="mt-0.5 text-[10px] font-bold text-ink/40">{L("خلال آخر ٣٠ يومًا", "Last 30 days")}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}