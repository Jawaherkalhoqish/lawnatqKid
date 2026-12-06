import { Link } from "@tanstack/react-router";
import { Globe2, HeartHandshake, Palette, ShieldCheck } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { Wordmark } from "@/components/site/Wordmark";
import { NAV_LINKS } from "@/components/site/navLinks";

const TAGS = [
  { key: "footer.tag1", icon: Globe2 },
  { key: "footer.tag2", icon: Palette },
  { key: "footer.tag3", icon: HeartHandshake },
  { key: "footer.tag4", icon: ShieldCheck },
];

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="relative mt-16 overflow-hidden border-t border-white/60 bg-white/70">
      <div className="lq-aura opacity-40" aria-hidden="true" />
      <div className="lq-section relative py-12">
        <div className="grid gap-10 md:grid-cols-[1.1fr_1fr_1fr]">
          <div>
            <Wordmark />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink/60">{t("footer.tag")}</p>
          </div>

          <nav aria-label={t("footer.quick")}>
            <p className="text-xs font-black text-ink/45">{t("footer.quick")}</p>
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-1">
              {NAV_LINKS.map((link) => (
                <li key={`${link.to}${link.hash ? `#${link.hash}` : ""}`}>
                  <Link
                    to={link.to}
                    hash={link.hash}
                    className="text-sm font-bold text-ink/70 transition hover:text-grape"
                  >
                    {t(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="text-xs font-black text-ink/45">{t("footer.aboutTags")}</p>
            <ul className="mt-3 space-y-2.5">
              {TAGS.map(({ key, icon: Icon }) => (
                <li key={key} className="flex items-center gap-2 text-sm font-bold text-ink/65">
                  <Icon className="h-4 w-4 shrink-0 text-grape" aria-hidden="true" />
                  {t(key)}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-10 border-t border-border/70 pt-5 text-center text-xs font-bold leading-relaxed text-ink/55">
          {t("footer.disclaimer")}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs font-bold text-ink/45">
          <span>© {new Date().getFullYear()} لونُطق | LAWNATQ — {t("footer.rights")}</span>
          <span className="flex gap-4">
            <Link to="/terms" className="hover:text-grape">
              {t("footer.terms")}
            </Link>
            <Link to="/privacy" className="hover:text-grape">
              {t("footer.privacy")}
            </Link>
          </span>
        </div>
      </div>
    </footer>
  );
}