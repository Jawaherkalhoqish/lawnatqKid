import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Stethoscope, UserRoundPlus } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";
import { SpecialistFields } from "@/components/site/SpecialistFields";

export function SpecialistsSection() {
  const { t, isRTL } = useI18n();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  return (
    <section className="relative py-14">
      <div className="lq-section">
        <SectionHeading eyebrow={t("nav.specialists")} title={t("sec.specTitle")} subtitle={t("sec.specText")} />
        <p className="mx-auto -mt-4 mb-8 max-w-2xl text-center text-[15px] leading-relaxed text-ink/60">
          {t("spec.sectionIntro")}
        </p>

        <div className="grid items-stretch gap-5 md:grid-cols-2">
          <article className="lq-card lq-card-hover flex h-full flex-col bg-gradient-to-br from-[#F2F8FF] via-white to-[#F6EEFF] p-7">
            <span className="mb-4 grid h-14 w-14 place-items-center rounded-3xl bg-sky/15 text-sky">
              <Stethoscope className="h-7 w-7" strokeWidth={1.8} />
            </span>
            <h3 className="text-xl font-black text-ink">{t("spec.card1Title")}</h3>
            <p className="mt-2 flex-1 text-[15px] leading-relaxed text-ink/65">{t("spec.card1Desc")}</p>
            <Link
              to="/specialists"
              className="mt-6 inline-flex h-12 w-fit items-center gap-2 rounded-full bg-white px-6 text-sm font-black text-grape ring-1 ring-grape/20 transition hover:ring-grape/45"
            >
              {t("spec.card1Cta")}
              <Arrow className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
          </article>

          <article className="lq-card lq-card-hover flex h-full flex-col bg-gradient-to-br from-[#F6EEFF] via-white to-[#FFF3F7] p-7">
            <span className="mb-4 grid h-14 w-14 place-items-center rounded-3xl bg-grape/12 text-grape">
              <UserRoundPlus className="h-7 w-7" strokeWidth={1.8} />
            </span>
            <h3 className="text-xl font-black text-ink">{t("spec.card2Title")}</h3>
            <p className="mt-2 flex-1 text-[15px] leading-relaxed text-ink/65">{t("spec.card2Desc")}</p>
            <Link
              to="/register"
              search={{ type: "specialist" }}
              className="mt-6 inline-flex h-12 w-fit items-center gap-2 rounded-full bg-grape px-6 text-sm font-black text-white shadow-[0_18px_34px_-18px_rgba(138,79,255,0.9)] transition hover:bg-[#7a3ef0]"
            >
              {t("spec.card2Cta")}
              <Arrow className="h-4 w-4" />
            </Link>
          </article>
        </div>

        <SpecialistFields />
      </div>
    </section>
  );
}