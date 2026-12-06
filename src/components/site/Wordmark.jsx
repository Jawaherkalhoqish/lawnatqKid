import { Image } from "@/components/ui/image";
import { ASSETS } from "@/lib/assets";
import { useI18n } from "@/lib/i18n";

export function Wordmark({ compact = false, withCharacter = false }) {
  const { lang } = useI18n();
  return (
    <span className="flex items-center gap-2.5">
      {withCharacter && (
        <Image
          src={ASSETS.welcome}
          alt=""
          fittingType="fit"
          className="h-11 w-11 shrink-0"
        />
      )}
      <span className="leading-none">
        <span className="block font-display text-xl font-black text-grape">لونُطق</span>
        <span className="mt-1 block h-[3px] w-full rounded-full bg-gradient-to-l from-coral via-sun to-mint" aria-hidden="true" />
        {!compact && (
          <span className="mt-1 block text-[10px] font-bold tracking-[0.32em] text-ink/45">LAWNATQ</span>
        )}
      </span>
      <span className="sr-only">{lang === "ar" ? "لونُطق" : "LAWNATQ"}</span>
    </span>
  );
}