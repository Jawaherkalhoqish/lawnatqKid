import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useRecords } from "@/hooks/useRecords";
import { useI18n, formatDateTime } from "@/lib/i18n";
import { MOODS, moodByKey } from "@/lib/kidData";
import { ChildSelect } from "@/components/parent/ChildSelect";
import { EmptyState } from "@/components/dashboard/Panels";

export const Route = createFileRoute("/_authed/parent/moods")({
  component: MoodsPage,
});

function MoodsPage() {
  const { t, lang } = useI18n();
  const [childId, setChildId] = useState("");
  const { items: children } = useRecords("Child", {}, { sort: "-created_date" });
  useEffect(() => {
    if (!childId && children[0]) setChildId(children[0].id);
  }, [children, childId]);
  const query = { child_id: childId || "none" };
  const { items } = useRecords("MoodLog", query, { sort: "-created_date", limit: 100 });

  const counts = MOODS.map((mood) => ({ ...mood, count: items.filter((item) => item.mood === mood.key).length }));
  const max = Math.max(1, ...counts.map((c) => c.count));

  return (
    <div className="space-y-5">
      <ChildSelect value={childId} onChange={setChildId} />

      <div className="lq-card flex items-start gap-3 border-sun/40 bg-sun/10 p-4">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#b07d00]" />
        <p className="text-xs font-bold leading-relaxed text-ink/70">{t("parent.notesDisclaimer")}</p>
      </div>

      <div className="lq-card p-5">
        <h2 className="mb-4 text-base font-black text-ink">{t("parent.moods")}</h2>
        <div className="space-y-3">
          {counts.map((mood) => (
            <div key={mood.key} className="flex items-center gap-3">
              <span className="w-28 shrink-0 text-xs font-bold text-ink/60">
                {mood.emoji} {mood[lang]}
              </span>
              <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-grape to-coral"
                  style={{ width: `${(mood.count / max) * 100}%` }}
                />
              </div>
              <span className="w-6 text-end text-xs font-black text-ink/60">{mood.count}</span>
            </div>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState text={t("parent.empty")} />
      ) : (
        <ul className="space-y-2">
          {items.map((entry) => {
            const mood = moodByKey(entry.mood);
            return (
              <li key={entry.id} className="lq-card flex items-center gap-3 p-4">
                <span className="text-2xl">{mood?.emoji || "🙂"}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-black text-ink">
                    {mood ? mood[lang] : entry.mood} · {entry.phase === "before" ? t("mood.phaseBefore") : t("mood.phaseAfter")}
                  </p>
                  <p className="text-[11px] font-bold text-ink/45">{entry.activity_type || "—"}</p>
                </div>
                <span className="shrink-0 text-[11px] font-bold text-ink/40">{formatDateTime(entry.created_date, lang)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}