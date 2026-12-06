import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useRecords } from "@/hooks/useRecords";
import { useI18n } from "@/lib/i18n";
import { WEEKDAYS } from "@/lib/kidData";
import { EmptyState } from "@/components/dashboard/Panels";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_authed/specialist/availability")({
  component: AvailabilityPage,
});

function AvailabilityPage() {
  const { t, lang } = useI18n();
  const { items: allSlots, reload } = useRecords("Availability", {}, { sort: "weekday" });
  const [meId, setMeId] = useState("");
  const [weekday, setWeekday] = useState("0");
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("12:00");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    base44.auth
      .me()
      .then((user) => setMeId(user?.id || ""))
      .catch(() => null);
  }, []);

  // The directory is publicly readable, so the specialist sees only their own windows.
  const items = allSlots.filter((slot) => !meId || slot.created_by_id === meId || slot.specialist_id === meId);

  async function add(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const me = await base44.auth.me();
      await base44.entities.Availability.create({
        specialist_id: me.id,
        weekday: Number(weekday),
        start_time: start,
        end_time: end,
      });
      toast.success(t("common.saved"));
      reload();
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  async function remove(slot) {
    try {
      await base44.entities.Availability.delete(slot.id);
      toast.success(t("common.saved"));
      reload();
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    }
  }

  return (
    <div className="space-y-5">
      <form onSubmit={add} className="lq-card space-y-4 p-5">
        <h2 className="text-base font-black text-ink">{t("spec.addSlot")}</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <Label className="mb-1.5 block text-xs font-bold text-ink/55">{t("spec.weekday")}</Label>
            <Select value={weekday} onValueChange={setWeekday}>
              <SelectTrigger className="lq-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {WEEKDAYS.map((day) => (
                  <SelectItem key={day.value} value={String(day.value)}>
                    {day[lang]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="mb-1.5 block text-xs font-bold text-ink/55">{t("spec.from")}</Label>
            <Input type="time" value={start} onChange={(e) => setStart(e.target.value)} className="lq-input" dir="ltr" />
          </div>
          <div>
            <Label className="mb-1.5 block text-xs font-bold text-ink/55">{t("spec.to")}</Label>
            <Input type="time" value={end} onChange={(e) => setEnd(e.target.value)} className="lq-input" dir="ltr" />
          </div>
        </div>
        <Button type="submit" disabled={busy} className="h-11 w-full rounded-full font-black">
          <Plus className="me-1.5 h-4 w-4" />
          {t("spec.saveSlot")}
        </Button>
      </form>

      {items.length === 0 ? (
        <EmptyState text={t("spec.noSlots")} />
      ) : (
        <ul className="space-y-2">
          {items.map((slot) => (
            <li key={slot.id} className="lq-card flex items-center justify-between gap-3 p-4">
              <div>
                <p className="text-sm font-black text-ink">{WEEKDAYS.find((day) => day.value === Number(slot.weekday))?.[lang]}</p>
                <p className="text-[11px] font-bold text-ink/50" dir="ltr">
                  {slot.start_time} — {slot.end_time}
                </p>
              </div>
              <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-destructive" onClick={() => remove(slot)} aria-label={t("common.delete")}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <p className="text-[11px] font-bold text-ink/40">Asia/Riyadh · {t("common.minutes")} 45</p>
    </div>
  );
}