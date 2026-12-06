import { createFileRoute } from "@tanstack/react-router";
import { LawnatqRegister } from "@/components/auth/LawnatqRegister";
import { safeReturnTo } from "@/lib/authReturnTo";

export const Route = createFileRoute("/register")({
  ssr: false,
  component: RegisterRoute,
});

function RegisterRoute() {
  return <LawnatqRegister returnTo={safeReturnTo(window.location.search) || "/portal"} />;
}