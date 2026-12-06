import { createFileRoute } from "@tanstack/react-router";
import { ContactSection } from "@/components/site/ContactSection";

export const Route = createFileRoute("/_site/contact")({
  head: () => ({ meta: [{ title: "تواصل معنا | لونُطق" }] }),
  component: ContactPage,
});

function ContactPage() {
  return <ContactSection titleAs="h1" />;
}