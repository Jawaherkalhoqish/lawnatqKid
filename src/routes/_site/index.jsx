import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/site/Hero";
import { ValueSections } from "@/components/site/ValueSections";
import { HowItWorks } from "@/components/site/HowItWorks";
import { WorldsGrid } from "@/components/site/WorldsGrid";
import { ParentsFeatures } from "@/components/site/ParentsFeatures";
import { SpecialistsSection } from "@/components/site/SpecialistsSection";
import { PricingSection } from "@/components/site/PricingSection";
import { ContactSection } from "@/components/site/ContactSection";

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [
      { title: "لونُطق | LAWNATQ — لأن لكل طفل لونًا وصوتًا يستحق أن يُسمع" },
      {
        name: "description",
        content:
          "منصة لونُطق: مساحة آمنة للأطفال من ٥ إلى ١٠ سنوات للتعبير بالرسم والقصص، مع مساحة لولي الأمر للمتابعة. ليست أداة تشخيص أو علاج.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <>
      <Hero />
      <ValueSections />
      <HowItWorks />
      <WorldsGrid />
      <ParentsFeatures />
      <SpecialistsSection />
      <PricingSection />
      <ContactSection showForm={false} />
    </>
  );
}