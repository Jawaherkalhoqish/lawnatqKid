import { Image } from "@/components/ui/image";
import { ASSETS } from "@/lib/assets";
import { useI18n } from "@/lib/i18n";
import { PillLink } from "@/components/site/SectionHeading";

export function ParentsFeatures() {
  const { t } = useI18n();

  return (
    <section className="relative overflow-hidden py-16">
      <div className="lq-aura opacity-30" aria-hidden="true" />
      <div className="lq-section relative">
        <div className="mx-auto flex max-w-3xl flex-col items-center px-2 text-center">
          <Image
            src={ASSETS.celebrate}
            alt=""
            fittingType="fit"
            aria-hidden="true"
            className="lq-float mb-6 h-24 w-24 object-contain sm:h-28 sm:w-28"
          />
          <span className="mb-4 inline-flex items-center rounded-full bg-grape/10 px-4 py-1.5 text-xs font-black text-grape">
            {t("nav.parents")}
          </span>
          <h2 className="text-balance text-3xl font-black leading-tight text-ink sm:text-4xl">
            {t("sec.parentsText")}
          </h2>
          <p className="mt-4 max-w-xl text-lg font-bold leading-relaxed text-ink/60 sm:text-xl">
            {t("sec.parentsLine")}
          </p>
          <div className="mt-7">
            <PillLink to="/parents">{t("parents.cta")}</PillLink>
          </div>
        </div>
      </div>
    </section>
  );
}