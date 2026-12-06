import { Image } from "@/components/ui/image";
import { ASSETS } from "@/lib/assets";
import { useI18n } from "@/lib/i18n";
import { PillLink } from "@/components/site/SectionHeading";
import { Globe2, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";

export function Hero() {
  const { t } = useI18n();

  return (
    <section className="relative overflow-hidden">
      <div className="lq-aura" aria-hidden="true" />
      <div className="lq-section relative grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_1fr] lg:py-20">
        <div className="lq-fade-up order-2 text-center lg:order-1 lg:text-start">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-grape/15 bg-white/80 px-4 py-2 text-xs font-black text-grape">
            <Globe2 className="h-4 w-4" />
            {t("hero.global")}
          </span>
          <h1 className="font-display text-[clamp(2.9rem,7vw,4.9rem)] font-black leading-[1.05] text-ink">
            <span className="bg-gradient-to-l from-grape via-coral to-sun bg-clip-text text-transparent">لونُطق</span>
          </h1>
          <p className="mt-3 font-display text-[clamp(1.15rem,2.4vw,1.6rem)] font-bold leading-snug text-ink/85">
            {t("hero.tagline")}
          </p>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-ink/65 lg:mx-0">{t("hero.intro")}</p>

          <div className="mt-5 flex justify-center lg:justify-start">
            <p className="flex items-start gap-2 rounded-2xl border border-sun/30 bg-sun/10 px-4 py-3 text-start text-sm font-bold leading-relaxed text-ink/75">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#b07d00]" />
              {t("hero.disclaimer")}
            </p>
          </div>

          <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center lg:justify-start">
            <PillLink to="/register">{t("hero.ctaStart")}</PillLink>
            <PillLink to="/about" variant="outline">
              {t("hero.ctaExplore")}
            </PillLink>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-ink/55 lg:justify-start">
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-coral" />
              {t("act.draw")} + {t("act.stories")}
            </span>
            <span className="flex items-center gap-1.5">
              <HeartHandshake className="h-4 w-4 text-mint" />
              {t("sec.parentsTitle")}
            </span>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <div className="relative mx-auto w-full max-w-[560px]">
            <div className="absolute -inset-4 rounded-[42px] bg-gradient-to-br from-grape/25 via-coral/25 to-sky/25 blur-2xl" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-[36px] border border-white/70 bg-gradient-to-br from-[#F3E9FF] via-[#FFEDF2] to-[#E7F7FF] p-3 shadow-[0_40px_80px_-50px_rgba(138,79,255,0.8)]">
              <div className="lq-blob left-6 top-6 h-24 w-24 bg-coral/50" aria-hidden="true" />
              <div className="lq-blob bottom-8 right-8 h-28 w-28 bg-sky/50" aria-hidden="true" />
              <Image
                src={ASSETS.family}
                alt="عائلة تحتضن شخصية لونُطق مع أدوات رسم"
                fittingType="fit"
                className="relative z-10 h-[260px] w-full sm:h-[380px] lg:h-[460px]"
              />
            </div>
            <div className="absolute -bottom-5 start-4 z-20 flex items-center gap-2 rounded-2xl border border-white bg-white/95 px-4 py-2.5 shadow-lg">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-mint/15 text-mint">♥</span>
              <span className="text-xs font-black text-ink/70">{t("sec.aboutTitle")}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}