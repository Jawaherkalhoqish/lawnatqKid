import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Library, Palette } from "lucide-react";
import { Image } from "@/components/ui/image";
import { ASSETS } from "@/lib/assets";
import { useI18n } from "@/lib/i18n";
import { SectionHeading, PillLink } from "@/components/site/SectionHeading";

export const Route = createFileRoute("/_site/activities")({
  head: () => ({ meta: [{ title: "الأنشطة | لونُطق" }] }),
  component: ActivitiesPage,
});

function ActivitiesPage() {
  const { t, lang } = useI18n();
  const cards = [
    {
      img: ASSETS.freeDrawing,
      title: t("kid.drawFree"),
      desc: t("kid.drawFreeDesc"),
      tone: "from-[#F3E9FF] to-[#FFF0F4]",
      icon: Palette,
    },
    {
      img: ASSETS.completeDrawing,
      title: t("kid.drawComplete"),
      desc: t("kid.drawCompleteDesc"),
      tone: "from-[#FFF8E5] to-[#EAFBF6]",
      icon: SparkleIcon,
    },
    {
      img: ASSETS.myStory,
      title: t("kid.myStory"),
      desc: lang === "ar" ? "أسئلة بسيطة، ثم قصة من إجابات طفلك ورسمته." : "Simple questions, then a story built from your child's answers and drawing.",
      tone: "from-[#EAF6FF] to-[#F3E9FF]",
      icon: BookOpen,
    },
    {
      img: ASSETS.completeStory,
      title: t("kid.completeStory"),
      desc: lang === "ar" ? "قصة تبدأ، وطفلك يختار كيف تكمل." : "A story begins and your child chooses how it continues.",
      tone: "from-[#EAFBF6] to-[#FFF8E5]",
      icon: Library,
    },
  ];

  return (
    <div className="lq-section py-10">
      <SectionHeading eyebrow={t("nav.activities")} title={t("sec.activitiesTitle")} subtitle={t("sec.activitiesSub")} />
      <div className="grid gap-5 md:grid-cols-2">
        {cards.map((card) => (
          <article key={card.title} className={`lq-card lq-card-hover overflow-hidden bg-gradient-to-br ${card.tone} p-6`}>
            <div className="flex items-start gap-4">
              <Image src={card.img} alt={card.title} fittingType="fit" className="h-28 w-28 shrink-0 object-contain" />
              <div>
                <h3 className="text-xl font-black text-ink">{card.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/65">{card.desc}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="mt-8 flex flex-col items-center gap-3 text-center">
        <p className="text-sm font-bold text-ink/60">{t("kid.pinSub")}</p>
        <PillLink to="/register">{t("hero.ctaStart")}</PillLink>
      </div>
    </div>
  );
}

function SparkleIcon(props) {
  return <Palette {...props} />;
}