import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Copy, Loader2, MessageCircleHeart, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { parentIdeas } from "@/lib/server-fns";
import { useRecords } from "@/hooks/useRecords";
import { useI18n } from "@/lib/i18n";
import { CONVERSATION_STARTERS } from "@/lib/kidData";
import { EmptyState } from "@/components/dashboard/Panels";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/parent/conversations")({
  component: ConversationsPage,
});

function ConversationsPage() {
  const { t, lang } = useI18n();
  const drawings = useRecords("Drawing", {}, { sort: "-created_date", limit: 4 });
  const [starters, setStarters] = useState(null);
  const [busy, setBusy] = useState(false);
  const list = starters ?? CONVERSATION_STARTERS[lang];

  async function refresh() {
    setBusy(true);
    try {
      const result = await parentIdeas({ data: { kind: "conversation", lang } });
      if (!result?.ok || result.items.length === 0) throw new Error("empty");
      setStarters(result.items.map((item) => item.text));
    } catch {
      toast.error(t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="lq-card bg-gradient-to-br from-[#F3E9FF] to-white p-5">
        <h2 className="flex items-center gap-2 text-base font-black text-ink">
          <MessageCircleHeart className="h-5 w-5 text-grape" />
          {t("parent.startConversation")}
        </h2>
        <p className="mt-1 text-xs font-bold text-ink/55">{t("parent.conversationIntro")}</p>

        <Button onClick={refresh} disabled={busy} className="mt-4 h-11 w-full rounded-full font-black">
          {busy ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <Sparkles className="me-2 h-4 w-4" />}
          {busy ? t("parent.aiThinking") : t("parent.aiConversation")}
        </Button>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {list.map((line) => (
            <button
              key={line}
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(line);
                toast.success(t("common.saved"));
              }}
              className="group flex items-start gap-2 rounded-2xl border border-border bg-white px-3 py-3 text-start text-sm font-bold leading-relaxed text-ink/75 transition hover:border-grape/40"
            >
              <span className="flex-1">{line}</span>
              <Copy className="mt-0.5 h-4 w-4 shrink-0 text-ink/25 group-hover:text-grape" />
            </button>
          ))}
        </div>
      </div>

      <div className="lq-card p-5">
        <h2 className="mb-3 text-base font-black text-ink">{t("parent.ideas")}</h2>
        {drawings.items.length === 0 ? (
          <EmptyState text={t("parent.empty")} />
        ) : (
          <ul className="space-y-2">
            {drawings.items.map((drawing) => (
              <li key={drawing.id} className="rounded-2xl bg-muted/60 px-3 py-3">
                <p className="text-sm font-black text-ink">{drawing.title || "—"}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink/65">
                  {lang === "ar"
                    ? `«حدثني عن هذه الرسمة، ما أجمل جزء فيها؟»`
                    : `“Tell me about this drawing — which part do you like best?”`}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}