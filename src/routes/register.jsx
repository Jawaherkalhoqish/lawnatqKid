import { createFileRoute } from "@tanstack/react-router";
import { LawnatqRegister } from "@/components/auth/LawnatqRegister";
import { sanitizeReturnTo } from "@/lib/authReturnTo";

export const Route = createFileRoute("/register")({
  ssr: false,
  validateSearch: (search) => ({
    returnTo: typeof search?.returnTo === "string" ? search.returnTo : undefined,
    type: search?.type === "specialist" || search?.type === "parent" ? search.type : undefined,
  }),
  head: () => ({ meta: [{ title: "إنشاء حساب | لونُطق" }] }),
  component: RegisterRoute,
});

function RegisterRoute() {
  const { returnTo, type } = Route.useSearch();
  const destination = sanitizeReturnTo(returnTo);
  return (
    <LawnatqRegister
      returnTo={destination === "/" ? "/portal" : destination}
      initialType={type ?? null}
    />
  );
}