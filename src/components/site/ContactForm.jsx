import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useI18n } from "@/lib/i18n";
import { isValidEmail } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const EMPTY = { name: "", email: "", subject: "", message: "" };

export function ContactForm() {
  const { t } = useI18n();
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    if (!form.name.trim()) {
      toast.error(t("contact.name"));
      return;
    }
    if (!isValidEmail(form.email.trim())) {
      toast.error(t("auth.invalidEmail"));
      return;
    }
    if (form.message.trim().length < 5) {
      toast.error(t("contact.shortMessage"));
      return;
    }
    setBusy(true);
    try {
      await base44.entities.ContactMessage.create({
        name: form.name.trim().slice(0, 120),
        email: form.email.trim().slice(0, 160),
        subject: form.subject.trim().slice(0, 160),
        message: form.message.trim().slice(0, 4000),
        status: "new",
      });
      setSent(true);
      setForm(EMPTY);
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="mx-auto mt-7 max-w-2xl space-y-3 rounded-[24px] border border-border bg-white/90 p-6 text-start shadow-[0_18px_44px_-34px_rgba(138,79,255,0.5)]"
    >
      <div>
        <h3 className="text-lg font-black text-ink">{t("contact.formTitle")}</h3>
        <p className="mt-1 text-xs font-bold text-ink/55">{t("contact.formText")}</p>
      </div>

      {sent ? (
        <div className="space-y-3">
          <p className="rounded-2xl bg-mint/15 px-4 py-3 text-sm font-bold text-[#0d7a5c]">{t("contact.sent")}</p>
          <Button
            type="button"
            variant="outline"
            onClick={() => setSent(false)}
            className="h-11 w-full rounded-full font-bold"
          >
            {t("contact.again")}
          </Button>
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label className="mb-1.5 block text-sm font-bold text-ink/70">{t("contact.name")}</Label>
              <Input value={form.name} onChange={set("name")} className="lq-input" maxLength={120} required />
            </div>
            <div>
              <Label className="mb-1.5 block text-sm font-bold text-ink/70">{t("contact.email")}</Label>
              <Input type="email" value={form.email} onChange={set("email")} dir="ltr" className="lq-input" required />
            </div>
          </div>
          <div>
            <Label className="mb-1.5 block text-sm font-bold text-ink/70">{t("contact.subject")}</Label>
            <Input value={form.subject} onChange={set("subject")} className="lq-input" maxLength={160} />
          </div>
          <div>
            <Label className="mb-1.5 block text-sm font-bold text-ink/70">{t("contact.message")}</Label>
            <Textarea value={form.message} onChange={set("message")} rows={4} className="rounded-2xl" maxLength={4000} required />
          </div>
          <Button type="submit" disabled={busy} className="h-12 w-full rounded-full font-black">
            {busy ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <Send className="me-2 h-4 w-4" />}
            {t("contact.send")}
          </Button>
        </>
      )}
    </form>
  );
}