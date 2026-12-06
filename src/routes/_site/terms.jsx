import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";

export const Route = createFileRoute("/_site/terms")({
  head: () => ({ meta: [{ title: "شروط الاستخدام | لونُطق" }] }),
  component: () => <LegalPage kind="terms" />,
});