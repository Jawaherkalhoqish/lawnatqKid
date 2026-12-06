import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { updateSpecialistProfile } from "@/lib/server-fns";
import { useRecords } from "@/hooks/useRecords";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authed/specialist/profile")({
  component: SpecialistProfilePage,
});

function SpecialistProfilePage() {
  const { t, lang } = useI18n();
  const { items, reload } = useRecords("SpecialistProfile", {}, {});
  const profile = items[0];
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || "",
        phone: profile.phone || "",
        specialty: profile.specialty || "",
        qualification: profile.qualification || "",
        workplace: profile.workplace || "",
        years_experience: profile.years_experience || 0,
        bio: profile.bio || "",
      });
    }
  }, [profile]);

  async function save(event) {
    event.preventDefault();
    if (!profile || !form) return;
    setBusy(true);
    try {
      await updateSpecialistProfile({
        data: { id: profile.id, ...form, years_experience: Number(form.years_experience) || 0 },
      });
      toast.success(t("common.saved"));
      reload();
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  if (!form) return <p className="text-sm font-bold text-ink/40">{t("common.loading")}</p>;

  return (
    <div className="space-y-5">
      <div className="lq-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-black text-ink/45">{t("parent.status")}</p>
            <p className="text-lg font-black text-ink">{t(`spec.${profile.status}`)}</p>
          </div>
          <span className="rounded-full bg-muted px-3 py-1.5 text-xs font-bold text-ink/55">{profile.email}</span>
        </div>
        {profile.review_note && <p className="mt-2 rounded-2xl bg-sun/15 px-3 py-2 text-xs font-bold text-ink/70">{profile.review_note}</p>}
        <p className="mt-2 text-[11px] font-bold text-ink/40">{t("spec.pendingNotice")}</p>
      </div>

      <form onSubmit={save} className="lq-card space-y-4 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("auth.fullName")}>
            <Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="lq-input" />
          </Field>
          <Field label={t("auth.phone")}>
            <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} dir="ltr" className="lq-input" />
          </Field>
          <Field label={t("auth.specialty")}>
            <Input value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} className="lq-input" />
          </Field>
          <Field label={t("auth.qualification")}>
            <Input value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className="lq-input" />
          </Field>
          <Field label={t("auth.workplace")}>
            <Input value={form.workplace} onChange={(e) => setForm({ ...form, workplace: e.target.value })} className="lq-input" />
          </Field>
          <Field label={t("spec.experience")}>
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
        <Field label={t("auth.bio")}>
          <Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={4} className="rounded-2xl" />
        </Field>
        <Button type="submit" disabled={busy} className="h-12 w-full rounded-full font-black">
          {busy && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
          {t("common.save")}
        </Button>
        <p className="text-[11px] font-bold text-ink/40">
          {lang === "ar" ? "لا يمكنك تغيير حالة الاعتماد من هنا؛ تُدار من إدارة لونُطق." : "You cannot change the approval status here; the LAWNATQ team manages it."}
        </p>
      </form>
    </div>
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