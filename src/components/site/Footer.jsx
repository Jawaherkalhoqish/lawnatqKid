import { Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { Wordmark } from "@/components/site/Wordmark";

export function Footer() {
  const { t } = useI18n();
  const chips = [
    { key: "footer.family" },
    { key: "footer.drawing", to: "/activities" },
    { key: "footer.parents", to: "/parents" },
    { key: "footer.nondiag" },
  ];

  return (
    <footer className="mt-16 border-t border-border bg-white/70">
      <div className="lq-section py-10">
        <div className="flex flex-col items-center gap-7 text-center md:flex-row md:items-start md:justify-between md:text-start">
          <div className="max-w-xs">
            <Wordmark />
            <p className="mt-3 text-sm leading-relaxed text-ink/60">{t("brand.tagline")}</p>
          </div>

          <div className="flex flex-wrap justify-center gap-2 md:max-w-sm">
            {chips.map((chip) =>
              chip.to ? (
                <Link
                  key={chip.key}
                  to={chip.to}
                  className="rounded-full border border-border bg-cream px-4 py-2 text-xs font-bold text-ink/65 transition hover:border-grape/30 hover:text-grape"
                >
                  {t(chip.key)}
                </Link>
              ) : (
                <span
                  key={chip.key}
                  className="rounded-full border border-border bg-cream px-4 py-2 text-xs font-bold text-ink/65"
                >
                  {t(chip.key)}
                </span>
              ),
            )}
          </div>
        </div>

        <p className="mt-8 rounded-3xl border border-border bg-cream px-5 py-4 text-center text-xs font-bold leading-relaxed text-ink/55">
          {t("footer.disclaimer")}
        </p>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-border pt-5 text-xs text-ink/45 sm:flex-row">
          <span>
            © {new Date().getFullYear()} لونُطق | LAWNATQ — {t("footer.rights")}
          </span>
          <div className="flex gap-4 font-bold">
            <Link to="/terms" className="hover:text-grape">
              {t("footer.terms")}
            </Link>
            <Link to="/privacy" className="hover:text-grape">
              {t("footer.privacy")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}