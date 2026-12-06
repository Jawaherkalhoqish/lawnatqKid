import { Eye, Heart, Info } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";

const CARDS = [
  {
    icon: Eye,
    titleKey: "sec.visionTitle",
    textKey: "sec.visionText",
    tone: "from-[#F6EEFF] via-white to-[#FFF1F6]",
    iconTone: "bg-grape/12 text-grape",
  },
  {
    icon: Heart,
    titleKey: "sec.missionTitle",
    textKey: "sec.missionText",
    tone: "from-[#EDFAF5] via-white to-[#EDF6FF]",
    iconTone: "bg-mint/15 text-[#0f9b78]",
  },
  {
    icon: Info,
    titleKey: "sec.aboutTitle",
    textKey: "sec.aboutText",
    tone: "from-[#FFF8E8] via-white to-[#FFF1F4]",
    iconTone: "bg-sun/20 text-[#a97a00]",
  },
];

export function ValueSections() {
  const { t } = useI18n();

  return (
    <section className="relative py-14">
      <div className="lq-section">
        <SectionHeading eyebrow="LAWNATQ" title={t("sec.visionMission")} />
        <div className="grid items-stretch gap-6 md:grid-cols-3">
          {CARDS.map((card) => (
            <article
              key={card.titleKey}
              className={`lq-card lq-card-hover flex h-full flex-col bg-gradient-to-br ${card.tone} p-6 sm:p-7`}
            >
              <span className={`mb-4 grid h-12 w-12 place-items-center rounded-2xl ${card.iconTone}`}>
                <card.icon className="h-6 w-6" />
              </span>
              <h3 className="mb-2 text-xl font-black text-ink">{t(card.titleKey)}</h3>
              <p className="text-[15px] leading-loose text-ink/70">{t(card.textKey)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}