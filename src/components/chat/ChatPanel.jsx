import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, MessagesSquare, Send } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { listChatMessages, listChatThreads, markChatRead, sendChatMessage } from "@/lib/chat-fns";
import { useAuth } from "@/lib/AuthContext";
import { useI18n, formatDateTime } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function ChatPanel() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const fetchThreads = useServerFn(listChatThreads);
  const fetchMessages = useServerFn(listChatMessages);
  const sendMessage = useServerFn(sendChatMessage);
  const readThread = useServerFn(markChatRead);

  const [threads, setThreads] = useState([]);
  const [active, setActive] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const loadThreads = useCallback(async () => {
    try {
      const rows = await fetchThreads();
      setThreads(rows);
      return rows;
    } catch {
      return [];
    }
  }, [fetchThreads]);

  useEffect(() => {
    let alive = true;
    loadThreads().then((rows) => {
      if (!alive) return;
      setLoading(false);
      if (rows.length > 0) setActive((prev) => prev || rows[0]);
    });
    return () => {
      alive = false;
    };
  }, [loadThreads]);

  useEffect(() => {
    if (!active) {
      setMessages([]);
      return undefined;
    }
    let alive = true;
    fetchMessages({ data: { specialist_id: active.specialist_id, parent_id: active.parent_id } })
      .then((rows) => alive && setMessages(rows))
      .catch(() => alive && setMessages([]));
    readThread({ data: { specialist_id: active.specialist_id, parent_id: active.parent_id } })
      .then(() => loadThreads())
      .catch(() => null);
    return () => {
      alive = false;
    };
  }, [active, fetchMessages, readThread, loadThreads]);

  useEffect(() => {
    const unsubscribe = base44.entities.Message.subscribe(() => {
      loadThreads();
      if (active) {
        fetchMessages({ data: { specialist_id: active.specialist_id, parent_id: active.parent_id } })
          .then(setMessages)
          .catch(() => null);
      }
    });
    return unsubscribe;
  }, [active, loadThreads, fetchMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  async function submit(event) {
    event.preventDefault();
    const body = draft.trim();
    if (!body || !active || sending) return;
    setSending(true);
    try {
      const result = await sendMessage({
        data: { specialist_id: active.specialist_id, parent_id: active.parent_id, body },
      });
      if (!result?.ok) {
        toast.error(t("common.error"));
        return;
      }
      setDraft("");
      setMessages((prev) => [...prev, result.message]);
      loadThreads();
    } catch (error) {
      toast.error(error?.message || t("common.error"));
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return (
      <div className="grid place-items-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-grape" />
      </div>
    );
  }

  if (threads.length === 0) {
    return (
      <div className="lq-card grid place-items-center gap-2 p-10 text-center">
        <MessagesSquare className="h-8 w-8 text-grape/40" />
        <p className="text-sm font-bold text-ink/50">{t("chat.empty")}</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[290px_1fr]">
      <div className="lq-card max-h-[70vh] space-y-1 overflow-y-auto p-2">
        {threads.map((thread) => (
          <button
            key={thread.key}
            type="button"
            onClick={() => setActive(thread)}
            className={`w-full rounded-2xl px-3 py-2.5 text-start transition ${
              active?.key === thread.key ? "bg-grape/10" : "hover:bg-muted"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-black text-ink">{thread.title}</span>
              {thread.unread > 0 && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1 text-[10px] font-black text-white">
                  {thread.unread}
                </span>
              )}
            </div>
            {thread.subtitle && <p className="truncate text-[11px] font-bold text-ink/45">{thread.subtitle}</p>}
            {thread.last && <p className="truncate text-[11px] text-ink/55">{thread.last}</p>}
          </button>
        ))}
      </div>

      <div className="lq-card flex max-h-[70vh] flex-col p-0">
        {active ? (
          <>
            <div className="border-b border-border px-4 py-3">
              <p className="text-sm font-black text-ink">{active.title}</p>
              {active.subtitle && <p className="text-[11px] font-bold text-ink/45">{active.subtitle}</p>}
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto p-4">
              {messages.length === 0 ? (
                <p className="py-8 text-center text-xs font-bold text-ink/40">{t("chat.noMessages")}</p>
              ) : (
                messages.map((message) => {
                  const mine = message.sender_id === user?.id;
                  return (
                    <div key={message.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                          mine ? "bg-grape text-white" : "bg-muted text-ink/80"
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{message.body}</p>
                        <p className={`mt-1 text-[10px] ${mine ? "text-white/70" : "text-ink/40"}`}>
                          {formatDateTime(message.created_date, lang)}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            <form onSubmit={submit} className="flex items-end gap-2 border-t border-border p-3">
              <Textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder={t("chat.placeholder")}
                rows={2}
                maxLength={2000}
                className="rounded-2xl"
              />
              <Button
                type="submit"
                disabled={sending || !draft.trim()}
                className="h-11 shrink-0 rounded-full px-4 font-black"
              >
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </form>
          </>
        ) : (
          <p className="grid flex-1 place-items-center p-8 text-center text-xs font-bold text-ink/45">{t("chat.select")}</p>
        )}
      </div>
    </div>
  );
}