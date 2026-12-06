import { Image } from "@/components/ui/image";
import { ASSETS } from "@/lib/assets";
import { useI18n } from "@/lib/i18n";
import { Wordmark } from "@/components/site/Wordmark";

export function AuthShell({ title, subtitle, children, footer, wide = false }) {
  const { t } = useI18n();
  return (
    <div className="relative min-h-screen overflow-hidden bg-cream px-4 py-8">
      <div className="lq-aura" aria-hidden="true" />
      <div className={`relative mx-auto w-full ${wide ? "max-w-2xl" : "max-w-md"}`}>
        <div className="mb-6 flex justify-center">
          <Wordmark />
        </div>
        <div className="mb-5 flex items-center justify-center gap-3">
          <Image src={ASSETS.welcome} alt="لونُطق" fittingType="fit" className="h-16 w-16 shrink-0" />
          <div className="text-center">
            <h1 className="text-2xl font-black text-ink">{title}</h1>
            {subtitle && <p className="mt-1 text-sm font-bold text-ink/55">{subtitle}</p>}
          </div>
        </div>
        <div className="lq-card bg-white/95 p-6 sm:p-8">{children}</div>
        {footer && <div className="mt-5 text-center text-sm font-bold text-ink/60">{footer}</div>}
        <p className="mx-auto mt-6 max-w-sm text-center text-[11px] leading-relaxed text-ink/40">{t("hero.disclaimer")}</p>
      </div>
    </div>
  );
}