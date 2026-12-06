import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";

export const Route = createFileRoute("/_site/privacy")({
  head: () => ({ meta: [{ title: "سياسة الخصوصية | لونُطق" }] }),
  component: () => <LegalPage kind="privacy" />,
});