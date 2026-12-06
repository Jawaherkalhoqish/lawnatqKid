import { createFileRoute } from "@tanstack/react-router";
import { Copy, MessageCircleHeart } from "lucide-react";
import { toast } from "sonner";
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

  return (
    <div className="space-y-5">
      <div className="lq-card bg-gradient-to-br from-[#F3E9FF] to-white p-5">
        <h2 className="flex items-center gap-2 text-base font-black text-ink">
          <MessageCircleHeart className="h-5 w-5 text-grape" />
          {t("parent.startConversation")}
        </h2>
        <p className="mt-1 text-xs font-bold text-ink/55">{t("parent.conversationIntro")}</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {CONVERSATION_STARTERS[lang].map((line) => (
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
        <Button variant="outline" className="mt-4 h-11 w-full rounded-full font-black" onClick={() => window.print()}>
          {t("common.save")}
        </Button>
      </div>
    </div>
  );
}