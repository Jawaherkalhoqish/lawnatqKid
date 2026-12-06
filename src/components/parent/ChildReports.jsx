import { FileText } from "lucide-react";
import { useRecords } from "@/hooks/useRecords";
import { useI18n, formatDate } from "@/lib/i18n";

// Reports and notes the specialists saved for this child, shown to the parent.
export function ChildReports({ childId }) {
  const { t, lang } = useI18n();
  const { items } = useRecords("SpecialistNote", { child_id: childId }, { sort: "-created_date", limit: 20 });

  if (items.length === 0) return null;

  return (
    <section className="space-y-3">
      <h3 className="flex items-center gap-1.5 text-base font-black text-ink">
        <FileText className="h-4 w-4 text-grape" />
        {t("parent.childReports")}
      </h3>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id} className="lq-card p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-black text-ink">
                {item.title || (item.kind === "report" ? t("spec.childReports") : t("spec.notes"))}
              </p>
              <span className="shrink-0 text-[10px] font-bold text-ink/40">
                {formatDate(item.updated_date || item.created_date, lang)}
              </span>
            </div>
            <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-ink/70">{item.content}</p>
            {item.specialist_name && (
              <p className="mt-1 text-[10px] font-bold text-ink/40">{item.specialist_name}</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}