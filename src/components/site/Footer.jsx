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
    <footer className="relative mt-10 overflow-hidden border-t border-white/60 bg-white/70">
      <div className="lq-aura opacity-30" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-5xl px-5 py-8 sm:px-8">
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-[1.1fr_1fr_1fr]">
          <div>
            <Wordmark compact />
            <p className="mt-2 max-w-[15rem] text-xs leading-relaxed text-ink/60">{t("footer.tag")}</p>
          </div>

          <nav aria-label={t("footer.quick")}>
            <p className="text-[11px] font-black text-ink/45">{t("footer.quick")}</p>
            <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5">
              {NAV_LINKS.map((link) => (
                <li key={`${link.to}${link.hash ? `#${link.hash}` : ""}`}>
                  <Link
                    to={link.to}
                    hash={link.hash}
                    className="text-xs font-bold text-ink/70 transition hover:text-grape"
                  >
                    {t(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="text-[11px] font-black text-ink/45">{t("footer.aboutTags")}</p>
            <ul className="mt-2 space-y-1.5">
              {TAGS.map(({ key, icon: Icon }) => (
                <li key={key} className="flex items-center gap-1.5 text-xs font-bold text-ink/65">
                  <Icon className="h-3.5 w-3.5 shrink-0 text-grape" aria-hidden="true" />
                  {t(key)}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-5 border-t border-border/70 pt-3 text-center text-[10px] font-bold leading-relaxed text-ink/40">
          {t("footer.disclaimer")}
        </p>

        <div className="mt-2 flex flex-col items-center justify-between gap-2 text-[10px] font-bold text-ink/45 sm:flex-row">
          <span className="text-center sm:text-start">
            © {new Date().getFullYear()} لونُطق | LAWNATQ — {t("footer.rights")}
          </span>
          <span className="flex items-center gap-2">
            <Link to="/terms" className="transition hover:text-grape">
              {t("footer.terms")}
            </Link>
            <span className="h-2.5 w-px bg-border" aria-hidden="true" />
            <Link to="/privacy" className="transition hover:text-grape">
              {t("footer.privacy")}
            </Link>
          </span>
        </div>
      </div>
    </footer>
  );
}