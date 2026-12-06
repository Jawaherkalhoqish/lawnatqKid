import { createFileRoute } from "@tanstack/react-router";
import { ParentsFeatures } from "@/components/site/ParentsFeatures";
import { PricingSection } from "@/components/site/PricingSection";
import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";
import { ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/_site/parents")({
  head: () => ({ meta: [{ title: "للوالدين | لونُطق" }] }),
  component: ParentsPage,
});

function ParentsPage() {
  const { t } = useI18n();
  return (
    <>
      <div className="lq-section pt-10">
        <SectionHeading eyebrow={t("nav.parents")} title={t("sec.parentsTitle")} subtitle={t("sec.parentsText")} />
      </div>
      <ParentsFeatures />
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