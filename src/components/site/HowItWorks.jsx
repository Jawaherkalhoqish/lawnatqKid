import { Baby, DoorOpen, Palette, PartyPopper, Shapes, UserPlus } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";

const STEPS = [
  { key: "how.1", icon: UserPlus, tone: "bg-grape", card: "bg-[#F7F1F8]" },
  { key: "how.2", icon: Baby, tone: "bg-coral", card: "bg-[#FBF1EF]" },
  { key: "how.3", icon: DoorOpen, tone: "bg-mint", card: "bg-[#F0F5F1]" },
  { key: "how.4", icon: Shapes, tone: "bg-sky", card: "bg-[#EFF5F4]" },
  { key: "how.5", icon: Palette, tone: "bg-sun", card: "bg-[#FAF4EC]" },
  { key: "how.6", icon: PartyPopper, tone: "bg-grape", card: "bg-[#F7F1F8]" },
];

export function HowItWorks() {
  const { t } = useI18n();

  return (
    <section className="relative scroll-mt-24 overflow-hidden py-10" id="how">
      <div className="lq-section">
        <SectionHeading eyebrow="LAWNATQ" title={t("sec.howTitle")} subtitle={t("sec.howSub")} />
        <div className="lq-scroll-x -mx-5 px-5 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-6 lg:gap-4 lg:overflow-visible">
          {STEPS.map((step, index) => (
            <article
              key={step.key}
              className={`lq-reveal group w-[228px] shrink-0 snap-center rounded-[28px] border border-border p-5 shadow-[0_18px_40px_-34px_rgba(148,116,157,0.6)] transition duration-300 hover:scale-[1.03] hover:shadow-[0_24px_46px_-30px_rgba(148,116,157,0.55)] lg:w-auto ${step.card}`}
              style={{ animationDelay: `${index * 70}ms` }}
            >
              <span
                className={`mb-4 grid h-12 w-12 place-items-center rounded-2xl text-white transition group-hover:scale-105 ${step.tone}`}
              >
                <step.icon className="h-6 w-6" />
              </span>
              <p className="text-sm font-bold leading-relaxed text-ink/75">{t(step.key)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}