import { createFileRoute } from "@tanstack/react-router";
import { PricingSection } from "@/components/site/PricingSection";

export const Route = createFileRoute("/_site/pricing")({
  head: () => ({ meta: [{ title: "الاشتراكات | لونُطق" }] }),
  component: PricingPage,
});

function PricingPage() {
  return <PricingSection headingAs="h1" />;
}