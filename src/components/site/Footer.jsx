import { Link } from "@tanstack/react-router";
import { Globe2, HeartHandshake, Mail, Palette, ShieldCheck } from "lucide-react";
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
        <div className="grid gap-8 md:grid-cols-[1.1fr_1fr] md:items-start">
          <div>
            <Wordmark />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink/60">{t("footer.tag")}</p>
            <ul className="mt-5 grid grid-cols-2 gap-2.5">
              {TAGS.map(({ key, icon: Icon }) => (
                <li key={key} className="flex items-center gap-2 text-sm font-bold text-ink/65">
                  <Icon className="h-4 w-4 shrink-0 text-grape" aria-hidden="true" />
                  {t(key)}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-5 md:justify-self-end">
            <div>
              <p className="text-xs font-black text-ink/45">{t("footer.contact")}</p>
              <a
                href="mailto:lonotq@gmail.com"
                className="mt-2 inline-flex items-center gap-2 text-sm font-black text-ink/75 transition hover:text-grape"
              >
                <Mail className="h-4 w-4" />
                <span dir="ltr">lonotq@gmail.com</span>
              </a>
            </div>
            <div>
              <p className="text-xs font-black text-ink/45">{t("footer.follow")}</p>
              <a
                href="https://x.com/lonotqkid?s=11&t=WaOpSAeWu5oeQi45kse21w"
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-2 text-sm font-black text-ink/75 transition hover:text-grape"
              >
                <span className="grid h-6 w-6 place-items-center rounded-full bg-ink text-[11px] font-black text-white">
                  𝕏
                </span>
                <span dir="ltr">@lonotqkid</span>
              </a>
            </div>
          </div>
        </div>

        <p className="mt-9 border-t border-border/70 pt-5 text-center text-xs font-bold leading-relaxed text-ink/55">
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