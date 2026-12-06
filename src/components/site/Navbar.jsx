import { Link } from "@tanstack/react-router";
import { LogIn } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/site/Wordmark";
import { SideMenu } from "@/components/site/SideMenu";
import { NAV_LINKS } from "@/components/site/navLinks";

export function Navbar() {
  const { t } = useI18n();
  const { isAuthenticated } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-white/60 bg-white/85 backdrop-blur-xl">
      <div className="lq-section flex h-[76px] items-center justify-between gap-3">
        <Link to="/" className="shrink-0" aria-label="LAWNATQ">
          <Wordmark withCharacter />
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              activeOptions={{ exact: link.to === "/" }}
              activeProps={{ className: "bg-primary/10 text-primary" }}
              className="rounded-full px-3 py-2 text-sm font-bold text-ink/75 transition hover:bg-primary/10 hover:text-primary"
            >
              {t(link.key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            asChild
            className="h-11 rounded-full px-5 font-bold shadow-[0_14px_30px_-14px_rgba(138,79,255,0.9)]"
          >
            <Link to={isAuthenticated ? "/portal" : "/login"}>
              <LogIn className="me-2 h-4 w-4" />
              {isAuthenticated ? t("nav.dashboard") : t("nav.login")}
            </Link>
          </Button>
          <SideMenu />
        </div>
      </div>
    </header>
  );
}