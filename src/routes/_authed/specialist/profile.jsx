import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { updateSpecialistProfile } from "@/lib/server-fns";
import { resubmitSpecialistApplication } from "@/lib/specialist-fns";
import { useAuth } from "@/lib/AuthContext";
import { useRecords } from "@/hooks/useRecords";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_authed/specialist/profile")({
  component: SpecialistProfilePage,
});

function SpecialistProfilePage() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  // Approved profiles are publicly readable: only the signed-in owner's row belongs here.
  const { items, reload } = useRecords(
    "SpecialistProfile",
    { created_by_id: user?.id || "none" },
    {},
  );
  const profile = items[0];
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [resubmitting, setResubmitting] = useState(false);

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
        price: profile.price ?? "",
        session_mode: profile.session_mode || "in_person",
        location: profile.location || "",
        meeting_link: profile.meeting_link || "",
      });
    }
  }, [profile]);

  async function save(event) {
    event.preventDefault();
    if (!profile || !form) return;
    setBusy(true);
    try {
      await updateSpecialistProfile({
        data: {
          id: profile.id,
          ...form,
          years_experience: Number(form.years_experience) || 0,
          price: Number(form.price) || 0,
        },
      });
      toast.success(t("common.saved"));
      reload();
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  async function uploadAvatar(file) {
    if (!file || !profile) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      await updateSpecialistProfile({ data: { id: profile.id, avatar: file_url } });
      toast.success(t("common.saved"));
      reload();
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    } finally {
      setUploading(false);
    }
  }

  async function resubmit() {
    if (!profile || !form) return;
    setResubmitting(true);
    try {
      const res = await resubmitSpecialistApplication({
        data: {
          id: profile.id,
          ...form,
          years_experience: Number(form.years_experience) || 0,
          avatar: profile.avatar || "",
          documents: profile.documents || [],
        },
      });
      if (!res?.ok) throw new Error(lang === "ar" ? "تعذّرت إعادة الإرسال" : "Could not resubmit");
      toast.success(lang === "ar" ? "تم إرسال طلبك للمراجعة" : "Your request was sent for review");
      reload();
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    } finally {
      setResubmitting(false);
    }
  }

  if (!form) return <p className="text-sm font-bold text-ink/40">{t("common.loading")}</p>;

  return (
    <div className="space-y-5">
      <div className="lq-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            {profile.avatar ? (
              <img src={profile.avatar} alt={profile.full_name} className="h-12 w-12 rounded-2xl object-cover" />
            ) : (
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-grape/10 text-lg font-black text-grape">
                {(profile.full_name || "?").slice(0, 1)}
              </span>
            )}
            <div>
              <p className="text-xs font-black text-ink/45">{t("parent.status")}</p>
              <p className="text-lg font-black text-ink">{t(`spec.${profile.status}`)}</p>
            </div>
          </div>
          <span className="rounded-full bg-muted px-3 py-1.5 text-xs font-bold text-ink/55">{profile.email}</span>
        </div>
        {(profile.info_request || profile.rejection_reason || profile.review_note) && (
          <p className="mt-2 rounded-2xl bg-sun/15 px-3 py-2 text-xs font-bold leading-relaxed text-ink/70">
            {profile.info_request || profile.rejection_reason || profile.review_note}
          </p>
        )}
        <p className="mt-2 text-[11px] font-bold text-ink/40">{t("spec.pendingNotice")}</p>
        <Link to="/specialist/status" className="mt-2 inline-block text-xs font-black text-grape hover:underline">
          {lang === "ar" ? "عرض حالة الطلب" : "View request status"}
        </Link>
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
          <Field label={`${t("spec.price")} (${t("common.sar")})`}>
            <Input
              type="number"
              min="0"
              max="100000"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              dir="ltr"
              className="lq-input"
            />
          </Field>
          <Field label={t("spec.mode")}>
            <Select value={form.session_mode} onValueChange={(value) => setForm({ ...form, session_mode: value })}>
              <SelectTrigger className="lq-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="in_person">{t("spec.inPerson")}</SelectItem>
                <SelectItem value="online">{t("spec.online")}</SelectItem>
                <SelectItem value="both">{t("spec.both")}</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label={t("spec.location")}>
            <Input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder={t("spec.locationHint")}
              className="lq-input"
            />
          </Field>
          <Field label={t("spec.meetingLink")}>
            <Input
              value={form.meeting_link}
              onChange={(e) => setForm({ ...form, meeting_link: e.target.value })}
              placeholder="https://meet.google.com/..."
              dir="ltr"
              className="lq-input"
            />
          </Field>
        </div>
        <Field label={t("auth.bio")}>
          <Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={4} className="rounded-2xl" />
        </Field>
        <Field label={lang === "ar" ? "الصورة الشخصية" : "Profile photo"}>
          <div className="flex items-center gap-3">
            {profile.avatar ? (
              <img src={profile.avatar} alt={profile.full_name} className="h-14 w-14 rounded-2xl object-cover" />
            ) : (
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-muted text-xs font-bold text-ink/40">
                {lang === "ar" ? "لا صورة" : "No photo"}
              </span>
            )}
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={(event) => uploadAvatar(event.target.files?.[0])}
              className="lq-input py-2.5"
            />
            {uploading && <Loader2 className="h-4 w-4 animate-spin text-grape" />}
          </div>
        </Field>
        <Button type="submit" disabled={busy} className="h-12 w-full rounded-full font-black">
          {busy && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
          {t("common.save")}
        </Button>
        {profile.status !== "approved" && (
          <Button
            type="button"
            variant="outline"
            onClick={resubmit}
            disabled={resubmitting}
            className="h-12 w-full rounded-full border-grape/40 font-black text-grape"
          >
            {resubmitting ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <Send className="me-2 h-4 w-4" />}
            {lang === "ar" ? "إعادة إرسال الطلب للمراجعة" : "Resubmit for review"}
          </Button>
        )}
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