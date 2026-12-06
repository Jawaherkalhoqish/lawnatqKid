import { Image } from "@/components/ui/image";
import { ASSETS } from "@/lib/assets";
import { useI18n } from "@/lib/i18n";

export function Wordmark({ compact = false }) {
  const { lang } = useI18n();
  const src = lang === "ar" ? ASSETS.logo3d : ASSETS.logo3dEn;

  return (
    <span className="flex items-center">
      <Image
        src={src}
        alt={lang === "ar" ? "لونُطق" : "LAWNATQ"}
        fittingType="fit"
        className={
          compact
            ? "h-9 w-auto max-w-full object-contain"
            : "h-11 w-auto max-w-full object-contain sm:h-12"
        }
      />
    </span>
  );
}