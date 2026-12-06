import { Languages } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LanguageToggle({ className }) {
  const { lang, setLang } = useI18n();
  return (
    <div className={cn("flex items-center gap-1 rounded-full border border-border bg-white p-1", className)}>
      <Languages className="mx-1 h-4 w-4 text-ink/40" aria-hidden="true" />
      {[
        { code: "ar", label: "ع" },
        { code: "en", label: "EN" },
      ].map((item) => (
        <button
          key={item.code}
          type="button"
          onClick={() => setLang(item.code)}
          aria-pressed={lang === item.code}
          className={cn(
            "min-w-9 rounded-full px-2.5 py-1.5 text-xs font-black transition",
            lang === item.code ? "bg-grape text-white shadow-sm" : "text-ink/55 hover:text-ink",
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}