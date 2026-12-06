import { Image } from "@/components/ui/image";
import { ASSETS } from "@/lib/assets";
import { cn } from "@/lib/utils";

export function Wordmark({ compact = false, className }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <Image
        src={ASSETS.welcome}
        alt=""
        fittingType="fit"
        className="h-10 w-10 shrink-0 drop-shadow-[0_8px_16px_rgba(148,116,157,0.25)]"
      />
      <span className="leading-none">
        <span className="block font-display text-xl font-black tracking-tight text-grape">لونُطق</span>
        <span className="mt-1.5 flex items-center gap-1" aria-hidden="true">
          <span className="h-1 w-4 rounded-full bg-coral" />
          <span className="h-1 w-3 rounded-full bg-sun" />
          <span className="h-1 w-3 rounded-full bg-mint" />
          <span className="h-1 w-2.5 rounded-full bg-sky" />
        </span>
        {!compact && (
          <span className="mt-1.5 block text-[10px] font-bold tracking-[0.28em] text-ink/40">LAWNATQ</span>
        )}
      </span>
    </span>
  );
}