import { Link } from "@tanstack/react-router";
import { LogIn } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/site/Wordmark";
import { SideMenu } from "@/components/site/SideMenu";
import { NAV_LINKS } from "@/components/site/navLinks";

const LINK_CLASS =
  "whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium text-ink/75 transition hover:bg-grape/10 hover:text-grape";

export function Navbar() {
  const { t } = useI18n();
  const { isAuthenticated } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-white/60 bg-white/90 backdrop-blur-xl">
      <div className="lq-section grid h-[76px] grid-cols-[auto_1fr] items-center gap-3 lg:grid-cols-[1fr_auto_1fr]">
        <Link to="/" className="shrink-0" aria-label="LAWNATQ">
          <Wordmark />
        </Link>

        <nav className="hidden items-center justify-center gap-1 lg:flex" aria-label={t("nav.menu")}>
          {NAV_LINKS.map((link) => (
            <Link
              key={`${link.to}${link.hash ? `#${link.hash}` : ""}`}
              to={link.to}
              hash={link.hash}
              activeOptions={link.hash ? { includeHash: true } : { exact: link.to === "/" }}
              activeProps={{ className: `${LINK_CLASS} bg-grape/10 text-grape` }}
              className={LINK_CLASS}
              onClick={() => {
                if (!link.hash && link.to === "/" && window.location.pathname === "/") {
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
            >
              {t(link.key)}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center justify-end gap-2">
          {isAuthenticated ? (
            <Button asChild className="h-11 rounded-full px-5 font-bold">
              <Link to="/portal">{t("nav.dashboard")}</Link>
            </Button>
          ) : (
            <>
              <Button
                asChild
                variant="outline"
                className="h-11 rounded-full border-grape/25 px-3 text-sm font-bold text-grape hover:bg-grape/10 hover:text-grape sm:px-4"
              >
                <Link to="/login" aria-label={t("nav.login")}>
                  <LogIn className="h-4 w-4 sm:hidden" aria-hidden="true" />
                  <span className="hidden sm:inline">{t("nav.login")}</span>
                </Link>
              </Button>
              <Button
                asChild
                className="h-11 rounded-full px-4 text-sm font-bold shadow-[0_14px_30px_-14px_rgba(138,79,255,0.9)] sm:px-5"
              >
                <Link to="/register">{t("nav.register")}</Link>
              </Button>
            </>
          )}
          <SideMenu />
        </div>
      </div>
    </header>
  );
}