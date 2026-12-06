import { Link } from "@tanstack/react-router";
import { Mail, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { Wordmark } from "@/components/site/Wordmark";
import { NAV_LINKS } from "@/components/site/Navbar";

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="relative mt-16 overflow-hidden border-t border-white/60 bg-white/70">
      <div className="lq-aura opacity-40" aria-hidden="true" />
      <div className="lq-section relative grid gap-10 py-12 md:grid-cols-3">
        <div>
          <Wordmark />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink/60">{t("footer.tag")}</p>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-black text-ink">{t("footer.quick")}</h3>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            {NAV_LINKS.slice(1).map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-ink/65 hover:text-grape">
                  {t(link.key)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-black text-ink">{t("nav.contact")}</h3>
          <a
            href="mailto:lonotq@gmail.com"
            className="mb-2 flex items-center gap-2 text-sm font-bold text-ink/70 hover:text-grape"
          >
            <Mail className="h-4 w-4" />
            lonotq@gmail.com
          </a>
          <a
            href="https://x.com/lonotqkid?s=11&t=WaOpSAeWu5oeQi45kse21w"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 text-sm font-bold text-ink/70 hover:text-grape"
          >
            <Sparkles className="h-4 w-4" />X / @lonotqkid
          </a>
          <div className="mt-4 flex gap-4 text-xs font-bold text-ink/50">
            <Link to="/terms" className="hover:text-grape">
              {t("footer.terms")}
            </Link>
            <Link to="/privacy" className="hover:text-grape">
              {t("footer.privacy")}
            </Link>
          </div>
        </div>
      </div>
      <div className="lq-section relative border-t border-border py-5 text-center text-xs text-ink/45">
        © {new Date().getFullYear()} لونُطق | LAWNATQ — {t("footer.rights")}
      </div>
    </footer>
  );
}