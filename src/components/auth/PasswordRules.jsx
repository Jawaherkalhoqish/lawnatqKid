import { Check, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { PASSWORD_RULES } from "@/lib/password";
import { cn } from "@/lib/utils";

export function PasswordRules({ value }) {
  const { lang } = useI18n();
  return (
    <ul className="mt-2 grid gap-1.5 sm:grid-cols-2" aria-live="polite">
      {PASSWORD_RULES.map((rule) => {
        const passed = rule.test(value || "");
        return (
          <li
            key={rule.key}
            className={`flex items-center gap-1.5 text-xs font-bold ${passed ? "text-mint" : "text-ink/45"}`}
          >
            <span
              className={`grid h-4 w-4 place-items-center rounded-full text-[10px] ${
                passed ? "bg-mint text-white" : "bg-ink/10 text-ink/40"
              }`}
            >
              ✓
            </span>
            {lang(rule)}
          </li>
        );
      })}
    </ul>
  );
}

function lang(rule) {
  return typeof document !== "undefined" && document.documentElement.lang === "en" ? rule.en : rule.ar;
}