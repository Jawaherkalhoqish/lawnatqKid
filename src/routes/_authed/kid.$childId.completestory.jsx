import { createFileRoute, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { LINA_STORY } from "@/lib/linaStory";
import { useI18n } from "@/lib/i18n";
import { LinaStory } from "@/components/kid/LinaStory";
import { Image } from "@/components/ui/image";

export const Route = createFileRoute("/_authed/kid/$childId/completestory")({
  component: CompleteStory,
});

// Lina is the approved complete-the-story experience: one story only.
function CompleteStory() {
  const { childId } = useParams({ from: "/_authed/kid/$childId/completestory" });
  const { t, lang } = useI18n();
  const [lina, setLina] = useState(false);

  if (lina) {
    return <LinaStory childId={childId} onExit={() => setLina(false)} />;
  }

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h1 className="text-2xl font-black text-ink">{t("kid.completeStory")}</h1>
        <p className="text-xs font-bold text-ink/50">
          {lang === "ar" ? "قصة لينا — اختر المسار بنفسك" : "Lina's story — you choose the path"}
        </p>
      </div>

      <button
        type="button"
        onClick={() => setLina(true)}
        className="lq-card lq-card-hover block w-full overflow-hidden p-0 text-start"
      >
        <span className="relative block aspect-[2/1] w-full bg-muted">
          <Image
            src={LINA_STORY.cover}
            alt={LINA_STORY[lang]}
            fittingType="fit"
            className="h-full w-full object-contain"
          />
        </span>
        <span className="block px-4 py-4">
          <span className="block text-lg font-black text-ink">{LINA_STORY[lang]}</span>
          <span className="block text-[11px] font-bold text-ink/55">
            {lang === "ar" ? "قصة تفاعلية تختار فيها المسار" : "An interactive story where you choose the path"}
          </span>
        </span>
      </button>
    </div>
  );
}