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
        <div className="lq-card relative overflow-hidden bg-gradient-to-br from-[#F6EEFF] via-white to-[#EDF7FF] p-6 sm:p-8">
          <div className="lq-blob -top-10 start-10 h-28 w-28 bg-grape/20" aria-hidden="true" />

          <div className="relative grid items-center gap-7 md:grid-cols-2">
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

            <div className="overflow-hidden rounded-[28px] border border-white/80 bg-white p-2 shadow-[0_28px_58px_-36px_rgba(138,79,255,0.75)]">
              <Image
                src={ASSETS.familyTablet}
                alt={t("nav.parents")}
                className="h-[220px] w-full rounded-[22px] object-cover sm:h-[290px]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}