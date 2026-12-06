import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, MailCheck, MailX } from "lucide-react";
import { toast } from "sonner";
import { decideSpecialist } from "@/lib/admin-fns";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const MODE = {
  approve: {
    title: ["قبول الطلب", "Approve request"],
    body: [
      "سيتم اعتماد الحساب وتفعيل لوحة المختص، وسيظهر في دليل المختصين، وسيُرسل إشعار وبريد إلكتروني بالقبول.",
      "The account will be approved, the specialist dashboard enabled, the profile listed in the directory, and an approval notification and email sent.",
    ],
    cta: ["تأكيد القبول", "Confirm approval"],
  },
  reject: {
    title: ["رفض الطلب", "Reject request"],
    body: [
      "سيتم رفض الطلب ومنع الوصول إلى لوحة المختص وإخفاء الملف من الدليل، وسيُبلَّغ المختص بالقرار.",
      "The request will be rejected, dashboard access blocked, the profile hidden, and the specialist notified.",
    ],
    cta: ["تأكيد الرفض", "Confirm rejection"],
  },
  needs_information: {
    title: ["طلب استكمال البيانات", "Request more information"],
    body: [
      "اكتب البيانات أو المستندات الناقصة. سيتمكن المختص من تعديل بياناته وإعادة إرسال الطلب للمراجعة.",
      "Describe what is missing. The specialist can update the data and resubmit the request for review.",
    ],
    cta: ["إرسال الطلب", "Send request"],
  },
  suspend: {
    title: ["إيقاف الحساب", "Suspend account"],
    body: [
      "سيتم إيقاف الحساب فورًا وإخفاؤه من دليل المختصين وتعطيل لوحة المختص.",
      "The account will be suspended immediately, hidden from the directory, and dashboard access disabled.",
    ],
    cta: ["تأكيد الإيقاف", "Confirm suspension"],
  },
  reactivate: {
    title: ["إعادة تفعيل الحساب", "Reactivate account"],
    body: [
      "سيعود الحساب معتمدًا وظاهرًا في دليل المختصين مع استعادة صلاحيات لوحة المختص.",
      "The account becomes approved and listed again, with specialist dashboard access restored.",
    ],
    cta: ["إعادة التفعيل", "Reactivate"],
  },
};

export function DecisionDialog({ target, onClose, onDone }) {
  const { lang } = useI18n();
  const decide = useServerFn(decideSpecialist);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  if (!target) return null;
  const mode = MODE[target.mode];
  const profile = target.profile;
  const needsNote = target.mode === "needs_information";
  const showNote = ["reject", "needs_information", "suspend"].includes(target.mode);

  async function submit() {
    if (needsNote && note.trim().length < 3) {
      toast.error(lang === "ar" ? "اكتب الملاحظات المطلوبة" : "Please describe what is missing");
      return;
    }
    setBusy(true);
    try {
      const res = await decide({ data: { id: profile.id, decision: target.mode, note } });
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
              {lang === "ar" ? "تم تحديث حالة الحساب" : "Account status updated"}
            </p>
            <p className="flex items-start gap-2 rounded-2xl bg-muted/70 px-3 py-3 text-xs font-bold leading-relaxed text-ink/70">
              {result.email?.status === "sent" ? (
                <>
                  <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
                  {lang === "ar"
                    ? `تم إرسال البريد الإلكتروني إلى ${profile.email}`
                    : `Email sent to ${profile.email}`}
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
              <p className="text-sm font-black text-ink">{profile.full_name}</p>
              <p className="text-[11px] font-bold text-ink/50">{profile.email}</p>
            </div>
            {showNote && (
              <Textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={4}
                placeholder={
                  needsNote
                    ? lang === "ar"
                      ? "مثال: نحتاج صورة من الشهادة المهنية وسيرة ذاتية محدثة."
                      : "e.g. We need a copy of your professional certificate and an updated CV."
                    : lang === "ar"
                      ? "سبب القرار (اختياري)"
                      : "Reason (optional)"
                }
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