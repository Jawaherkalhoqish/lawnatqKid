import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { LogIn, Menu, Pause, Play, Volume2, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/AuthContext";
import { useAudio } from "@/lib/audio";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { LanguageToggle } from "@/components/site/LanguageToggle";
import { Wordmark } from "@/components/site/Wordmark";

export const NAV_LINKS = [
  { to: "/", key: "nav.home", exact: true },
  { to: "/activities", key: "nav.activities" },
  { to: "/stories", key: "nav.stories" },
  { to: "/specialists", key: "nav.specialists" },
  { to: "/parents", key: "nav.parents" },
];

export const MENU_LINKS = [
  { to: "/", key: "nav.home", exact: true },
  { to: "/", hash: "how", key: "nav.how" },
  { to: "/activities", key: "nav.activities" },
  { to: "/stories", key: "nav.stories" },
  { to: "/parents", key: "nav.parents" },
  { to: "/specialists", key: "nav.specialists" },
  { to: "/pricing", key: "nav.pricing" },
  { to: "/contact", key: "nav.contact" },
];

export function Navbar() {
  const { t } = useI18n();
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-cream/90 backdrop-blur-xl">
      <div className="lq-section flex h-[76px] items-center justify-between gap-3">
        <Link to="/" className="shrink-0" aria-label="LAWNATQ">
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.key}
              to={link.to}
              activeOptions={{ exact: link.exact }}
              activeProps={{ className: "bg-grape/10 text-grape" }}
              className="rounded-full px-3.5 py-2 text-sm font-bold text-ink/70 transition hover:bg-grape/5 hover:text-grape"
            >
              {t(link.key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            asChild
            className="hidden h-11 rounded-full px-6 font-bold shadow-[0_14px_28px_-16px_rgba(148,116,157,0.85)] lg:inline-flex"
          >
            <Link to={isAuthenticated ? "/portal" : "/login"}>
              <LogIn className="me-2 h-4 w-4" />
              {isAuthenticated ? t("nav.dashboard") : t("nav.login")}
            </Link>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="h-11 w-11 rounded-full border-grape/20 bg-white text-grape"
                aria-label={t("nav.menu")}
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-[88vw] max-w-sm border-none bg-cream p-0 [&>button]:hidden"
            >
              <div className="flex h-full flex-col">
                <div className="flex items-center justify-between border-b border-border px-5 py-4">
                  <SheetTitle className="text-start">
                    <Wordmark />
                  </SheetTitle>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setOpen(false)}
                    aria-label={t("common.close")}
                    className="rounded-full text-ink/60"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>

                <nav className="flex-1 overflow-y-auto px-3 py-4">
                  {MENU_LINKS.map((link) => (
                    <Link
                      key={link.key}
                      to={link.to}
                      hash={link.hash}
                      onClick={() => setOpen(false)}
                      activeOptions={{ exact: link.exact }}
                      activeProps={{ className: "bg-grape/10 text-grape" }}
                      className="block rounded-2xl px-4 py-3 text-base font-bold text-ink/80 transition hover:bg-grape/5 hover:text-grape"
                    >
                      {t(link.key)}
                    </Link>
                  ))}
                </nav>

                <div className="space-y-3 border-t border-border p-4">
                  <AudioPanel />
                  <div className="rounded-3xl border border-border bg-white p-4">
                    <p className="mb-2 text-sm font-black text-ink">{t("menu.langTitle")}</p>
                    <LanguageToggle className="w-full justify-center" />
                  </div>
                  <Button asChild className="h-12 w-full rounded-full font-black">
                    <Link to={isAuthenticated ? "/portal" : "/login"} onClick={() => setOpen(false)}>
                      <LogIn className="me-2 h-4 w-4" />
                      {isAuthenticated ? t("nav.dashboard") : t("nav.login")}
                    </Link>
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

function AudioPanel() {
  const { t } = useI18n();
  const { playing, volume, toggle, setVolume } = useAudio();
  return (
    <div className="rounded-3xl border border-border bg-white p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-sm font-black text-ink">{t("menu.audioTitle")}</p>
        <span dir="ltr" className="text-[10px] font-bold text-ink/35">
          lawnatiq_background.wav
        </span>
      </div>
      <div className="flex items-center gap-3">
        <Button
          type="button"
          size="icon"
          onClick={toggle}
          className="h-11 w-11 shrink-0 rounded-full"
          aria-label={playing ? t("common.pause") : t("common.play")}
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </Button>
        <Slider
          value={[Math.round(volume * 100)]}
          onValueChange={([value]) => setVolume(value / 100)}
          max={100}
          step={1}
          className="flex-1"
          aria-label={t("common.volume")}
        />
        <Volume2 className="h-4 w-4 shrink-0 text-ink/40" />
      </div>
      <p className="mt-2 text-[11px] font-bold leading-relaxed text-ink/45">{t("menu.audioHint")}</p>
    </div>
  );
}