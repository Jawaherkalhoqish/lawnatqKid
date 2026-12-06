import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CalendarPlus, Stethoscope } from "lucide-react";
import { useRecords } from "@/hooks/useRecords";
import { useI18n } from "@/lib/i18n";
import { WEEKDAYS } from "@/lib/kidData";
import { SpecialistCalendar } from "@/components/specialists/SpecialistCalendar";
import { EmptyState } from "@/components/dashboard/Panels";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_authed/parent/specialists")({
  component: SpecialistsDirectory,
});

function SpecialistsDirectory() {
  const { t, lang } = useI18n();
  const { items: records } = useRecords("SpecialistProfile", { status: "approved" }, { sort: "-created_date" });
  const items = records.filter((row) => row.status === "approved" && row.visible !== false);
  const { items: availability } = useRecords("Availability", {}, {});
  const [active, setActive] = useState(null);
  const [booking, setBooking] = useState(null);

  function windowsFor(specialist) {
    return availability.filter(
      (slot) => slot.specialist_id === specialist.created_by_id || slot.specialist_id === specialist.id,
    );
  }

  return (
    <div className="space-y-5">
      <div className="lq-card flex items-start gap-3 bg-gradient-to-br from-[#F3E9FF] to-white p-4">
        <Stethoscope className="mt-0.5 h-5 w-5 shrink-0 text-grape" />
        <p className="text-xs font-bold leading-relaxed text-ink/65">{t("sec.specText")}</p>
      </div>

      {items.length === 0 ? (
        <EmptyState text={lang === "ar" ? "لا يوجد مختصون معتمدون بعد. تظهر البطاقات هنا بعد اعتماد الحساب من إدارة لونُطق." : "No approved specialists yet. Cards appear here once the LAWNATQ team approves an account."} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((specialist) => (
            <div key={specialist.id} className="lq-card flex flex-col p-5">
              <div className="mb-3 flex items-start justify-between">
                {specialist.avatar ? (
                  <Image
                    src={specialist.avatar}
                    alt={specialist.full_name}
                    className="h-12 w-12 shrink-0 rounded-2xl object-cover"
                  />
                ) : (
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-grape to-coral text-lg font-black text-white">
                    {(specialist.full_name || "?").slice(0, 1)}
                  </span>
                )}
                <Badge className="rounded-full bg-mint/15 text-[10px] font-black text-mint">{t("spec.approved")}</Badge>
              </div>
              <h3 className="text-base font-black text-ink">{specialist.full_name}</h3>
              <p className="text-xs font-bold text-grape">{specialist.specialty}</p>
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink/60">{specialist.bio}</p>
              <p className="mt-2 text-[11px] font-bold text-ink/45">
                {specialist.qualification} · {specialist.years_experience || 0} {t("spec.experience")}
              </p>
              <p className="mt-1 text-[11px] font-black text-grape">
                {specialist.price > 0 ? `${specialist.price} ${t("common.sar")}` : t("spec.free")} · {modeLabel(specialist.session_mode, t)}
              </p>
              {specialist.location && (
                <p className="mt-0.5 text-[11px] font-bold text-ink/45">{specialist.location}</p>
              )}
              <div className="mt-2 flex flex-wrap gap-1">
                {windowsFor(specialist).slice(0, 3).map((slot) => (
                  <span key={slot.id} className="rounded-full bg-muted px-2 py-1 text-[10px] font-bold text-ink/55">
                    {WEEKDAYS.find((d) => d.value === Number(slot.weekday))?.[lang]} {slot.start_time}-{slot.end_time}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" className="h-11 flex-1 rounded-full font-black" onClick={() => setActive(specialist)}>
                  {t("spec.viewProfile")}
                </Button>
                <Button className="h-11 flex-1 rounded-full font-black" onClick={() => setBooking(specialist)}>
                  <CalendarPlus className="me-1.5 h-4 w-4" />
                  {t("spec.book")}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!active} onOpenChange={(value) => !value && setActive(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{active?.full_name}</DialogTitle>
          </DialogHeader>
          {active && (
            <div className="space-y-3 text-sm">
              <Row label={t("auth.specialty")} value={active.specialty} />
              <Row label={t("auth.qualification")} value={active.qualification} />
              <Row label={t("auth.workplace")} value={active.workplace || "—"} />
              <Row label={t("spec.experience")} value={String(active.years_experience || 0)} />
              <Row
                label={t("spec.price")}
                value={active.price > 0 ? `${active.price} ${t("common.sar")}` : t("spec.free")}
              />
              <Row label={t("spec.mode")} value={modeLabel(active.session_mode, t)} />
              {active.location && <Row label={t("spec.location")} value={active.location} />}
              <div className="rounded-2xl bg-muted/60 p-3">
                <p className="mb-1 text-[10px] font-black text-ink/45">{t("auth.bio")}</p>
                <p className="leading-relaxed text-ink/75">{active.bio || "—"}</p>
              </div>
              <div>
                <p className="mb-1 text-[10px] font-black text-ink/45">{t("spec.availability")}</p>
                <div className="flex flex-wrap gap-1">
                  {windowsFor(active).length === 0 && <span className="text-xs text-ink/45">{t("spec.noSlots")}</span>}
                  {windowsFor(active).map((slot) => (
                    <span key={slot.id} className="rounded-full bg-muted px-2 py-1 text-[10px] font-bold text-ink/60">
                      {WEEKDAYS.find((d) => d.value === Number(slot.weekday))?.[lang]} {slot.start_time}-{slot.end_time}
                    </span>
                  ))}
                </div>
              </div>
              <Button
                className="h-12 w-full rounded-full font-black"
                onClick={() => {
                  setBooking(active);
                  setActive(null);
                }}
              >
                {t("spec.book")}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!booking} onOpenChange={(value) => !value && setBooking(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {t("spec.book")} · {booking?.full_name}
            </DialogTitle>
          </DialogHeader>
          {booking && <SpecialistCalendar specialist={booking} onBooked={() => setBooking(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-muted/60 px-3 py-2">
      <span className="text-[11px] font-bold text-ink/45">{label}</span>
      <span className="text-xs font-black text-ink/80">{value}</span>
    </div>
  );
}

function modeLabel(mode, t) {
  if (mode === "online") return t("spec.online");
  if (mode === "both") return t("spec.both");
  return t("spec.inPerson");
}