import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, UserRoundPlus } from "lucide-react";
import { Image } from "@/components/ui/image";
import { ASSETS } from "@/lib/assets";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { PricingSection } from "@/components/site/PricingSection";

export const Route = createFileRoute("/_site/parents")({
  head: () => ({
    meta: [
      { title: "للوالدين | لونُطق" },
      {
        name: "description",
        content:
          "مساحة الوالدين في لونُطق: أنشئ ملفات أطفالك وتابع رسوماتهم وقصصهم وأنشطتهم في مكان واحد، دون أي تشخيص.",
      },
    ],
  }),
  component: ParentsPage,
});

const STEPS = [
  { titleKey: "parents.step1Title", textKey: "parents.step1Text" },
  { titleKey: "parents.step2Title", textKey: "parents.step2Text" },
  { titleKey: "parents.step3Title", textKey: "parents.step3Text" },
  { titleKey: "parents.step4Title", textKey: "parents.step4Text" },
];

function ParentsPage() {
  const { t } = useI18n();

  return (
    <>
      <section className="relative overflow-hidden py-12">
        <div className="lq-aura opacity-30" aria-hidden="true" />
        <div className="lq-section relative">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div>
              <span className="mb-3 inline-flex items-center rounded-full bg-grape/10 px-4 py-1.5 text-xs font-black text-grape">
                {t("nav.parents")}
              </span>
              <h1 className="text-3xl font-black leading-tight text-ink sm:text-4xl">{t("sec.parentsTitle")}</h1>
              <p className="mt-3 text-lg font-black text-grape">{t("sec.parentsText")}</p>
              <p className="mt-3 text-base leading-loose text-ink/65">{t("parents.pageIntro")}</p>
              <Button asChild className="mt-7 h-12 rounded-full px-7 text-base font-black">
                <Link to="/register" search={{ type: "parent" }}>
                  <UserRoundPlus className="me-2 h-5 w-5" />
                  {t("parents.stepsCta")}
                </Link>
              </Button>
            </div>

            <div className="overflow-hidden rounded-[30px] border border-white/80 bg-white p-2 shadow-[0_30px_64px_-38px_rgba(138,79,255,0.75)]">
              <Image
                src={ASSETS.familyTablet}
                alt={t("nav.parents")}
                className="h-[250px] w-full rounded-[24px] object-cover sm:h-[340px]"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="lq-section">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-black text-ink sm:text-3xl">{t("parents.stepsTitle")}</h2>
            <p className="mt-2 text-base leading-relaxed text-ink/60">{t("parents.stepsSub")}</p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {STEPS.map((step, index) => (
              <article key={step.titleKey} className="lq-card lq-card-hover flex gap-4 bg-white p-6">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-grape text-base font-black text-white">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-lg font-black text-ink">{t(step.titleKey)}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-ink/65">{t(step.textKey)}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div className="lq-section pb-6">
        <div className="lq-card flex items-start gap-3 border-sun/40 bg-sun/10 p-6">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#b07d00]" />
          <p className="text-sm font-bold leading-relaxed text-ink/75">{t("parent.notesDisclaimer")}</p>
        </div>
      </div>

      <PricingSection compact />
    </>
  );
}