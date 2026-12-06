import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";
import { ValueSections } from "@/components/site/ValueSections";
import { HowItWorks } from "@/components/site/HowItWorks";
import { ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/_site/vision")({
  head: () => ({ meta: [{ title: "رؤيتنا | لونُطق" }] }),
  component: VisionPage,
});

function VisionPage() {
  const { t } = useI18n();
  return (
    <>
      <div className="lq-section py-10">
        <SectionHeading as="h1" eyebrow="LAWNATQ" title={t("nav.vision")} subtitle={t("brand.tagline")} />
      </div>
      <ValueSections />
      <HowItWorks />
      <div className="lq-section pb-10">
        <div className="lq-card flex items-start gap-3 border-sun/40 bg-sun/10 p-6">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#b07d00]" />
          <p className="text-sm font-bold leading-relaxed text-ink/75">{t("hero.disclaimer")}</p>
        </div>
      </div>
    </>
  );
}