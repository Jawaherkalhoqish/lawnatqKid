import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { getSiteSettings, saveSiteSettings } from "@/lib/platform-fns";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authed/admin/site")({
  ssr: false,
  component: AdminSite,
});

function AdminSite() {
  const { lang } = useI18n();
  const fetchSettings = useServerFn(getSiteSettings);
  const persist = useServerFn(saveSiteSettings);
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const L = (ar, en) => (lang === "ar" ? ar : en);

  const load = useCallback(async () => {
    try {
      setForm(await fetchSettings());
    } catch {
      setForm({
        id: "",
        support_email: "",
        support_phone: "",
        announcement_ar: "",
        announcement_en: "",
        announcement_active: false,
      });
    }
  }, [fetchSettings]);

  useEffect(() => {
    load();
  }, [load]);

  const set = (key) => (event) => {
    const value = event?.target ? event.target.value : event;
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await persist({ data: form });
      if (!result?.ok) {
        toast.error(L("تعذّر الحفظ", "Could not save"));
        return;
      }
      setForm((prev) => ({ ...prev, id: result.id }));
      toast.success(L("تم حفظ إعدادات الموقع", "Site settings saved"));
    } catch (err) {
      toast.error(err?.message || L("تعذّر الحفظ", "Could not save"));
    } finally {
      setBusy(false);
    }
  }

  if (!form) {
    return <p className="py-10 text-center text-sm font-bold text-ink/50">{L("جارٍ التحميل", "Loading")}</p>;
  }

  return (
    <form onSubmit={submit} className="grid gap-4 lg:grid-cols-2">
      <div className="lq-card space-y-4 p-5">
        <p className="text-sm font-black text-ink">{L("بيانات التواصل", "Contact details")}</p>
        <div>
          <Label className="mb-1.5 block text-sm font-bold text-ink/70">{L("البريد الرسمي", "Official email")}</Label>
          <Input value={form.support_email} onChange={set("support_email")} dir="ltr" className="lq-input" />
        </div>
        <div>
          <Label className="mb-1.5 block text-sm font-bold text-ink/70">{L("رقم التواصل", "Contact number")}</Label>
          <Input value={form.support_phone} onChange={set("support_phone")} dir="ltr" className="lq-input" />
        </div>
      </div>

      <div className="lq-card space-y-4 p-5">
        <p className="text-sm font-black text-ink">{L("شريط الإعلان في الموقع", "Site announcement bar")}</p>
        <div>
          <Label className="mb-1.5 block text-sm font-bold text-ink/70">{L("الإعلان بالعربية", "Announcement (Arabic)")}</Label>
          <Textarea value={form.announcement_ar} onChange={set("announcement_ar")} rows={2} className="rounded-2xl" maxLength={300} />
        </div>
        <div>
          <Label className="mb-1.5 block text-sm font-bold text-ink/70">{L("الإعلان بالإنجليزية", "Announcement (English)")}</Label>
          <Textarea value={form.announcement_en} onChange={set("announcement_en")} rows={2} className="rounded-2xl" maxLength={300} />
        </div>
        <div className="flex items-center justify-between rounded-2xl bg-muted/60 px-3 py-2">
          <span className="text-sm font-bold text-ink/70">{L("إظهار الإعلان في الموقع", "Show the announcement")}</span>
          <Switch
            checked={form.announcement_active}
            onCheckedChange={(value) => setForm((prev) => ({ ...prev, announcement_active: value }))}
          />
        </div>
      </div>

      <div className="lg:col-span-2">
        <Button type="submit" disabled={busy} className="h-12 w-full rounded-full font-black sm:w-auto sm:px-8">
          {busy ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <Save className="me-2 h-4 w-4" />}
          {L("حفظ الإعدادات", "Save settings")}
        </Button>
      </div>
    </form>
  );
}