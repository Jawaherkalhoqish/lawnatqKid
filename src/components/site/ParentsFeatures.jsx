import { Image } from "@/components/ui/image";
import { ASSETS } from "@/lib/assets";
import { useI18n } from "@/lib/i18n";
import { PillLink } from "@/components/site/SectionHeading";

export function ParentsFeatures() {
  const { t } = useI18n();

  return (
    <section className="relative overflow-hidden py-14">
      <div className="lq-aura opacity-25" aria-hidden="true" />
      <div className="lq-section relative">
        <div className="lq-card relative overflow-hidden bg-gradient-to-br from-[#F6EEFF] via-white to-[#EDF7FF] p-7 sm:p-10">
          <div className="lq-blob -top-10 end-10 h-28 w-28 bg-grape/25" aria-hidden="true" />
          <div className="lq-blob -bottom-12 start-10 h-32 w-32 bg-sky/25" aria-hidden="true" />

          <div className="relative grid items-center gap-8 md:grid-cols-[0.75fr_1.25fr]">
            <div className="flex justify-center">
              <div className="grid place-items-center rounded-[34px] border border-white/80 bg-white/70 p-5 shadow-[0_24px_50px_-34px_rgba(138,79,255,0.85)]">
                <Image
                  src={ASSETS.celebrate}
                  alt=""
                  fittingType="fit"
                  aria-hidden="true"
                  className="lq-float h-28 w-28 object-contain sm:h-32 sm:w-32"
                />
              </div>
            </div>

            <div className="text-center md:text-start">
              <span className="mb-3 inline-flex items-center rounded-full bg-grape/10 px-4 py-1.5 text-xs font-black text-grape">
                {t("nav.parents")}
              </span>
              <h2 className="text-balance text-2xl font-black leading-tight text-ink sm:text-3xl">
                {t("sec.parentsText")}
              </h2>
              <p className="mt-3 text-base font-bold leading-relaxed text-ink/60 sm:text-lg">
                {t("sec.parentsLine")}
              </p>
              <div className="mt-6 flex justify-center md:justify-start">
                <PillLink to="/parents">{t("parents.cta")}</PillLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}