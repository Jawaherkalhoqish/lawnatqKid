import { createFileRoute } from "@tanstack/react-router";
import { Palette, Sparkles } from "lucide-react";
import { Image } from "@/components/ui/image";
import { ASSETS } from "@/lib/assets";
import { useI18n } from "@/lib/i18n";
import { SectionHeading, PillLink } from "@/components/site/SectionHeading";

export const Route = createFileRoute("/_site/activities/drawing")({
  head: () => ({ meta: [{ title: "عالم الرسم | لونُطق" }] }),
  component: DrawingWorldPage,
});

function DrawingWorldPage() {
  const { t } = useI18n();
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
      icon: Sparkles,
    },
  ];

  return (
    <div className="lq-section py-10">
      <SectionHeading as="h1" eyebrow={t("nav.activities")} title={t("act.draw")} subtitle={t("world.drawDesc")} />
      <div className="grid gap-5 md:grid-cols-2">
        {cards.map((card) => (
          <article key={card.title} className={`lq-card lq-card-hover overflow-hidden bg-gradient-to-br ${card.tone} p-6`}>
            <div className="flex items-start gap-4">
              <Image src={card.img} alt={card.title} fittingType="fit" className="h-28 w-28 shrink-0 object-contain" />
              <div>
                <span className="mb-2 grid h-9 w-9 place-items-center rounded-2xl bg-white text-grape">
                  <card.icon className="h-4 w-4" />
                </span>
                <h3 className="text-xl font-black text-ink">{card.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/65">{card.desc}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="mt-8 flex justify-center">
        <PillLink to="/register">{t("hero.ctaStart")}</PillLink>
      </div>
    </div>
  );
}