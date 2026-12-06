import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { MusicPlayer } from "@/components/site/MusicPlayer";
import { LanguageToggle } from "@/components/site/LanguageToggle";
import { Wordmark } from "@/components/site/Wordmark";

export const NAV_LINKS = [
  { to: "/", key: "nav.home" },
  { to: "/vision", key: "nav.vision" },
  { to: "/about", key: "nav.about" },
  { to: "/activities", key: "nav.activities" },
  { to: "/stories", key: "nav.stories" },
  { to: "/parents", key: "nav.parents" },
  { to: "/pricing", key: "nav.pricing" },
  { to: "/contact", key: "nav.contact" },
];

export function Navbar() {
  const { t } = useI18n();
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/60 bg-white/80 backdrop-blur-xl">
      <div className="lq-section flex h-[74px] items-center justify-between gap-3">
        <Link to="/" className="shrink-0" aria-label="LAWNATQ">
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-1 xl:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              activeProps={{ className: "bg-primary/10 text-primary" }}
              className="rounded-full px-3 py-2 text-sm font-bold text-ink/75 transition hover:bg-primary/10 hover:text-primary"
            >
              {t(link.key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <MusicPlayer />
          <LanguageToggle className="hidden sm:flex" />
          {isAuthenticated ? (
            <Link to="/portal" className="hidden sm:block">
              <Button className="h-11 rounded-full px-5 font-bold">{t("nav.dashboard")}</Button>
            </Link>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link to="/login">
                <Button variant="ghost" className="h-11 rounded-full px-4 font-bold text-ink/80">
                  {t("nav.login")}
                </Button>
              </Link>
              <Link to="/register">
                <Button className="h-11 rounded-full px-5 font-bold shadow-[0_14px_30px_-14px_rgba(138,79,255,0.9)]">
                  {t("nav.register")}
                </Button>
              </Link>
            </div>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="h-11 w-11 rounded-full xl:hidden" aria-label={t("nav.menu")}>
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[86vw] max-w-sm border-none bg-white p-0">
              <div className="flex h-full flex-col">
                <div className="flex items-center justify-between border-b border-border px-5 py-4">
                  <SheetTitle className="text-start">
                    <Wordmark />
                  </SheetTitle>
                  <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label={t("common.close")}>
                    <X className="h-5 w-5" />
                  </Button>
                </div>
                <nav className="flex-1 overflow-y-auto px-3 py-4">
                  {NAV_LINKS.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setOpen(false)}
                      activeProps={{ className: "bg-primary/10 text-primary" }}
                      className="block rounded-2xl px-4 py-3 text-base font-bold text-ink/80 hover:bg-primary/5"
                    >
                      {t(link.key)}
                    </Link>
                  ))}
                </nav>
                <div className="space-y-2 border-t border-border p-4">
                  <LanguageToggle className="w-full justify-center" />
                  {isAuthenticated ? (
                    <Link to="/portal" onClick={() => setOpen(false)}>
                      <Button className="h-12 w-full rounded-full font-bold">{t("nav.dashboard")}</Button>
                    </Link>
                  ) : (
                    <>
                      <Link to="/login" onClick={() => setOpen(false)}>
                        <Button variant="outline" className="h-12 w-full rounded-full font-bold">
                          {t("nav.login")}
                        </Button>
                      </Link>
                      <Link to="/register" onClick={() => setOpen(false)}>
                        <Button className="h-12 w-full rounded-full font-bold">{t("nav.register")}</Button>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}