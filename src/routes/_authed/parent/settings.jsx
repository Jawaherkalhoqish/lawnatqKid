import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Bell, Globe, Loader2, Music, ShieldAlert, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { requestDataDeletion, runReminderScan } from "@/lib/server-fns";
import { useI18n } from "@/lib/i18n";
import { useAudio } from "@/lib/audio";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/_authed/parent/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const { t, lang, setLang } = useI18n();
  const { volume, setVolume, timerMinutes, setTimerMinutes } = useAudio();
  const [settings, setSettings] = useState(null);
  const [recordId, setRecordId] = useState("");
  const [busy, setBusy] = useState(false);
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    (async () => {
      const me = await base44.auth.me();
      const existing = await base44.entities.UserSettings.filter({ user_id: me.id });
      if (existing.length > 0) {
        setRecordId(existing[0].id);
        setSettings(existing[0]);
      } else {
        const created = await base44.entities.UserSettings.create({
          user_id: me.id,
          language: lang,
          volume,
          timer_minutes: timerMinutes,
        });
        setRecordId(created.id);
        setSettings(created);
      }
    })().catch(() => {});
  }, []);

  async function save(patch) {
    if (!recordId) return;
    const next = { ...settings, ...patch };
    setSettings(next);
    await base44.entities.UserSettings.update(recordId, patch);
  }

  async function saveAll() {
    setBusy(true);
    try {
      await save({});
      toast.success(t("parent.settingsSaved"));
    } finally {
      setBusy(false);
    }
  }

  async function scanReminders() {
    setScanning(true);
    try {
      const result = await runReminderScan({});
      toast.success(
        lang === "ar"
          ? `تم فحص ${result.checked} موعدًا، وأُرسل ${result.sent} تذكيرًا.`
          : `Checked ${result.checked} appointments, sent ${result.sent} reminders.`,
      );
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    } finally {
      setScanning(false);
    }
  }

  async function requestDeletion() {
    try {
      const result = await requestDataDeletion({});
      toast.success(
        lang === "ar"
          ? `تم تسجيل الطلب${result.emailed ? " وإرساله إلى فريق لونُطق." : "."}`
          : `Request recorded${result.emailed ? " and sent to the LAWNATQ team." : "."}`,
      );
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    }
  }

  return (
    <div className="space-y-5">
      <section className="lq-card p-5">
        <h2 className="mb-4 flex items-center gap-2 text-base font-black text-ink">
          <Globe className="h-4 w-4 text-grape" />
          {t("parent.langPref")}
        </h2>
        <Select
          value={settings?.language || lang}
          onValueChange={(value) => {
            setLang(value);
            save({ language: value });
          }}
        >
          <SelectTrigger className="lq-input">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ar">العربية (RTL)</SelectItem>
            <SelectItem value="en">English (LTR)</SelectItem>
          </SelectContent>
        </Select>
      </section>

      <section className="lq-card p-5">
        <h2 className="mb-4 flex items-center gap-2 text-base font-black text-ink">
          <Music className="h-4 w-4 text-coral" />
          {t("parent.audio")}
        </h2>
        <div className="space-y-4">
          <div>
            <div className="mb-1 flex items-center justify-between text-xs font-bold text-ink/55">
              <span>{t("common.volume")}</span>
              <span>{Math.round(volume * 100)}%</span>
            </div>
            <Slider
              value={[Math.round(volume * 100)]}
              min={0}
              max={100}
              step={1}
              onValueChange={([value]) => {
                setVolume(value / 100);
                save({ volume: value / 100 });
              }}
            />
          </div>
          <div>
            <Label className="mb-1.5 block text-xs font-bold text-ink/55">{t("common.timer")}</Label>
            <Select
              value={String(timerMinutes)}
              onValueChange={(value) => {
                setTimerMinutes(Number(value));
                save({ timer_minutes: Number(value) });
              }}
            >
              <SelectTrigger className="lq-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[0, 5, 10, 15, 30].map((minutes) => (
                  <SelectItem key={minutes} value={String(minutes)}>
                    {minutes === 0 ? t("common.off") : `${minutes} ${t("common.minutes")}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      <section className="lq-card p-5">
        <h2 className="mb-4 flex items-center gap-2 text-base font-black text-ink">
          <Bell className="h-4 w-4 text-sky" />
          {t("parent.reminders")}
        </h2>
        <div className="space-y-3">
          {[
            { key: "remind_in_app", label: t("parent.remindInApp") },
            { key: "remind_email", label: t("parent.remindEmail") },
            { key: "remind_push", label: t("parent.remindPush") },
          ].map((item) => (
            <label key={item.key} className="flex items-center justify-between gap-3 rounded-2xl bg-muted/60 px-3 py-3">
              <span className="text-sm font-bold text-ink/70">{item.label}</span>
              <Switch
                checked={settings?.[item.key] !== false}
                onCheckedChange={(checked) => save({ [item.key]: checked })}
              />
            </label>
          ))}
          <Button variant="outline" className="h-11 w-full rounded-full font-black" onClick={scanReminders} disabled={scanning}>
            {scanning && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
            {lang === "ar" ? "فحص التذكيرات المستحقة الآن" : "Run due reminders now"}
          </Button>
          <p className="text-[11px] font-bold leading-relaxed text-ink/40">
            {lang === "ar"
              ? "يعمل الفحص على مواعيدك القادمة في حدود ٢٤ ساعة وساعة واحدة، ولا يكرر التذكير لنفس الموعد."
              : "The scan covers your appointments within 24 hours and 1 hour, and never repeats the same reminder."}
          </p>
        </div>
      </section>

      <section className="lq-card border-destructive/20 p-5">
        <h2 className="mb-3 flex items-center gap-2 text-base font-black text-ink">
          <ShieldAlert className="h-4 w-4 text-destructive" />
          {t("parent.privacy")}
        </h2>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" className="h-11 w-full rounded-full border-destructive/30 font-black text-destructive">
              <Trash2 className="me-2 h-4 w-4" />
              {t("parent.deleteAccount")}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="rounded-3xl">
            <AlertDialogHeader>
              <AlertDialogTitle>{t("parent.confirmDelete")}</AlertDialogTitle>
              <AlertDialogDescription className="text-xs leading-relaxed">
                {lang === "ar"
                  ? "سيُسجل طلبك ويُرسل إلى فريق لونُطق لمراجعة الحذف مع بيانات الأطفال المرتبطة بالحساب."
                  : "Your request will be recorded and sent to the LAWNATQ team to review deletion together with the child data linked to the account."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-full">{t("common.cancel")}</AlertDialogCancel>
              <AlertDialogAction className="rounded-full bg-destructive" onClick={requestDeletion}>
                {t("common.confirm")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </section>

      <Button onClick={saveAll} disabled={busy} className="h-12 w-full rounded-full font-black">
        {busy && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
        {t("common.save")}
      </Button>
    </div>
  );
}