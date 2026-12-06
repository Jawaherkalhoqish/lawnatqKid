import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Mail, MailOpen, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { listMessages, updateMessage } from "@/lib/platform-fns";
import { useI18n, formatDate } from "@/lib/i18n";
import { AdminToolbar, LoadingRow } from "@/components/admin/AdminTable";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_authed/admin/messages")({
  ssr: false,
  component: AdminMessages,
});

function AdminMessages() {
  const { lang } = useI18n();
  const fetchRows = useServerFn(listMessages);
  const save = useServerFn(updateMessage);
  const [rows, setRows] = useState(null);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(null);
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const L = (ar, en) => (lang === "ar" ? ar : en);

  const load = useCallback(async () => {
    setRows(null);
    try {
      setRows(await fetchRows());
    } catch {
      setRows([]);
    }
  }, [fetchRows]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = (rows || []).filter((row) => {
    const q = search.trim().toLowerCase();
    return !q || `${row.name} ${row.email} ${row.subject || ""} ${row.message}`.toLowerCase().includes(q);
  });

  async function apply(status) {
    if (!open) return;
    setBusy(true);
    try {
      const result = await save({ data: { id: open.id, status, reply } });
      if (!result?.ok) {
        toast.error(L("تعذّر تحديث الرسالة", "Could not update the message"));
        return;
      }
      if (reply.trim()) {
        toast[result.email?.ok ? "success" : "error"](
          result.email?.ok
            ? L("تم إرسال الرد بالبريد الإلكتروني", "Reply emailed")
            : L(`تم حفظ الرد، لكن البريد لم يُرسل (${result.email?.error || "غير مهيأ"})`, `Reply saved, but email was not sent (${result.email?.error || "not configured"})`),
        );
      } else {
        toast.success(L("تم تحديث حالة الرسالة", "Message status updated"));
      }
      setOpen(null);
      setReply("");
      await load();
    } catch (err) {
      toast.error(err?.message || L("تعذّر تحديث الرسالة", "Could not update the message"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <AdminToolbar
        search={search}
        onSearch={setSearch}
        placeholder={L("ابحث في الرسائل", "Search messages")}
        onRefresh={load}
        busy={rows === null}
      />

      {rows === null ? (
        <LoadingRow text={L("جارٍ تحميل الرسائل", "Loading messages")} />
      ) : filtered.length === 0 ? (
        <div className="lq-card p-8 text-center">
          <p className="text-sm font-bold text-ink/55">{L("لا توجد رسائل.", "No messages.")}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((row) => (
            <button
              key={row.id}
              type="button"
              onClick={() => {
                setOpen(row);
                setReply("");
              }}
              className="lq-card flex w-full flex-wrap items-start justify-between gap-3 p-4 text-start transition hover:-translate-y-0.5"
            >
              <div className="min-w-0">
                <p className="text-sm font-black text-ink">
                  {row.subject || L("رسالة بدون عنوان", "Message without subject")}
                </p>
                <p className="text-[11px] font-bold text-ink/55">
                  {row.name} · <span dir="ltr">{row.email}</span>
                </p>
                <p className="mt-1 line-clamp-1 max-w-xl text-[11px] font-bold text-ink/45">{row.message}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-ink/40">{formatDate(row.created_date, lang)}</span>
                <StatusBadge status={row.status === "new" ? "pending" : row.status === "replied" ? "approved" : row.status === "archived" ? "suspended" : "needs_information"} />
              </div>
            </button>
          ))}
        </div>
      )}

      {open && (
        <Dialog open onOpenChange={(value) => !value && !busy && setOpen(null)}>
          <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>{open.subject || L("رسالة", "Message")}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="rounded-2xl bg-muted/60 p-3">
                <p className="text-sm font-black text-ink">{open.name}</p>
                <p dir="ltr" className="text-[11px] font-bold text-ink/55">
                  {open.email}
                  {open.phone ? ` · ${open.phone}` : ""}
                </p>
                <p className="mt-1 text-[10px] font-bold text-ink/40">{formatDate(open.created_date, lang)}</p>
              </div>
              <p className="whitespace-pre-line rounded-2xl bg-white p-3 text-sm leading-relaxed text-ink/80">
                {open.message}
              </p>
              {open.reply && (
                <div className="rounded-2xl bg-mint/10 p-3">
                  <p className="mb-1 text-[10px] font-black text-ink/45">{L("الرد السابق", "Previous reply")}</p>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-ink/75">{open.reply}</p>
                </div>
              )}
              <Textarea
                value={reply}
                onChange={(event) => setReply(event.target.value)}
                rows={4}
                placeholder={L("اكتب ردًا ليُرسل بالبريد الإلكتروني…", "Write a reply to email…")}
                className="rounded-2xl"
              />
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => apply("replied")} disabled={busy || !reply.trim()} className="h-11 flex-1 rounded-full font-black">
                  {busy ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <Send className="me-2 h-4 w-4" />}
                  {L("إرسال الرد", "Send reply")}
                </Button>
                <Button variant="outline" onClick={() => apply("read")} disabled={busy} className="h-11 rounded-full font-black">
                  <MailOpen className="me-2 h-4 w-4" />
                  {L("مقروءة", "Mark read")}
                </Button>
                <Button variant="outline" onClick={() => apply("archived")} disabled={busy} className="h-11 rounded-full font-black">
                  <Mail className="me-2 h-4 w-4" />
                  {L("أرشفة", "Archive")}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}