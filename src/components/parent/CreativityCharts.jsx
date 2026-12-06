import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useRecords } from "@/hooks/useRecords";
import { useI18n, formatDate } from "@/lib/i18n";

const COLORS = ["#8A4FFF", "#FF6B8B", "#FFB800", "#00C896"];

// Sunday-based week key, computed the same way for records and for the buckets.
const weekKey = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  start.setDate(start.getDate() - start.getDay());
  return start.toISOString().slice(0, 10);
};

export function CreativityCharts() {
  const { t, lang } = useI18n();
  const { items: drawings } = useRecords("Drawing", {}, { sort: "-created_date", limit: 300 });
  const { items: stories } = useRecords("Story", {}, { sort: "-created_date", limit: 300 });

  const weekly = useMemo(() => {
    const today = new Date();
    const base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    base.setDate(base.getDate() - base.getDay());

    const buckets = [];
    for (let index = 7; index >= 0; index -= 1) {
      const start = new Date(base);
      start.setDate(base.getDate() - index * 7);
      buckets.push({
        key: start.toISOString().slice(0, 10),
        label: formatDate(start.toISOString(), lang),
        drawings: 0,
        stories: 0,
      });
    }

    const index = new Map(buckets.map((bucket) => [bucket.key, bucket]));
    drawings.forEach((item) => {
      const bucket = index.get(weekKey(item.created_date));
      if (bucket) bucket.drawings += 1;
    });
    stories.forEach((item) => {
      const bucket = index.get(weekKey(item.created_date));
      if (bucket) bucket.stories += 1;
    });
    return buckets;
  }, [drawings, stories, lang]);

  const mix = useMemo(() => {
    const free = drawings.filter((item) => !item.activity_type || item.activity_type === "free").length;
    const complete = drawings.filter((item) => item.activity_type === "complete").length;
    const uploaded = drawings.filter((item) => item.activity_type === "upload").length;
    return [
      { name: t("kid.drawFree"), value: free },
      { name: t("kid.drawComplete"), value: complete },
      { name: t("parent.uploadedBy"), value: uploaded },
      { name: t("parent.stories"), value: stories.length },
    ].filter((item) => item.value > 0);
  }, [drawings, stories, t]);

  const total = weekly.reduce((sum, bucket) => sum + bucket.drawings + bucket.stories, 0);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="lq-card p-5">
        <h3 className="text-base font-black text-ink">{t("parent.activityPace")}</h3>
        <p className="mb-3 text-[11px] font-bold text-ink/45">{t("parent.activityPaceHint")}</p>
        {total === 0 ? (
          <p className="py-14 text-center text-xs font-bold text-ink/40">{t("parent.empty")}</p>
        ) : (
          <div className="h-56" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly} barGap={2}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE7FB" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#6B5B7B" }} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} width={24} tick={{ fontSize: 10, fill: "#6B5B7B" }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: 16, border: "1px solid #E9DDFB", fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="drawings" name={t("parent.drawings")} fill="#8A4FFF" radius={[6, 6, 0, 0]} />
                <Bar dataKey="stories" name={t("parent.stories")} fill="#FF6B8B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="lq-card p-5">
        <h3 className="text-base font-black text-ink">{t("parent.creativityMix")}</h3>
        <p className="mb-3 text-[11px] font-bold text-ink/45">{t("parent.creativityMixHint")}</p>
        {mix.length === 0 ? (
          <p className="py-14 text-center text-xs font-bold text-ink/40">{t("parent.empty")}</p>
        ) : (
          <div className="h-56" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={mix} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80} paddingAngle={3}>
                  {mix.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 16, border: "1px solid #E9DDFB", fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}