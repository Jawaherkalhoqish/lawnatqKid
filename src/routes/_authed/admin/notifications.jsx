import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { broadcastNotification } from "@/lib/platform-fns";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import AdminAlertsPanel from "@/components/admin/AdminAlertsPanel";
import NotificationList from "@/components/notifications/NotificationList";

export const Route = createFileRoute("/_authed/admin/notifications")({
  ssr: false,
  component: AdminNotifications,
});

const AUDIENCES = [
  { value: "parents", ar: "أولياء الأمور", en: "Parents" },
  { value: "specialists", ar: "المختصون", en: "Specialists" },
  { value: "all", ar: "الجميع", en: "Everyone" },
];

function AdminNotifications() {
  const { lang } = useI18n();
  const send = useServerFn(broadcastNotification);
  const [audience, setAudience] = useState("parents");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(null);
  const L = (ar, en) => (lang === "ar" ? ar : en);

  async function submit(event) {
    event.preventDefault();
    if (title.trim().length < 2 || body.trim().length < 2) {
      toast.error(L("اكتب عنوان الرسالة ونصها", "Write the title and the message"));
      return;
    }
    setBusy(true);
    try {
      const result = await send({ data: { audience, title, body, link } });
      setSent(result?.recipients ?? 0);
      toast.success(
        L(`تم إرسال الإشعار إلى ${result?.recipients ?? 0} مستخدم`, `Notification sent to ${result?.recipients ?? 0} users`),
      );
      setTitle("");
      setBody("");
      setLink("");
    } catch (err) {
      toast.error(err?.message || L("تعذّر إرسال الإشعار", "Could not send the notification"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <AdminAlertsPanel />
      <div className="space-y-3">
        <p className="text-sm font-black text-ink">{L("إشعاراتي", "My notifications")}</p>
        <NotificationList />
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      <form onSubmit={submit} className="lq-card space-y-4 p-5">
        <div>
          <Label className="mb-1.5 block text-sm font-bold text-ink/70">{L("الجمهور", "Audience")}</Label>
          <Select value={audience} onValueChange={setAudience}>
            <SelectTrigger className="lq-input">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {AUDIENCES.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {lang === "ar" ? option.ar : option.en}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="mb-1.5 block text-sm font-bold text-ink/70">{L("العنوان", "Title")}</Label>
          <Input value={title} onChange={(event) => setTitle(event.target.value)} className="lq-input" maxLength={160} />
        </div>
        <div>
          <Label className="mb-1.5 block text-sm font-bold text-ink/70">{L("نص الرسالة", "Message")}</Label>
          <Textarea value={body} onChange={(event) => setBody(event.target.value)} rows={5} className="rounded-2xl" maxLength={1200} />
        </div>
        <div>
          <Label className="mb-1.5 block text-sm font-bold text-ink/70">
            {L("رابط داخل المنصة (اختياري)", "In-app link (optional)")}
          </Label>
          <Input value={link} onChange={(event) => setLink(event.target.value)} dir="ltr" placeholder="/parent" className="lq-input" />
        </div>
        <Button type="submit" disabled={busy} className="h-12 w-full rounded-full font-black">
          {busy ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <Send className="me-2 h-4 w-4" />}
          {L("إرسال الإشعار", "Send notification")}
        </Button>
      </form>

      <div className="lq-card h-fit space-y-3 p-5">
        <p className="text-sm font-black text-ink">{L("كيف يعمل الإشعار؟", "How notifications work")}</p>
        <p className="text-xs font-bold leading-relaxed text-ink/60">
          {L(
            "يصل الإشعار داخل المنصة إلى كل حسابات الجمهور المختار، ويظهر في صفحة الإشعارات الخاصة بكل مستخدم.",
            "The notification is delivered inside the platform to every account in the selected audience and appears on each user's notifications page.",
          )}
        </p>
        {sent !== null && (
          <p className="rounded-2xl bg-mint/10 px-3 py-2 text-xs font-black text-[#0d7a5c]">
            {L(`آخر إرسال: ${sent} مستخدم`, `Last send: ${sent} users`)}
          </p>
        )}
      </div>
      </div>
    </div>
  );
}