import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Stethoscope, UserRoundPlus } from "lucide-react";
import { Image } from "@/components/ui/image";
import { ASSETS } from "@/lib/assets";
import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";

export function SpecialistsSection() {
  const { t, isRTL } = useI18n();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  return (
    <section className="relative overflow-hidden py-14">
      <div className="lq-aura opacity-25" aria-hidden="true" />
      <div className="lq-section relative">
        <SectionHeading eyebrow={t("nav.specialists")} title={t("sec.specTitle")} subtitle={t("sec.specText")} />
        <p className="mx-auto -mt-4 mb-9 max-w-3xl text-center text-base font-bold leading-loose text-ink/70 sm:text-lg">
          {t("spec.sectionIntro")}
        </p>

        <div className="grid items-stretch gap-6 lg:grid-cols-2">
          <div className="overflow-hidden rounded-[30px] border border-white/80 bg-white p-2 shadow-[0_30px_64px_-38px_rgba(138,79,255,0.7)]">
            <Image
              src={ASSETS.creativeLearning}
              alt={t("nav.specialists")}
              className="h-[280px] w-full rounded-[24px] object-cover sm:h-[360px] lg:h-full lg:min-h-[420px]"
            />
          </div>

          <div className="grid gap-5">
            <article className="lq-card lq-card-hover flex flex-col bg-gradient-to-br from-[#F2F8FF] via-white to-[#F6EEFF] p-7">
              <span className="mb-4 grid h-14 w-14 place-items-center rounded-3xl bg-sky/15 text-sky">
                <Stethoscope className="h-7 w-7" strokeWidth={1.8} />
              </span>
              <h3 className="text-xl font-black text-ink">{t("spec.card1Title")}</h3>
              <p className="mt-2 flex-1 text-base leading-relaxed text-ink/70">{t("spec.card1Desc")}</p>
              <Link
                to="/specialists"
                className="mt-6 inline-flex h-12 w-fit items-center gap-2 rounded-full bg-white px-6 text-sm font-black text-grape ring-1 ring-grape/25 transition hover:ring-grape/50"
              >
                {t("spec.card1Cta")}
                <Arrow className="h-4 w-4" />
              </Link>
            </article>

            <article className="lq-card lq-card-hover flex flex-col bg-grape p-7">
              <span className="mb-4 grid h-14 w-14 place-items-center rounded-3xl bg-white/20 text-white">
                <UserRoundPlus className="h-7 w-7" strokeWidth={1.8} />
              </span>
              <h3 className="text-xl font-black text-white">{t("spec.card2Title")}</h3>
              <p className="mt-2 flex-1 text-base leading-relaxed text-white/85">{t("spec.card2Desc")}</p>
              <Link
                to="/register"
                search={{ type: "specialist" }}
                className="mt-6 inline-flex h-12 w-fit items-center gap-2 rounded-full bg-white px-6 text-sm font-black text-grape shadow-[0_18px_34px_-20px_rgba(30,21,42,0.6)] transition hover:bg-[#f7f1ff]"
              >
                {t("spec.card2Cta")}
                <Arrow className="h-4 w-4" />
              </Link>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}