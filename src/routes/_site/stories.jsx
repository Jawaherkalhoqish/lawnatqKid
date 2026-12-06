import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Wand2 } from "lucide-react";
import { Image } from "@/components/ui/image";
import { ASSETS } from "@/lib/assets";
import { useI18n } from "@/lib/i18n";
import { SectionHeading, PillLink } from "@/components/site/SectionHeading";

export const Route = createFileRoute("/_site/stories")({
  head: () => ({ meta: [{ title: "القصص | لونُطق" }] }),
  component: StoriesPage,
});

function StoriesPage() {
  const { t, lang } = useI18n();
  return (
    <div className="lq-section py-10">
      <SectionHeading as="h1" eyebrow={t("nav.stories")} title={t("act.stories")} subtitle={t("act.storiesDesc")} />
      <div className="grid gap-5 md:grid-cols-2">
        <article className="lq-card lq-card-hover overflow-hidden bg-gradient-to-br from-[#F3E9FF] to-[#EAF6FF] p-6">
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
        <article className="lq-card lq-card-hover overflow-hidden bg-gradient-to-br from-[#EAFBF6] to-[#FFF8E5] p-6">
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
    </div>
  );
}