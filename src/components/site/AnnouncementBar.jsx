import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useI18n } from "@/lib/i18n";

// Slim bar driven by the admin's site settings.
export function AnnouncementBar() {
  const { lang } = useI18n();
  const [text, setText] = useState("");

  useEffect(() => {
    let alive = true;
    base44.entities.SiteSetting.filter({}, { sort: "-created_date", limit: 1 })
      .then((page) => {
        const row = (Array.isArray(page) ? page : page?.items ?? [])[0];
        if (!alive || !row?.announcement_active) return;
        setText((lang === "ar" ? row.announcement_ar : row.announcement_en) || "");
      })
      .catch(() => null);
    return () => {
      alive = false;
    };
  }, [lang]);

  if (!text) return null;
  return (
    <div className="bg-grape px-4 py-2 text-center text-xs font-black text-white sm:text-sm">{text}</div>
  );
}