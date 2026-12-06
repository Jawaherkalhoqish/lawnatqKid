import { History } from "lucide-react";
import { useRecords } from "@/hooks/useRecords";
import { useI18n, formatDateTime } from "@/lib/i18n";
import { ACTIVITY_LABELS } from "@/lib/kidData";

// The activity log of one child only — never mixed with a sibling's.
export function ChildActivity({ childId }) {
  const { t, lang } = useI18n();
  const { items } = useRecords("ActivityLog", { child_id: childId }, { sort: "-created_date", limit: 30 });

  if (items.length === 0) return null;

  return (
    <section className="space-y-3">
      <h3 className="flex items-center gap-1.5 text-base font-black text-ink">
        <History className="h-4 w-4 text-grape" />
        {t("parent.activityLog")}
      </h3>
      <ul className="lq-card divide-y divide-border/60 p-0">
        {items.map((entry) => (
          <li key={entry.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
            <span className="truncate text-xs font-bold text-ink/70">
              {ACTIVITY_LABELS[entry.activity_type]?.[lang] || entry.title || entry.activity_type}
            </span>
            <span className="shrink-0 text-[10px] font-bold text-ink/40">
              {formatDateTime(entry.completed_at || entry.created_date, lang)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}