import { createFileRoute, Link, Outlet, useNavigate, useParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Home, LogOut } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useI18n } from "@/lib/i18n";
import { Image } from "@/components/ui/image";
import { ASSETS } from "@/lib/assets";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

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
  const [exitOpen, setExitOpen] = useState(false);
  const [exitPin, setExitPin] = useState("");
  const [exitError, setExitError] = useState("");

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

  // The profile was deleted (here or in another tab): leave the child area
  // instead of showing a broken screen.
  useEffect(() => {
    if (!loading && !child) navigate({ to: "/parent/children", replace: true });
  }, [loading, child, navigate]);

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

  function openExit() {
    setExitPin("");
    setExitError("");
    setExitOpen(true);
  }

  function submitExit(event) {
    event.preventDefault();
    if (exitPin === child?.pin_code) {
      setExitOpen(false);
      navigate({ to: "/parent" });
    } else {
      setExitError(t("kid.pinWrong"));
      setExitPin("");
    }
  }

  const exitDialog = (
    <Dialog open={exitOpen} onOpenChange={setExitOpen}>
      <DialogContent className="rounded-3xl sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{t("kid.exitPinTitle")}</DialogTitle>
        </DialogHeader>
        <p className="text-xs font-bold leading-relaxed text-ink/55">{t("kid.exitPinSub")}</p>
        {!child?.pin_code ? (
          <>
            <p className="mt-3 rounded-2xl bg-sun/15 px-3 py-2 text-xs font-bold leading-relaxed text-ink/70">
              {t("kid.noPinSet")}
            </p>
            <Button
              className="mt-3 h-11 w-full rounded-full font-black"
              onClick={() => {
                setExitOpen(false);
                navigate({ to: "/parent" });
              }}
            >
              {lang === "ar" ? "العودة إلى لوحة ولي الأمر" : "Back to the parent dashboard"}
            </Button>
          </>
        ) : (
          <form onSubmit={submitExit} className="mt-3 space-y-3">
            {exitError && (
              <p className="rounded-2xl bg-destructive/10 px-3 py-2 text-xs font-bold text-destructive">{exitError}</p>
            )}
            <Input
              value={exitPin}
              onChange={(event) => setExitPin(event.target.value.replace(/\D/g, "").slice(0, 4))}
              inputMode="numeric"
              dir="ltr"
              placeholder="••••"
              className="lq-input text-center text-xl tracking-[0.6em]"
            />
            <Button type="submit" disabled={exitPin.length < 4} className="h-11 w-full rounded-full font-black">
              {t("kid.enter")}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );

  if (loading) {
    return <div className="grid min-h-screen place-items-center bg-cream text-sm font-bold text-ink/40">{t("common.loading")}</div>;
  }

  if (!child) {
    return (
      <div className="grid min-h-screen place-items-center bg-cream px-4 text-center">
        <p className="text-sm font-bold text-ink/50">{t("common.loading")}</p>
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
          <button
            type="button"
            onClick={openExit}
            className="mt-4 block w-full text-xs font-bold text-ink/40 hover:text-grape"
          >
            {t("kid.exit")}
          </button>
        </div>
        {exitDialog}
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
            <p className="text-[10px] font-bold text-ink/40">
              {t("parent.age")}: {child.age}
            </p>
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
          <Button
            variant="ghost"
            size="icon"
            className="h-11 w-11 rounded-2xl"
            aria-label={t("kid.exit")}
            onClick={openExit}
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </header>
      {exitDialog}
      <main className="mx-auto w-full max-w-5xl px-4 py-5">
        <Outlet />
      </main>
    </div>
  );
}