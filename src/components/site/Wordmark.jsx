import { useI18n } from "@/lib/i18n";

export function Wordmark({ compact = false }) {
  const { lang } = useI18n();
  return (
    <span className="flex items-center gap-2">
      <span className="relative grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-grape via-coral to-sun text-lg font-black text-white shadow-[0_10px_24px_-10px_rgba(138,79,255,0.9)]">
        ل
      </span>
      <span className="leading-none">
        <span className="block bg-gradient-to-l from-grape via-coral to-sun bg-clip-text font-display text-xl font-black text-transparent">
          لونُطق
        </span>
        {!compact && (
          <span className="mt-0.5 block text-[10px] font-bold tracking-[0.32em] text-ink/45">LAWNATQ</span>
        )}
      </span>
      <span className="sr-only">{lang === "ar" ? "لونُطق" : "LAWNATQ"}</span>
    </span>
  );
}