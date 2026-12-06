import { Image } from "@/components/ui/image";

export function LinaScene({ image, text, alt }) {
  return (
    <div className="lq-card overflow-hidden p-0">
      <div className="relative aspect-[4/3] w-full bg-muted">
        <Image src={image} alt={alt || ""} fittingType="fill" className="h-full w-full object-cover" />
      </div>
      <p className="px-5 py-5 text-lg leading-loose text-ink/85">{text}</p>
    </div>
  );
}