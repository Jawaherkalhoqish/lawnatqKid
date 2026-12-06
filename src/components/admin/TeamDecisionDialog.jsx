import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, MailCheck, MailX } from "lucide-react";
import { toast } from "sonner";
import { decideTeamApplication } from "@/lib/team-fns";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const MODE = {
  approve: {
    title: ["قبول طلب الانضمام", "Approve team application"],
    body: [
      "سيتم اعتماد العضو وفتح مساحة الفريق له، وسيُرسل إشعار وبريد إلكتروني بالقرار.",
      "The member will be approved, the team space opened, and a decision notification and email sent.",
    ],
    cta: ["تأكيد القبول", "Confirm approval"],
  },
  reject: {
    title: ["رفض طلب الانضمام", "Reject team application"],
    body: [
      "سيتم رفض الطلب ولن يُسمح للعضو بالدخول إلى مساحة الفريق، وسيُبلَّغ بالقرار.",
      "The request will be rejected, the team space stays closed, and the applicant will be notified.",
    ],
    cta: ["تأكيد الرفض", "Confirm rejection"],
  },
};

export function TeamDecisionDialog({ target, onClose, onDone }) {
  const { lang } = useI18n();
  const decide = useServerFn(decideTeamApplication);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  if (!target) return null;
  const mode = MODE[target.mode];
  const application = target.application;
  const needsNote = target.mode === "reject";

  async function submit() {
    setBusy(true);
    try {
      const res = await decide({ data: { id: application.id, decision: target.mode, note } });
      if (!res?.ok) {
        toast.error(lang === "ar" ? "تعذّر تنفيذ القرار" : "Could not apply the decision");
        return;
      }
      setResult(res);
      onDone?.();
    } catch (err) {
      toast.error(err?.message || (lang === "ar" ? "تعذّر تنفيذ القرار" : "Could not apply the decision"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent className="rounded-3xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{lang === "ar" ? mode.title[0] : mode.title[1]}</DialogTitle>
        </DialogHeader>

        {result ? (
          <div className="space-y-3">
            <p className="flex items-center gap-2 rounded-2xl bg-mint/10 px-3 py-3 text-sm font-black text-[#0d7a5c]">
              <CheckCircle2 className="h-5 w-5" />
              {lang === "ar" ? "تم تحديث حالة الطلب" : "Application status updated"}
            </p>
            <p className="flex items-start gap-2 rounded-2xl bg-muted/70 px-3 py-3 text-xs font-bold leading-relaxed text-ink/70">
              {result.email?.status === "sent" ? (
                <>
                  <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
                  {lang === "ar"
                    ? `تم إرسال البريد الإلكتروني إلى ${application.email}`
                    : `Email sent to ${application.email}`}
                </>
              ) : (
                <>
                  <MailX className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                  {lang === "ar"
                    ? `لم يتم إرسال البريد الإلكتروني (${result.email?.error || "غير مهيأ"}). تم تسجيل الإشعار داخل المنصة.`
                    : `Email was not sent (${result.email?.error || "not configured"}). The in-app notification was saved.`}
                </>
              )}
            </p>
            <Button onClick={onClose} className="h-11 w-full rounded-full font-black">
              {lang === "ar" ? "إغلاق" : "Close"}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm font-bold leading-relaxed text-ink/70">
              {lang === "ar" ? mode.body[0] : mode.body[1]}
            </p>
            <div className="rounded-2xl bg-muted/70 px-3 py-2">
              <p className="text-sm font-black text-ink">{application.full_name}</p>
              <p className="text-[11px] font-bold text-ink/50">{application.email}</p>
            </div>
            {needsNote && (
              <Textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={4}
                placeholder={lang === "ar" ? "سبب الرفض (اختياري)" : "Reason (optional)"}
                className="rounded-2xl"
              />
            )}
            <div className="flex gap-2">
              <Button variant="outline" onClick={onClose} disabled={busy} className="h-11 flex-1 rounded-full font-black">
                {lang === "ar" ? "إلغاء" : "Cancel"}
              </Button>
              <Button onClick={submit} disabled={busy} className="h-11 flex-1 rounded-full font-black">
                {busy && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
                {lang === "ar" ? mode.cta[0] : mode.cta[1]}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}