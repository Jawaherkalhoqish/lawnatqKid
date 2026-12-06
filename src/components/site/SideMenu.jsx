import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, ShieldCheck, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/AuthContext";
import { isPrimaryAdmin } from "@/lib/adminAccess";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Wordmark } from "@/components/site/Wordmark";
import { LanguageToggle } from "@/components/site/LanguageToggle";
import { AudioControls } from "@/components/site/AudioControls";
import { MENU_LINKS } from "@/components/site/navLinks";

export function SideMenu() {
  const { t, lang } = useI18n();
  const { isAuthenticated, user } = useAuth();
  const isAdmin = isPrimaryAdmin(user);
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="h-11 w-11 rounded-full"
          aria-label={t("nav.menu")}
        >
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[88vw] max-w-sm border-none bg-cream p-0">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-border bg-white px-5 py-4">
            <SheetTitle className="text-start">
              <Wordmark />
            </SheetTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setOpen(false)}
              aria-label={t("common.close")}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-4">
            <p className="px-3 pb-2 text-[11px] font-black tracking-wide text-ink/40">
              {t("menu.pages")}
            </p>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setOpen(false)}
                className="mb-1 flex items-center gap-2 rounded-2xl bg-grape/10 px-4 py-3 text-base font-black text-grape transition hover:bg-grape/15"
              >
                <ShieldCheck className="h-4 w-4" />
                {lang === "ar" ? "لوحة الإدارة" : "Admin dashboard"}
              </Link>
            )}
            {MENU_LINKS.map((link) => (
              <Link
                key={`${link.to}${link.hash ? `#${link.hash}` : ""}`}
                to={link.to}
                hash={link.hash}
                onClick={() => setOpen(false)}
                activeProps={{ className: "bg-primary/10 text-primary" }}
                activeOptions={link.hash ? { includeHash: true } : { exact: link.to === "/" }}
                className="mb-1 block rounded-2xl px-4 py-3 text-base font-bold text-ink/80 transition hover:bg-white"
              >
                {t(link.key)}
              </Link>
            ))}
          </nav>

          <div className="space-y-3 border-t border-border bg-white/60 p-4">
            {isAuthenticated ? (
              <Button asChild className="h-11 w-full rounded-full font-bold">
                <Link to="/portal" onClick={() => setOpen(false)}>
                  {t("nav.dashboard")}
                </Link>
              </Button>
            ) : (
              <div className="grid gap-2">
                <Button
                  asChild
                  variant="outline"
                  className="h-11 w-full rounded-full border-grape/25 font-black text-grape"
                >
                  <Link to="/login" onClick={() => setOpen(false)}>
                    {t("nav.login")}
                  </Link>
                </Button>
                <Button asChild className="h-11 w-full rounded-full font-black">
                  <Link to="/register" onClick={() => setOpen(false)}>
                    {t("nav.register")}
                  </Link>
                </Button>
              </div>
            )}
            <AudioControls />
            <div className="flex items-center justify-between gap-3 rounded-3xl border border-border bg-white p-3">
              <span className="text-sm font-black text-ink">{t("common.language")}</span>
              <LanguageToggle />
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}