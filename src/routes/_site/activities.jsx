import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BookOpen, Palette, PencilRuler } from "lucide-react";
import { Image } from "@/components/ui/image";
import { ASSETS } from "@/lib/assets";
import { useI18n } from "@/lib/i18n";
import { SectionHeading, PillLink } from "@/components/site/SectionHeading";

export const Route = createFileRoute("/_site/activities")({
  head: () => ({ meta: [{ title: "عالم الرسم | لونُطق" }] }),
  component: ActivitiesPage,
});

function ActivitiesPage() {
  const { t, isRTL } = useI18n();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  const cards = [
    {
      img: ASSETS.freeDrawing,
      title: t("kid.drawFree"),
      desc: t("kid.drawFreeDesc"),
      tone: "bg-[#F7F1F8]",
      icon: Palette,
      iconTone: "bg-grape",
    },
    {
      img: ASSETS.completeDrawing,
      title: t("kid.drawComplete"),
      desc: t("kid.drawCompleteDesc"),
      tone: "bg-[#FBF1EF]",
      icon: PencilRuler,
      iconTone: "bg-coral",
    },
  ];

  return (
    <div className="lq-section py-10">
      <div className="mb-8 flex flex-col items-center gap-4 text-center">
        <Image src={ASSETS.drawing} alt={t("act.draw")} fittingType="fit" className="h-28 w-28" />
        <SectionHeading eyebrow={t("act.draw")} title={t("act.draw")} subtitle={t("act.drawDesc")} />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {cards.map((card) => (
          <article key={card.title} className={`lq-card lq-card-hover overflow-hidden p-6 ${card.tone}`}>
            <div className="flex items-start gap-4">
              <Image src={card.img} alt={card.title} fittingType="fit" className="h-28 w-28 shrink-0 object-contain" />
              <div>
                <span className={`mb-2 grid h-10 w-10 place-items-center rounded-2xl text-white ${card.iconTone}`}>
                  <card.icon className="h-5 w-5" />
                </span>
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

      <div className="lq-card mt-8 flex flex-col items-center justify-between gap-4 bg-[#EFF5F4] p-6 sm:flex-row">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-mint text-white">
            <BookOpen className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-lg font-black text-ink">{t("act.stories")}</h3>
            <p className="text-sm text-ink/60">{t("act.storiesDesc")}</p>
          </div>
        </div>
        <Link
          to="/stories"
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-black text-mint transition hover:bg-white/70"
        >
          {t("act.open")}
          <Arrow className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}