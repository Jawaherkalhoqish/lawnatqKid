import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

export function LinaChoice({ options, selected, onPick }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          onClick={() => onPick(option.id)}
          className={cn(
            "overflow-hidden rounded-[24px] border-2 bg-white text-start transition",
            selected === option.id ? "border-grape shadow-lg" : "border-border hover:border-grape/50",
          )}
        >
          <span className="relative block aspect-[2/1] w-full bg-muted">
            <Image src={option.image} alt={option.label} fittingType="fit" className="h-full w-full object-contain" />
          </span>
          <span className="block px-4 py-3 text-base font-black text-ink">{option.label}</span>
        </button>
      ))}
    </div>
  );
}