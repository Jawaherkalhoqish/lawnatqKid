import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { updateSpecialistByAdmin } from "@/lib/admin-fns";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function SpecialistEditDialog({ profile, onClose, onDone }) {
  const { lang } = useI18n();
  const save = useServerFn(updateSpecialistByAdmin);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    full_name: profile.full_name || "",
    phone: profile.phone || "",
    specialty: profile.specialty || "",
    qualification: profile.qualification || "",
    workplace: profile.workplace || "",
    years_experience: String(profile.years_experience || 0),
    bio: profile.bio || "",
  });

  const L = (ar, en) => (lang === "ar" ? ar : en);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const res = await save({
        data: {
          id: profile.id,
          ...form,
          years_experience: Number(form.years_experience) || 0,
        },
      });
      if (!res?.ok) throw new Error("failed");
      toast.success(L("تم حفظ التعديلات", "Changes saved"));
      onDone?.();
      onClose();
    } catch (err) {
      toast.error(err?.message || L("تعذّر الحفظ", "Could not save"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{L("تعديل البيانات المهنية", "Edit professional data")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={L("الاسم الكامل", "Full name")}>
              <Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="lq-input" required />
            </Field>
            <Field label={L("رقم الجوال", "Phone")}>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} dir="ltr" className="lq-input" />
            </Field>
            <Field label={L("التخصص", "Specialty")}>
              <Input value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} className="lq-input" />
            </Field>
            <Field label={L("المؤهل", "Qualification")}>
              <Input value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className="lq-input" />
            </Field>
            <Field label={L("جهة العمل", "Workplace")}>
              <Input value={form.workplace} onChange={(e) => setForm({ ...form, workplace: e.target.value })} className="lq-input" />
            </Field>
            <Field label={L("سنوات الخبرة", "Years of experience")}>
              <Input
                type="number"
                min="0"
                max="60"
                value={form.years_experience}
                onChange={(e) => setForm({ ...form, years_experience: e.target.value })}
                className="lq-input"
              />
            </Field>
          </div>
          <Field label={L("النبذة التعريفية", "Bio")}>
            <Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={4} className="rounded-2xl" />
          </Field>
          <Button type="submit" disabled={busy} className="h-11 w-full rounded-full font-black">
            {busy && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
            {L("حفظ التعديلات", "Save changes")}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <Label className="mb-1.5 block text-sm font-bold text-ink/70">{label}</Label>
      {children}
    </div>
  );
}