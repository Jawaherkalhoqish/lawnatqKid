import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { platformReports } from "@/lib/platform-fns";
import { useI18n, formatDate } from "@/lib/i18n";
import { LoadingRow } from "@/components/admin/AdminTable";

export const Route = createFileRoute("/_authed/admin/reports")({
  ssr: false,
  component: AdminReports,
});

function AdminReports() {
  const { lang } = useI18n();
  const fetchReports = useServerFn(platformReports);
  const [data, setData] = useState(null);
  const L = (ar, en) => (lang === "ar" ? ar : en);

  const load = useCallback(async () => {
    try {
      setData(await fetchReports());
    } catch {
      setData({ activityByType: [], moods: [], subscriptions: [], drawingsWeek: 0, storiesWeek: 0, recent: [] });
    }
  }, [fetchReports]);

  useEffect(() => {
    load();
  }, [load]);

  if (!data) return <LoadingRow text={L("جارٍ تحميل التقارير", "Loading reports")} />;

  const chartData = (rows, key) =>
    rows.map((row) => ({ name: row[key] || "—", count: row.count ?? 0 }));

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="lq-card p-4">
          <p className="text-[11px] font-bold text-ink/45">{L("رسومات هذا الأسبوع", "Drawings this week")}</p>
          <p className="text-2xl font-black text-ink">{data.drawingsWeek}</p>
        </div>
        <div className="lq-card p-4">
          <p className="text-[11px] font-bold text-ink/45">{L("قصص هذا الأسبوع", "Stories this week")}</p>
          <p className="text-2xl font-black text-ink">{data.storiesWeek}</p>
        </div>
      </div>

      <div className="lq-card p-4">
        <p className="mb-3 text-sm font-black text-ink">{L("الأنشطة حسب النوع", "Activities by type")}</p>
        <div className="h-64 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData(data.activityByType, "activity_type")}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEE7FA" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#8A4FFF" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="lq-card p-4">
          <p className="mb-3 text-sm font-black text-ink">{L("المشاعر المسجلة", "Recorded moods")}</p>
          <div className="h-56 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData(data.moods, "mood")}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEE7FA" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#FF6B8B" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lq-card p-4">
          <p className="mb-3 text-sm font-black text-ink">{L("الاشتراكات حسب الباقة", "Subscriptions by plan")}</p>
          <div className="h-56 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData(data.subscriptions, "plan")}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEE7FA" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#00C896" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="lq-card p-4">
        <p className="mb-2 text-sm font-black text-ink">{L("أحدث الأنشطة على المنصة", "Latest platform activity")}</p>
        {data.recent.length === 0 ? (
          <p className="py-4 text-center text-xs font-bold text-ink/45">{L("لا يوجد نشاط بعد.", "No activity yet.")}</p>
        ) : (
          <ul className="divide-y divide-border/70">
            {data.recent.map((row) => (
              <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="text-xs font-black text-ink/75">{row.title || row.activity_type}</span>
                <span className="text-[10px] font-bold text-ink/40">{formatDate(row.created_date, lang)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}