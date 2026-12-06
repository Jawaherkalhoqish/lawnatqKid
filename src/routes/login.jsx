import { createFileRoute } from "@tanstack/react-router";
import { LawnatqLogin } from "@/components/auth/LawnatqLogin";

export const Route = createFileRoute("/login")({
  ssr: false,
  validateSearch: (search) => ({
    returnTo: typeof search?.returnTo === "string" ? search.returnTo : undefined,
    type:
      search?.type === "admin" || search?.type === "parent" || search?.type === "specialist"
        ? search.type
        : undefined,
  }),
  head: () => ({ meta: [{ title: "تسجيل الدخول | لونُطق" }] }),
  component: LoginRoute,
});

function LoginRoute() {
  const { type } = Route.useSearch();
  return <LawnatqLogin initialType={type ?? null} />;
}