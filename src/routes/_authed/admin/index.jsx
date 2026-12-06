import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Activity, Clock, RefreshCw, ShieldCheck, ShieldX, UserPlus, Users } from "lucide-react";
import { adminOverview, listSpecialistRequests } from "@/lib/admin-fns";
import { useI18n, formatDate } from "@/lib/i18n";
import { StatCard, Panel, EmptyState } from "@/components/dashboard/Panels";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/admin/")({
  ssr: false,
  component: AdminOverview,
});

function AdminOverview() {
  const { lang } = useI18n();
  const fetchStats = useServerFn(adminOverview);
  const fetchPending = useServerFn(listSpecialistRequests);
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState([]);
  const [busy, setBusy] = useState(false);
  const L = (ar, en) => (lang === "ar" ? ar : en);

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const [counts, rows] = await Promise.all([
        fetchStats(),
        fetchPending({ data: { status: "pending" } }),
      ]);
      setStats(counts);
      setPending(rows.slice(0, 5));
    } finally {
      setBusy(false);
    }
  }, [fetchStats, fetchPending]);

  useEffect(() => {
    load().catch(() => null);
  }, [load]);

  const cards = [
    { icon: Users, label: L("إجمالي المختصين المسجلين", "Total registered specialists"), value: stats?.total, tone: "bg-grape/10 text-grape" },
    { icon: UserPlus, label: L("طلبات جديدة (٧ أيام)", "New requests (7 days)"), value: stats?.new_this_week, tone: "bg-coral/10 text-coral" },
    { icon: Clock, label: L("بانتظار المراجعة", "Awaiting review"), value: stats?.pending, tone: "bg-sun/20 text-[#8a6400]" },
    { icon: ShieldCheck, label: L("المختصون المعتمدون", "Approved specialists"), value: stats?.approved, tone: "bg-mint/15 text-[#0d7a5c]" },
    { icon: ShieldX, label: L("الطلبات المرفوضة", "Rejected requests"), value: stats?.rejected, tone: "bg-destructive/10 text-destructive" },
    { icon: Activity, label: L("المختصون النشطون", "Active specialists"), value: stats?.active, tone: "bg-sky/15 text-sky" },
  ];

  return (
    <div className="space-y-5">
      <div className="lq-card flex flex-wrap items-center justify-between gap-3 bg-gradient-to-br from-[#F3E9FF] to-white p-4">
        <div>
          <h2 className="text-lg font-black text-ink">{L("لوحة الإدارة", "Admin dashboard")}</h2>
          <p className="text-xs font-bold text-ink/55">
            {L("نظرة مباشرة على طلبات المختصين وحالات حساباتهم.", "A live view of specialist requests and account states.")}
          </p>
        </div>
        <Button variant="outline" onClick={() => load()} disabled={busy} className="h-10 rounded-full font-black">
          <RefreshCw className={`me-2 h-4 w-4 ${busy ? "animate-spin" : ""}`} />
          {L("تحديث", "Refresh")}
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <StatCard
            key={card.label}
            icon={card.icon}
            label={card.label}
            value={stats ? card.value : "—"}
            tone={card.tone}
          />
        ))}
      </div>

      {stats?.needs_information > 0 && (
        <div className="lq-card flex items-center justify-between gap-3 border-grape/30 bg-grape/5 p-4">
          <p className="text-sm font-bold text-ink/70">
            {L(
              `${stats.needs_information} طلب بانتظار استكمال البيانات من المختص.`,
              `${stats.needs_information} request(s) waiting for the specialist to complete their data.`,
            )}
          </p>
          <Link to="/admin/requests" className="text-xs font-black text-grape hover:underline">
            {L("عرض", "View")}
          </Link>
        </div>
      )}

      <Panel
        title={L("أحدث الطلبات بانتظار المراجعة", "Latest pending requests")}
        action={
          <Link to="/admin/requests" className="text-xs font-black text-grape hover:underline">
            {L("كل الطلبات", "All requests")}
          </Link>
        }
      >
        {pending.length === 0 ? (
          <EmptyState text={L("لا توجد طلبات بانتظار المراجعة حاليًا.", "No requests are waiting for review.")} />
        ) : (
          <ul className="space-y-2">
            {pending.map((row) => (
              <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted/60 px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-black text-ink">{row.full_name}</p>
                  <p dir="ltr" className="truncate text-[11px] font-bold text-ink/50">
                    {row.email} · {row.specialty}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-ink/40">{formatDate(row.created_date, lang)}</span>
                  <StatusBadge status={row.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}