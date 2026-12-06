import { createFileRoute } from "@tanstack/react-router";
import { LawnatqLogin } from "@/components/auth/LawnatqLogin";

export const Route = createFileRoute("/login")({
  ssr: false,
  head: () => ({ meta: [{ title: "تسجيل الدخول | لونُطق" }] }),
  component: LoginRoute,
});

function LoginRoute() {
  return <LawnatqLogin />;
}