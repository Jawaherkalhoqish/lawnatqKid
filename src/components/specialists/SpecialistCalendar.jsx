import { useEffect, useMemo, useState } from "react";
import { CalendarCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { bookAppointment, getBookedSlots } from "@/lib/server-fns";
import { useRecords } from "@/hooks/useRecords";
import { useI18n } from "@/lib/i18n";
import { WEEKDAYS } from "@/lib/kidData";
import { nextDays, slotsForDate, weekdayOf } from "@/lib/slots";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function SpecialistCalendar({ specialist, onBooked }) {
  const { t, lang } = useI18n();
  const days = useMemo(() => nextDays(21), []);
  const [date, setDate] = useState(days[0]);
  const [time, setTime] = useState("");
  const [childId, setChildId] = useState("");
  const [notes, setNotes] = useState("");
  const [mode, setMode] = useState(specialist?.session_mode === "online" ? "online" : "in_person");
  const [busy, setBusy] = useState(false);
  const [taken, setTaken] = useState([]);

  const { items: children } = useRecords("Child", {}, { sort: "-created_date" });
  const { items: availability } = useRecords(
    "Availability",
    specialist
      ? { specialist_id: { $in: [specialist.id, specialist.created_by_id] } }
      : { specialist_id: "none" },
    {},
  );

  useEffect(() => {
    let alive = true;
    setTime("");
    if (!specialist?.id) return () => { alive = false; };
    getBookedSlots({ data: { specialist_id: specialist.id, from: days[0] } })
      .then((rows) => alive && setTaken(Array.isArray(rows) ? rows : []))
      .catch(() => alive && setTaken([]));
    return () => {
      alive = false;
    };
  }, [specialist?.id, days]);

  const openWeekdays = useMemo(
    () => new Set(availability.map((slot) => Number(slot.weekday))),
    [availability],
  );
  const slots = slotsForDate(availability, date);
  const isTaken = (slot) => taken.some((row) => row.date === date && row.time === slot);

  // The price and mode belong to the availability window the parent picked.
  const selectedWindow = time
    ? availability.find(
        (slot) =>
          Number(slot.weekday) === weekdayOf(date) && time >= slot.start_time && time < slot.end_time,
      ) || null
    : null;
  const effectivePrice = Number(selectedWindow?.price ?? specialist?.price) || 0;
  const effectiveMode =
    selectedWindow?.session_mode && selectedWindow.session_mode !== "both" ? selectedWindow.session_mode : mode;

  async function submit() {
    if (!childId) {
      toast.error(t("spec.selectChildFirst"));
      return;
    }
    if (!time) {
      toast.error(t("spec.pickTime"));
      return;
    }
    setBusy(true);
    try {
      const result = await bookAppointment({
        data: { child_id: childId, specialist_id: specialist.id, date, time, notes, session_mode: mode, lang },
      });
      if (!result?.ok) {
        toast.error(result?.reason === "slot_taken" ? t("spec.slotTaken") : t("common.error"));
        return;
      }
      toast.success(t("spec.bookingDone"));
      setTaken((prev) => [...prev, { date, time }]);
      setTime("");
      setNotes("");
      onBooked?.();
    } catch (error) {
      toast.error(error?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <Label className="mb-1.5 block text-sm font-bold text-ink/70">{t("common.selectChild")}</Label>
        <Select value={childId} onValueChange={setChildId}>
          <SelectTrigger className="lq-input">
            <SelectValue placeholder={t("common.selectChild")} />
          </SelectTrigger>
          <SelectContent>
            {children.map((child) => (
              <SelectItem key={child.id} value={child.id}>
                {child.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {specialist?.session_mode === "both" && (
        <div>
          <Label className="mb-1.5 block text-sm font-bold text-ink/70">{t("spec.mode")}</Label>
          <Select value={mode} onValueChange={setMode}>
            <SelectTrigger className="lq-input">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="in_person">{t("spec.inPerson")}</SelectItem>
              <SelectItem value="online">{t("spec.online")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="rounded-2xl bg-grape/5 px-3 py-2 text-[11px] font-bold leading-relaxed text-ink/60">
        <p className="font-black text-grape">
          {effectivePrice > 0 ? `${effectivePrice} ${t("common.sar")}` : t("spec.free")} ·{" "}
          {effectiveMode === "online" ? t("spec.online") : t("spec.inPerson")}
        </p>
        {mode === "in_person" && specialist?.location && (
          <p className="mt-0.5">
            {t("spec.location")}: {specialist.location}
          </p>
        )}
        {mode === "online" && <p className="mt-0.5">{t("spec.noLinkYet")}</p>}
      </div>

      <div>
        <Label className="mb-1.5 block text-sm font-bold text-ink/70">{t("spec.pickDay")}</Label>
        <div className="grid grid-cols-7 gap-1.5">
          {days.map((day) => {
            const weekday = weekdayOf(day);
            const closed = openWeekdays.size > 0 && !openWeekdays.has(weekday);
            const active = day === date;
            return (
              <button
                key={day}
                type="button"
                disabled={closed}
                onClick={() => setDate(day)}
                className={`rounded-2xl border px-1 py-2 text-center transition ${
                  active
                    ? "border-grape bg-grape text-white"
                    : closed
                      ? "border-border/60 bg-muted/40 text-ink/25"
                      : "border-border bg-white text-ink/70 hover:border-grape/50"
                }`}
              >
                <span className="block text-[10px] font-bold opacity-80">
                  {WEEKDAYS.find((item) => item.value === weekday)?.[lang]}
                </span>
                <span className="block text-sm font-black">{Number(day.slice(-2))}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <Label className="mb-1.5 block text-sm font-bold text-ink/70">{t("spec.pickTime")}</Label>
        {slots.length === 0 ? (
          <p className="text-xs font-bold text-ink/45">{t("spec.closedDay")}</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {slots.map((slot) => {
              const disabled = isTaken(slot);
              return (
                <button
                  key={slot}
                  type="button"
                  disabled={disabled}
                  onClick={() => setTime(slot)}
                  className={`rounded-full border px-3 py-2 text-xs font-black transition ${
                    disabled
                      ? "border-border/60 bg-muted/50 text-ink/30 line-through"
                      : time === slot
                        ? "border-grape bg-grape text-white"
                        : "border-border bg-white text-ink/65 hover:border-grape/50"
                  }`}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div>
        <Label className="mb-1.5 block text-sm font-bold text-ink/70">{t("parent.notesOptional")}</Label>
        <Textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={2}
          className="rounded-2xl"
          maxLength={800}
        />
      </div>

      <div className="flex items-center justify-between gap-3 rounded-2xl border border-grape/30 bg-grape/5 px-4 py-3">
        <span className="text-xs font-black text-ink/70">{t("spec.price")}</span>
        <span className="font-display text-lg font-black text-grape">
          {effectivePrice > 0 ? `${effectivePrice} ${t("common.sar")}` : t("spec.free")}
        </span>
      </div>
      <p className="text-center text-[11px] font-bold leading-relaxed text-ink/45">
        {lang === "ar"
          ? "لا يُطلب الدفع الآن — يتم الدفع بعد تأكيد المختص للموعد."
          : "No payment now — payment is due after the specialist confirms the appointment."}
      </p>

      <p className="rounded-2xl bg-muted/70 px-3 py-2 text-[11px] font-bold text-ink/50">Asia/Riyadh · GMT+3</p>

      <Button type="button" onClick={submit} disabled={busy} className="h-12 w-full rounded-full font-black">
        {busy ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <CalendarCheck className="me-2 h-4 w-4" />}
        {t("spec.confirmBooking")}
      </Button>
    </div>
  );
}