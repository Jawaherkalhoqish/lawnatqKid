import { Image } from "@/components/ui/image";
import { ASSETS } from "@/lib/assets";

export function Wordmark({ compact = false }) {
  return (
    <span className="flex items-center">
      <Image
        src={ASSETS.logo3d}
        alt="لونُطق | LAWNATQ"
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