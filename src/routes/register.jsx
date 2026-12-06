import { createFileRoute } from "@tanstack/react-router";
import { LawnatqRegister } from "@/components/auth/LawnatqRegister";
import { safeReturnTo } from "@/lib/authReturnTo";

export const Route = createFileRoute("/register")({
  ssr: false,
  validateSearch: (search) => ({
    type: search.type === "specialist" ? "specialist" : search.type === "parent" ? "parent" : undefined,
  }),
  component: RegisterRoute,
});

function RegisterRoute() {
  const { type } = Route.useSearch();
  return (
    <LawnatqRegister
      returnTo={safeReturnTo(window.location.search) || "/portal"}
      initialType={type}
    />
  );
}