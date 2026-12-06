import { createFileRoute } from "@tanstack/react-router";
import { useRecords } from "@/hooks/useRecords";
import { useI18n, formatDate } from "@/lib/i18n";
import { EmptyState } from "@/components/dashboard/Panels";

export const Route = createFileRoute("/_authed/specialist/notes")({
  component: SpecialistNotes,
});

function SpecialistNotes() {
  const { t, lang } = useI18n();
  const { items } = useRecords("SpecialistNote", {}, { sort: "-created_date", limit: 60 });

  return (
    <div className="space-y-4">
      {items.length === 0 ? (
        <EmptyState text={t("parent.empty")} />
      ) : (
        <ul className="space-y-2">
          {items.map((note) => (
            <li key={note.id} className="lq-card p-5">
              <p className="text-sm leading-relaxed text-ink/80">{note.content}</p>
              <p className="mt-2 text-[11px] font-bold text-ink/45">
                {note.child_name || "—"} · {formatDate(note.created_date, lang)}
              </p>
            </li>
          ))}
        </ul>
      )}
      <p className="text-[11px] font-bold leading-relaxed text-ink/40">{t("parent.notesDisclaimer")}</p>
    </div>
  );
}