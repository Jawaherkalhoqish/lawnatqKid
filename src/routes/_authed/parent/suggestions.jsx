import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Lightbulb, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { parentIdeas } from "@/lib/server-fns";
import { useI18n } from "@/lib/i18n";
import { ACTIVITY_SUGGESTIONS } from "@/lib/kidData";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/parent/suggestions")({
  component: SuggestionsPage,
});

function SuggestionsPage() {
  const { t, lang } = useI18n();
  const [ideas, setIdeas] = useState(null);
  const [busy, setBusy] = useState(false);
  const list = ideas ?? ACTIVITY_SUGGESTIONS[lang];

  async function refresh() {
    setBusy(true);
    try {
      const result = await parentIdeas({ data: { kind: "activity", lang } });
      if (!result?.ok || result.items.length === 0) throw new Error("empty");
      setIdeas(result.items);
    } catch {
      toast.error(t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="lq-card flex items-start gap-3 bg-gradient-to-br from-[#FFF8E5] to-white p-4">
        <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-[#b07d00]" />
        <p className="text-xs font-bold leading-relaxed text-ink/65">
          {lang === "ar"
            ? "اقتراحات إبداعية بسيطة يمكن تنفيذها في المنزل، مبنية على الأنشطة المتاحة داخل لونُطق."
            : "Simple creative ideas to try at home, based on the activities available inside LAWNATQ."}
        </p>
      </div>

      <Button onClick={refresh} disabled={busy} className="h-12 w-full rounded-full font-black">
        {busy ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <Sparkles className="me-2 h-4 w-4" />}
        {busy ? t("parent.aiThinking") : t("parent.aiIdeas")}
      </Button>

      <div className="grid gap-4 sm:grid-cols-2">
        {list.map((idea, index) => (
          <div key={`${idea.title}-${index}`} className="lq-card lq-card-hover p-5">
            <span className="mb-3 grid h-10 w-10 place-items-center rounded-2xl bg-grape/10 text-sm font-black text-grape">
              {index + 1}
            </span>
            <h3 className="text-base font-black text-ink">{idea.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-ink/60">{idea.text}</p>
          </div>
        ))}
      </div>
      <p className="text-center text-[11px] font-bold text-ink/40">{t("parent.notesDisclaimer")}</p>
    </div>
  );
}