import { createFileRoute } from "@tanstack/react-router";
import { LawnatqLogin } from "@/components/auth/LawnatqLogin";
import { safeReturnTo } from "@/lib/authReturnTo";

export const Route = createFileRoute("/login")({
  ssr: false,
  head: () => ({ meta: [{ title: "تسجيل الدخول | لونُطق" }] }),
  component: LoginRoute,
});

function LoginRoute() {
  const returnTo = safeReturnTo(typeof window === "undefined" ? "" : window.location.search) || "/portal";
  return <LawnatqLogin returnTo={returnTo} />;
}