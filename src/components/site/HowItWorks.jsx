import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";

const STEP_COLORS = ["bg-grape", "bg-coral", "bg-sun", "bg-mint", "bg-sky", "bg-[#A052FF]"];

export function HowItWorks() {
  const { t } = useI18n();
  const steps = [1, 2, 3, 4, 5, 6];

  return (
    <section id="how" className="relative overflow-hidden py-10">
      <div className="lq-section">
        <SectionHeading eyebrow="01 → 06" title={t("sec.howTitle")} subtitle={t("sec.howSub")} />
        <ol className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
          {steps.map((n, i) => (
            <li key={n} className="lq-card lq-card-hover relative p-5">
              <span
                className={`mb-3 grid h-10 w-10 place-items-center rounded-2xl text-sm font-black text-white ${STEP_COLORS[i]}`}
              >
                {n}
              </span>
              <p className="text-sm font-bold leading-relaxed text-ink/75">{t(`how.${n}`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}