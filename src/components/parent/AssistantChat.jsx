import { useState } from "react";
import { Loader2, Send, Sparkles } from "lucide-react";
import { parentAssistant } from "@/lib/server-fns";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AssistantChat() {
  const { t, lang } = useI18n();
  const [messages, setMessages] = useState([{ role: "assistant", content: t("parent.assistantWelcome") }]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(event) {
    event.preventDefault();
    const value = text.trim();
    if (!value || busy) return;
    const history = [...messages, { role: "user", content: value }];
    setMessages(history);
    setText("");
    setBusy(true);
    try {
      const result = await parentAssistant({ data: { messages: history.slice(-10), lang } });
      if (!result?.ok) throw new Error("failed");
      setMessages((prev) => [...prev, { role: "assistant", content: result.reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: t("common.error") }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="lq-card flex items-start gap-3 bg-gradient-to-br from-[#F3E9FF] to-white p-4">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white text-grape shadow-sm">
          <Sparkles className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-black text-ink">{t("parent.assistant")}</p>
          <p className="mt-1 text-xs font-bold leading-relaxed text-ink/60">{t("parent.assistantIntro")}</p>
        </div>
      </div>

      <div className="space-y-3">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <p
              className={`max-w-[85%] whitespace-pre-line rounded-3xl px-4 py-3 text-sm font-bold leading-relaxed ${
                message.role === "user" ? "bg-grape text-white" : "border border-border bg-white text-ink/75"
              }`}
            >
              {message.content}
            </p>
          </div>
        ))}
        {busy && (
          <p className="flex items-center gap-2 text-xs font-bold text-ink/45">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            {t("parent.aiThinking")}
          </p>
        )}
      </div>

      <form onSubmit={send} className="flex items-center gap-2">
        <Input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={t("parent.assistantPlaceholder")}
          className="lq-input"
          maxLength={600}
        />
        <Button type="submit" disabled={busy || !text.trim()} className="h-12 w-12 shrink-0 rounded-full p-0">
          <Send className="h-4 w-4 rtl:rotate-180" />
        </Button>
      </form>

      <p className="text-center text-[11px] font-bold leading-relaxed text-ink/40">{t("parent.assistantNote")}</p>
    </div>
  );
}