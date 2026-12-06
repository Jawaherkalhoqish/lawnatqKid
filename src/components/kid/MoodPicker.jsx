import { MOODS } from "@/lib/kidData";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function MoodPicker({ onPick, onSkip, compact = false }) {
  const { t, lang } = useI18n();
  return (
    <div className="space-y-4">
      <p className="text-center text-lg font-black text-ink">{t("mood.q")}</p>
      <div className={cn("grid gap-3", compact ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-3")}>
        {MOODS.map((mood) => (
          <button
            key={mood.key}
            type="button"
            onClick={() => onPick(mood.key)}
            className={cn(
              "flex flex-col items-center gap-1 rounded-3xl border-2 bg-white px-3 py-4 transition hover:-translate-y-1 hover:shadow-lg",
              mood.tone,
            )}
          >
            <span className="text-3xl">{mood.emoji}</span>
            <span className="text-xs font-black text-ink/75">{mood[lang]}</span>
          </button>
        ))}
      </div>
      {onSkip && (
        <button type="button" onClick={onSkip} className="block w-full text-center text-xs font-bold text-ink/40 hover:text-grape">
          {t("kid.skip")}
        </button>
      )}
    </div>
  );
}