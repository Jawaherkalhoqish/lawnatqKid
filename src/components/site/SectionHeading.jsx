import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function SectionHeading({ eyebrow, title, subtitle, align = "center", as: Tag = "h2" }) {
  return (
    <div className={cn("mb-9", align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl")}>
      {eyebrow && (
        <span className="mb-3 inline-flex items-center rounded-full bg-grape/10 px-4 py-1.5 text-xs font-black text-grape">
          {eyebrow}
        </span>
      )}
      <Tag className="text-balance text-3xl font-bold text-ink">{title}</Tag>
      {subtitle && <p className="mt-3 text-base leading-relaxed text-ink/60">{subtitle}</p>}
    </div>
  );
}

export function PillLink({ to, children, variant = "primary", className }) {
  const { isRTL } = useI18n();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;
  return (
    <Link
      to={to}
      className={cn(
        "group inline-flex h-13 min-h-[52px] items-center justify-center gap-2 rounded-full px-7 text-base font-black transition",
        variant === "primary" &&
          "bg-grape text-white shadow-[0_18px_34px_-16px_rgba(138,79,255,0.95)] hover:bg-[#7a3ef0]",
        variant === "outline" && "border-2 border-grape/25 bg-white text-grape hover:border-grape/50",
        variant === "warm" && "bg-coral text-white shadow-[0_18px_34px_-16px_rgba(255,107,139,0.95)]",
        className,
      )}
    >
      {children}
      <Arrow className="h-4 w-4 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
    </Link>
  );
}