import { useState } from "react";
import { CalendarPlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { bookAppointment } from "@/lib/server-fns";
import { useRecords } from "@/hooks/useRecords";
import { useI18n } from "@/lib/i18n";
import { slotsForDate, todayIso } from "@/lib/slots";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function BookAppointmentDialog({ specialist, open, onOpenChange, onBooked }) {
  const { t, lang } = useI18n();
  const { items: children } = useRecords("Child", {}, { sort: "-created_date" });
  const { items: availability } = useRecords(
    "Availability",
    specialist ? { specialist_id: specialist.created_by_id } : { specialist_id: "none" },
    {},
  );
  const [childId, setChildId] = useState("");
  const [date, setDate] = useState(todayIso());
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  const slots = slotsForDate(availability, date);

  async function submit(event) {
    event.preventDefault();
    if (!childId || !time) {
      toast.error(t("common.selectChild"));
      return;
    }
    setBusy(true);
    try {
      const result = await bookAppointment({
        data: { child_id: childId, specialist_id: specialist.id, date, time, notes, lang },
      });
      if (!result?.ok) {
        toast.error(result?.reason === "slot_taken" ? (lang === "ar" ? "هذا الوقت محجوز، اختر وقتًا آخر." : "That slot is taken, pick another.") : t("common.error"));
        return;
      }
      toast.success(lang === "ar" ? "تم حفظ طلب الموعد." : "Appointment request saved.");
      setTime("");
      setNotes("");
      onOpenChange(false);
      onBooked?.();
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {t("parent.bookAppointment")} · {specialist?.full_name}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label className="mb-1.5 block text-sm font-bold text-ink/70">{t("common.selectChild")}</Label>
            <Select value={childId} onValueChange={setChildId}>
              <SelectTrigger className="lq-input">
                <SelectValue placeholder={t("common.selectChild")} />
              </SelectTrigger>
              <SelectContent>
                {children.map((child) => (
                  <SelectItem key={child.id} value={child.id}>
                    {child.avatar || "🙂"} {child.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="mb-1.5 block text-sm font-bold text-ink/70">{t("common.date")}</Label>
            <Input type="date" min={todayIso()} value={date} onChange={(e) => setDate(e.target.value)} className="lq-input" dir="ltr" required />
          </div>

          <div>
            <Label className="mb-1.5 block text-sm font-bold text-ink/70">{t("common.time")}</Label>
            <div className="flex flex-wrap gap-2">
              {slots.length === 0 && <p className="text-xs font-bold text-ink/45">{t("spec.noSlots")}</p>}
              {slots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTime(slot)}
                  className={`rounded-full border px-3 py-2 text-xs font-black transition ${
                    time === slot ? "border-grape bg-grape text-white" : "border-border bg-white text-ink/65"
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label className="mb-1.5 block text-sm font-bold text-ink/70">{t("parent.notesOptional")}</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="rounded-2xl" maxLength={800} />
          </div>

          <p className="rounded-2xl bg-muted/70 px-3 py-2 text-[11px] font-bold text-ink/50">Asia/Riyadh · GMT+3</p>

          <Button type="submit" disabled={busy} className="h-12 w-full rounded-full font-black">
            {busy ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <CalendarPlus className="me-2 h-4 w-4" />}
            {t("common.confirm")}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}