import { createFileRoute, Link, Outlet, useNavigate, useParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Home, LogOut } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useI18n } from "@/lib/i18n";
import { Image } from "@/components/ui/image";
import { ASSETS } from "@/lib/assets";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/_authed/kid/$childId")({
  component: KidLayout,
});

function KidLayout() {
  const { childId } = useParams({ from: "/_authed/kid/$childId" });
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [child, setChild] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    base44.entities.Child.get(childId)
      .then((record) => {
        setChild(record);
        const key = `kid_unlocked_${childId}`;
        if (!record.pin_code || window.sessionStorage.getItem(key) === "1") setUnlocked(true);
      })
      .catch(() => setChild(null))
      .finally(() => setLoading(false));
  }, [childId]);

  function submitPin(event) {
    event.preventDefault();
    if (pin === child?.pin_code) {
      window.sessionStorage.setItem(`kid_unlocked_${childId}`, "1");
      setUnlocked(true);
      setError("");
    } else {
      setError(t("kid.pinWrong"));
      setPin("");
    }
  }

  if (loading) {
    return <div className="grid min-h-screen place-items-center bg-cream text-sm font-bold text-ink/40">{t("common.loading")}</div>;
  }

  if (!child) {
    return (
      <div className="grid min-h-screen place-items-center bg-cream px-4 text-center">
        <div>
          <p className="text-sm font-bold text-ink/50">{t("common.empty")}</p>
          <Link to="/parent/children">
            <Button className="mt-4 rounded-full font-black">{t("parent.children")}</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="grid min-h-screen place-items-center bg-gradient-to-br from-[#F3E9FF] via-[#FFF0F4] to-[#EAF6FF] px-4">
        <div className="lq-card w-full max-w-sm p-6 text-center">
          <Image src={ASSETS.welcome} alt="لونُطق" fittingType="fit" className="mx-auto h-28 w-28" />
          <h1 className="mt-2 text-xl font-black text-ink">{t("kid.pinTitle")}</h1>
          <p className="mt-1 text-xs font-bold text-ink/50">{t("kid.pinSub")}</p>
          <form onSubmit={submitPin} className="mt-4 space-y-3">
            {error && <p className="rounded-2xl bg-destructive/10 px-3 py-2 text-xs font-bold text-destructive">{error}</p>}
            <Input
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
              inputMode="numeric"
              dir="ltr"
              placeholder="••••"
              className="lq-input text-center text-2xl tracking-[0.6em]"
              autoFocus
            />
            <Button type="submit" disabled={pin.length < 4} className="h-12 w-full rounded-full text-base font-black">
              {t("kid.enter")}
            </Button>
          </form>
          <Link to="/parent/children" className="mt-4 block text-xs font-bold text-ink/40 hover:text-grape">
            {t("kid.exit")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFF6FB] via-cream to-[#F1F8FF]">
      <header className="sticky top-0 z-30 border-b border-white/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-2.5">
          <Image src={ASSETS.welcome} alt="لونُطق" fittingType="fit" className="h-11 w-11 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-black text-ink">
              {lang === "ar" ? `${t("kid.hello")} ${child.name}!` : `${t("kid.hello")}, ${child.name}!`}
            </p>
            <p className="text-[10px] font-bold text-ink/40">{child.avatar} {child.age}</p>
          </div>
          <Link to="/kid/$childId" params={{ childId }}>
            <Button variant="outline" size="icon" className="h-11 w-11 rounded-2xl" aria-label={t("kid.home")}>
              <Home className="h-4 w-4" />
            </Button>
          </Link>
          <Button
            variant="outline"
            size="icon"
            className="h-11 w-11 rounded-2xl"
            aria-label={t("kid.back")}
            onClick={() => navigate({ to: "/kid/$childId", params: { childId } })}
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          </Button>
          <Link to="/parent" className="hidden sm:block">
            <Button variant="ghost" size="icon" className="h-11 w-11 rounded-2xl" aria-label={t("kid.exit")}>
              <LogOut className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl px-4 py-5">
        <Outlet />
      </main>
    </div>
  );
}