import { Eye, Heart, Sprout } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";

export function ValueSections() {
  const { t } = useI18n();

  const cards = [
    {
      icon: Eye,
      title: t("sec.visionTitle"),
      text: t("sec.visionText"),
      iconTone: "bg-grape",
      cardTone: "bg-[#F7F1F8]",
    },
    {
      icon: Heart,
      title: t("sec.missionTitle"),
      text: t("sec.missionText"),
      iconTone: "bg-coral",
      cardTone: "bg-[#FBF1EF]",
    },
    {
      icon: Sprout,
      title: t("sec.aboutTitle"),
      text: t("sec.aboutText"),
      iconTone: "bg-mint",
      cardTone: "bg-[#F0F5F1]",
    },
  ];

  return (
    <section className="relative py-10">
      <div className="lq-section">
        <SectionHeading eyebrow="LAWNATQ" title={t("sec.visionMission")} />
        <div className="grid items-stretch gap-5 md:grid-cols-3">
          {cards.map((card) => (
            <article
              key={card.title}
              className={`lq-card lq-card-hover lq-reveal flex h-full flex-col p-7 ${card.cardTone}`}
            >
              <span className={`mb-4 grid h-12 w-12 place-items-center rounded-2xl text-white ${card.iconTone}`}>
                <card.icon className="h-6 w-6" />
              </span>
              <h3 className="mb-2 text-xl font-black text-ink">{card.title}</h3>
              <p className="text-[15px] leading-loose text-ink/70">{card.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}