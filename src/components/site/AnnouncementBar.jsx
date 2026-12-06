import { useI18n } from "@/lib/i18n";
import { useSiteSetting } from "@/hooks/useSiteSetting";

// Slim bar driven by the admin's site settings.
export function AnnouncementBar() {
  const { lang } = useI18n();
  const settings = useSiteSetting();

  const text = settings?.announcement_active
    ? (lang === "ar" ? settings.announcement_ar : settings.announcement_en) || ""
    : "";

  if (!text) return null;
  return (
    <div className="bg-grape px-4 py-2 text-center text-xs font-black text-white sm:text-sm">{text}</div>
  );
}