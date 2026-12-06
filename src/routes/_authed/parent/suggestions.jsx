import { createFileRoute } from "@tanstack/react-router";
import { Lightbulb } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { ACTIVITY_SUGGESTIONS } from "@/lib/kidData";

export const Route = createFileRoute("/_authed/parent/suggestions")({
  component: SuggestionsPage,
});

function SuggestionsPage() {
  const { t, lang } = useI18n();
  return (
    <div className="space-y-5">
      <div className="lq-card flex items-start gap-3 bg-gradient-to-br from-[#FFF8E5] to-white p-4">
        <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-[#b07d00]" />
        <p className="text-xs font-bold leading-relaxed text-ink/65">
          {lang === "ar"
            ? "اقتراحات إبداعية بسيطة يمكن تنفيذها في المنزل، مبنية على الأنشطة المتاحة داخل لونُطق."
            : "Simple creative ideas to try at home, based on the activities available inside LAWNATQ."}
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {ACTIVITY_SUGGESTIONS[lang].map((idea, index) => (
          <div key={idea.title} className="lq-card lq-card-hover p-5">
            <span className="mb-3 grid h-10 w-10 place-items-center rounded-2xl bg-grape/10 text-sm font-black text-grape">
              {index + 1}
            </span>
            <h3 className="text-base font-black text-ink">{idea.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-ink/60">{idea.text}</p>
          </div>
        ))}
      </div>
      <p className="text-center text-[11px] font-bold text-ink/40">{t("parent.notesDisclaimer")}</p>
    </div>
  );
}