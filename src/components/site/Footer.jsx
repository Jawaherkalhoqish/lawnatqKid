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
    <footer className="relative mt-12 overflow-hidden border-t border-white/60 bg-white/70">
      <div className="lq-aura opacity-40" aria-hidden="true" />
      <div className="lq-section relative py-10">
        <div className="grid gap-8 md:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <Wordmark compact />
            <p className="mt-3 max-w-[16rem] text-sm leading-relaxed text-ink/60">{t("footer.tag")}</p>
          </div>

          <nav aria-label={t("footer.quick")}>
            <p className="text-xs font-black text-ink/45">{t("footer.quick")}</p>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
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
            <ul className="mt-3 space-y-2">
              {TAGS.map(({ key, icon: Icon }) => (
                <li key={key} className="flex items-center gap-2 text-sm font-bold text-ink/65">
                  <Icon className="h-4 w-4 shrink-0 text-grape" aria-hidden="true" />
                  {t(key)}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center gap-3 border-t border-border/70 pt-5 text-xs font-bold text-ink/50 sm:flex-row sm:justify-between">
          <span className="order-2 text-center sm:order-1 sm:text-start">
            © {new Date().getFullYear()} لونُطق | LAWNATQ — {t("footer.rights")}
          </span>
          <span className="order-1 flex items-center gap-3 sm:order-2">
            <Link to="/terms" className="transition hover:text-grape">
              {t("footer.terms")}
            </Link>
            <span className="h-3 w-px bg-border" aria-hidden="true" />
            <Link to="/privacy" className="transition hover:text-grape">
              {t("footer.privacy")}
            </Link>
          </span>
        </div>

        <p className="mx-auto mt-4 max-w-3xl text-center text-[11px] font-bold leading-relaxed text-ink/45">
          {t("footer.disclaimer")}
        </p>
      </div>
    </footer>
  );
}