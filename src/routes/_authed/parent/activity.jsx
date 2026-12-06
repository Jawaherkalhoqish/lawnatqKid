import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useRecords } from "@/hooks/useRecords";
import { useI18n, formatDateTime } from "@/lib/i18n";
import { ACTIVITY_LABELS } from "@/lib/kidData";
import { ChildSelect } from "@/components/parent/ChildSelect";
import { EmptyState } from "@/components/dashboard/Panels";

export const Route = createFileRoute("/_authed/parent/activity")({
  component: ActivityPage,
});

function ActivityPage() {
  const { t, lang } = useI18n();
  const [childId, setChildId] = useState("all");
  const query = childId === "all" ? {} : { child_id: childId };
  const { items } = useRecords("ActivityLog", query, { sort: "-created_date", limit: 100 });

  return (
    <div className="space-y-5">
      <ChildSelect value={childId} onChange={setChildId} allowAll />
      {items.length === 0 ? (
        <EmptyState text={t("parent.empty")} />
      ) : (
        <ol className="space-y-2">
          {items.map((activity) => {
            const label = ACTIVITY_LABELS[activity.activity_type];
            return (
              <li key={activity.id} className="lq-card flex items-center gap-3 p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-grape/10 text-grape">
                  {activity.activity_type?.includes("story") ? "📖" : "🎨"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-black text-ink">{activity.title || (label ? label[lang] : activity.activity_type)}</p>
                  <p className="text-[11px] font-bold text-ink/45">{label ? label[lang] : activity.activity_type}</p>
                </div>
                <span className="shrink-0 text-[11px] font-bold text-ink/40">{formatDateTime(activity.completed_at || activity.created_date, lang)}</span>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}