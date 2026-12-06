import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { BookOpen, Wand2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { ASSETS } from "@/lib/assets";
import { Image } from "@/components/ui/image";

export const Route = createFileRoute("/_authed/kid/$childId/stories")({
  component: StoriesWorld,
});

function StoriesWorld() {
  const { childId } = useParams({ from: "/_authed/kid/$childId/stories" });
  const { t, lang } = useI18n();

  return (
    <div className="space-y-5">
      <div className="text-center">
        <Image src={ASSETS.stories} alt={t("act.stories")} fittingType="fit" className="mx-auto h-40" />
        <h1 className="mt-1 text-2xl font-black text-ink">{t("act.stories")}</h1>
        <p className="mt-1 text-sm font-bold text-ink/55">{t("act.storiesDesc")}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          to="/kid/$childId/mystory"
          params={{ childId }}
          className="lq-card lq-card-hover bg-gradient-to-br from-[#F3E9FF] to-[#EAF6FF] p-5 text-center"
        >
          <Image src={ASSETS.myStory} alt={t("kid.myStory")} fittingType="fit" className="mx-auto h-40" />
          <p className="mt-2 flex items-center justify-center gap-1.5 text-lg font-black text-ink">
            <Wand2 className="h-4 w-4 text-grape" />
            {t("kid.myStory")}
          </p>
          <p className="mt-1 text-xs font-bold text-ink/55">
            {lang === "ar"
              ? "مساعد ذكي يسألك عن يومك، ثم يصنع قصتك من إجاباتك."
              : "A smart helper asks about your day, then builds your story from your answers."}
          </p>
        </Link>
        <Link
          to="/kid/$childId/completestory"
          params={{ childId }}
          className="lq-card lq-card-hover bg-gradient-to-br from-[#EAFBF6] to-[#FFF8E5] p-5 text-center"
        >
          <Image src={ASSETS.completeStory} alt={t("kid.completeStory")} fittingType="fit" className="mx-auto h-40" />
          <p className="mt-2 flex items-center justify-center gap-1.5 text-lg font-black text-ink">
            <BookOpen className="h-4 w-4 text-mint" />
            {t("kid.completeStory")}
          </p>
          <p className="mt-1 text-xs font-bold text-ink/55">
            {lang === "ar" ? "قصة تبدأ، وأنت تختار كيف تكمل." : "A story begins, and you choose how it continues."}
          </p>
        </Link>
      </div>
    </div>
  );
}