import { useState } from "react";
import { Volume2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

export function speak(text, lang) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang === "ar" ? "ar-SA" : "en-US";
  utterance.rate = 0.95;
  window.speechSynthesis.speak(utterance);
}

export function StoryReader({ title, pages, onFinish, finishLabel }) {
  const { t, lang } = useI18n();
  const [page, setPage] = useState(0);
  const list = pages || [];
  const current = list[page] || {};

  return (
    <div className="space-y-4">
      {title && <h2 className="text-center text-xl font-black text-ink">{title}</h2>}
      <div className="relative overflow-hidden rounded-[28px] border border-border bg-gradient-to-br from-[#F6EEFF] via-white to-[#EAF6FF] p-6 text-center shadow-inner">
        <div className="mb-3 text-5xl">{current.emoji || "✨"}</div>
        <p className="mx-auto min-h-32 max-w-lg text-lg leading-loose text-ink/85">{current.text}</p>
        <Button
          variant="ghost"
          className="mx-auto mt-3 h-10 rounded-full text-xs font-black text-grape"
          onClick={() => speak(current.text || "", lang)}
        >
          <Volume2 className="me-1.5 h-4 w-4" />
          {t("kid.readAgain")}
        </Button>
      </div>
      <div className="flex items-center justify-between gap-2">
        <Button variant="outline" className="h-11 rounded-full font-black" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
          {t("kid.back")}
        </Button>
        <span className="text-xs font-black text-ink/45">
          {page + 1} / {list.length}
        </span>
        {page < list.length - 1 ? (
          <Button className="h-11 rounded-full font-black" onClick={() => setPage((p) => p + 1)}>
            {t("kid.next")}
          </Button>
        ) : (
          <Button className="h-11 rounded-full font-black" onClick={onFinish}>
            {finishLabel || t("kid.finish")}
          </Button>
        )}
      </div>
    </div>
  );
}