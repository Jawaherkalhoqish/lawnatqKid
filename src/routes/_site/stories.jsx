import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BookOpen, Palette, Wand2 } from "lucide-react";
import { Image } from "@/components/ui/image";
import { ASSETS } from "@/lib/assets";
import { useI18n } from "@/lib/i18n";
import { SectionHeading, PillLink } from "@/components/site/SectionHeading";

export const Route = createFileRoute("/_site/stories")({
  head: () => ({ meta: [{ title: "عالم القصص | لونُطق" }] }),
  component: StoriesPage,
});

function StoriesPage() {
  const { t, lang, isRTL } = useI18n();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  return (
    <div className="lq-section py-10">
      <div className="mb-8 flex flex-col items-center gap-4 text-center">
        <Image src={ASSETS.stories} alt={t("act.stories")} fittingType="fit" className="h-28 w-28" />
        <SectionHeading eyebrow={t("act.stories")} title={t("act.stories")} subtitle={t("act.storiesDesc")} />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <article className="lq-card lq-card-hover overflow-hidden bg-[#F7F1F8] p-6">
          <Image src={ASSETS.myStory} alt={t("kid.myStory")} fittingType="fit" className="mx-auto mb-4 h-44 object-contain" />
          <h3 className="flex items-center gap-2 text-xl font-black text-ink">
            <Wand2 className="h-5 w-5 text-grape" />
            {t("kid.myStory")}
          </h3>
          <ol className="mt-3 space-y-2 text-sm leading-relaxed text-ink/65">
            <li>{lang === "ar" ? "١. يختار الطفل رسمة من مكتبته أو يرسم رسمة جديدة." : "1. The child picks a drawing from their library or makes a new one."}</li>
            <li>{lang === "ar" ? "٢. يطرح المساعد أسئلة قصيرة وبسيطة." : "2. The assistant asks short, simple questions."}</li>
            <li>{lang === "ar" ? "٣. يجيب الطفل بالكتابة أو بالصوت أو باختيار إجابة." : "3. The child answers by typing, speaking or choosing."}</li>
            <li>{lang === "ar" ? "٤. تُبنى القصة من إجاباته ورسمته، ويقرأها بصفحات ملوّنة." : "4. The story is built from their answers and drawing, read in colorful pages."}</li>
          </ol>
        </article>
        <article className="lq-card lq-card-hover overflow-hidden bg-[#F0F5F1] p-6">
          <Image src={ASSETS.completeStory} alt={t("kid.completeStory")} fittingType="fit" className="mx-auto mb-4 h-44 object-contain" />
          <h3 className="flex items-center gap-2 text-xl font-black text-ink">
            <BookOpen className="h-5 w-5 text-mint" />
            {t("kid.completeStory")}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-ink/65">
            {lang === "ar"
              ? "تبدأ القصة بمقدمة قصيرة، ويختار الطفل كيف تكمل — فتختلف النهاية بحسب اختياراته."
              : "A short opening begins the story, and the child chooses how it continues — the ending changes with their choices."}
          </p>
        </article>
      </div>

      <div className="mt-8 flex justify-center">
        <PillLink to="/register">{t("hero.ctaStart")}</PillLink>
      </div>

      <div className="lq-card mt-8 flex flex-col items-center justify-between gap-4 bg-[#FBF1EF] p-6 sm:flex-row">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-coral text-white">
            <Palette className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-lg font-black text-ink">{t("act.draw")}</h3>
            <p className="text-sm text-ink/60">{t("act.drawDesc")}</p>
          </div>
        </div>
        <Link
          to="/activities"
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-black text-coral transition hover:bg-white/70"
        >
          {t("act.open")}
          <Arrow className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}