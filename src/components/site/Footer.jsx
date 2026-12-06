import { Link } from "@tanstack/react-router";
import { Globe2, HeartHandshake, Palette, ShieldCheck } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { Wordmark } from "@/components/site/Wordmark";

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
        <div className="grid gap-8 md:grid-cols-[1.1fr_1fr] md:items-center">
          <div>
            <Wordmark withCharacter />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink/60">{t("footer.tag")}</p>
          </div>
          <ul className="grid grid-cols-2 gap-3">
            {TAGS.map(({ key, icon: Icon }) => (
              <li
                key={key}
                className="flex items-center gap-2 rounded-2xl border border-border bg-white px-3 py-2.5 text-sm font-bold text-ink/70"
              >
                <Icon className="h-4 w-4 shrink-0 text-grape" aria-hidden="true" />
                {t(key)}
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-8 rounded-3xl border border-sun/25 bg-sun/10 px-4 py-4 text-center text-xs font-bold leading-relaxed text-ink/70">
          {t("footer.disclaimer")}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs font-bold text-ink/45">
          <span>
            © {new Date().getFullYear()} لونُطق | LAWNATQ — {t("footer.rights")}
          </span>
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