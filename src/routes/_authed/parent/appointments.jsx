import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CalendarPlus, Check, CreditCard, RefreshCcw, Video, XCircle } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { AppointmentPaymentDialog } from "@/components/parent/AppointmentPaymentDialog";
import { useRecords } from "@/hooks/useRecords";
import { useI18n, formatDate } from "@/lib/i18n";
import { googleCalendarUrl } from "@/lib/calendar";
import { EmptyState } from "@/components/dashboard/Panels";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed/parent/appointments")({
  component: AppointmentsPage,
});

const TONE = {
  pending: "bg-sun/20 text-[#8a6400]",
  confirmed: "bg-mint/15 text-mint",
  completed: "bg-sky/15 text-sky",
  cancelled: "bg-destructive/10 text-destructive",
  reschedule_requested: "bg-grape/15 text-grape",
};

function AppointmentsPage() {
  const { t, lang } = useI18n();
  const [tab, setTab] = useState("upcoming");
  const [payTarget, setPayTarget] = useState(null);
  const { items, reload } = useRecords("Appointment", {}, { sort: "date" });

  const today = new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const upcoming = items.filter((a) => a.date >= today && a.status !== "cancelled");
  const past = items.filter((a) => a.date < today || a.status === "cancelled");
  const list = tab === "upcoming" ? upcoming : past;

  async function setStatus(appointment, status) {
    try {
      await base44.entities.Appointment.update(appointment.id, { status });
      toast.success(t("common.saved"));
      reload();
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    }
  }

  const cancel = (appointment) => setStatus(appointment, "cancelled");
  const requestChange = (appointment) => setStatus(appointment, "reschedule_requested");

  return (
    <div className="space-y-5">
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="rounded-full bg-muted p-1">
          <TabsTrigger value="upcoming" className="rounded-full px-4 text-xs font-black">
            {t("parent.upcoming")}
          </TabsTrigger>
          <TabsTrigger value="past" className="rounded-full px-4 text-xs font-black">
            {t("spec.past")}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {list.length === 0 ? (
        <div className="space-y-3">
          <EmptyState text={t("spec.noAppointments")} />
          <Link to="/parent/specialists">
            <Button className="h-12 w-full rounded-full font-black">
              <CalendarPlus className="me-2 h-4 w-4" />
              {t("parent.bookAppointment")}
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((appointment) => (
            <div key={appointment.id} className="lq-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-base font-black text-ink">
                    {appointment.child_name} · {appointment.specialist_name}
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-ink/55">
                    {formatDate(appointment.date, lang)} — {appointment.time} · {appointment.timezone || "Asia/Riyadh"}
                  </p>
                </div>
                <Badge className={`rounded-full text-[10px] font-black ${TONE[appointment.status] || "bg-muted text-ink/60"}`}>
                  {t(`status.${appointment.status}`)}
                </Badge>
              </div>
              {appointment.notes && <p className="mt-2 rounded-2xl bg-muted/60 px-3 py-2 text-xs leading-relaxed text-ink/65">{appointment.notes}</p>}
              {appointment.specialist_note && (
                <p className="mt-2 rounded-2xl bg-sky/10 px-3 py-2 text-xs leading-relaxed text-ink/70">
                  {t("spec.sessionNote")}: {appointment.specialist_note}
                </p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-bold text-ink/60">
                <Badge className="rounded-full bg-grape/10 text-[10px] font-black text-grape">
                  {appointment.session_mode === "online" ? t("spec.online") : t("spec.inPerson")}
                </Badge>
                <span className="font-black text-ink/70">
                  {appointment.price > 0 ? `${appointment.price} ${t("common.sar")}` : t("spec.free")}
                </span>
                {appointment.session_mode !== "online" && appointment.location && <span>· {appointment.location}</span>}
              </div>
              {appointment.status === "confirmed" && appointment.payment_status === "paid" && (
                <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-mint/15 px-3 py-1 text-[10px] font-black text-mint">
                  <Check className="h-3 w-3" /> {t("parent.paid")}
                </p>
              )}
              {appointment.status === "confirmed" && appointment.payment_status !== "paid" && appointment.price > 0 && (
                <div className="mt-2">
                  <p className="text-[11px] font-bold text-ink/50">{t("parent.payConfirmed")}</p>
                  <Button className="mt-1.5 h-10 rounded-full text-xs font-black" onClick={() => setPayTarget(appointment)}>
                    <CreditCard className="me-1.5 h-3.5 w-3.5" />
                    {t("parent.payNow")}
                  </Button>
                </div>
              )}
              {appointment.status !== "cancelled" && (
                <a
                  href={googleCalendarUrl(appointment, lang)}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex h-10 items-center rounded-full border border-input px-4 text-xs font-black text-ink/70"
                >
                  <CalendarPlus className="me-1.5 h-3.5 w-3.5" />
                  {t("spec.addToGoogle")}
                </a>
              )}
              {appointment.session_mode === "online" &&
                (appointment.meeting_link ? (
                  <a
                    href={appointment.meeting_link}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex h-10 items-center rounded-full bg-grape px-4 text-xs font-black text-white"
                  >
                    <Video className="me-1.5 h-3.5 w-3.5" />
                    {t("spec.joinSession")}
                  </a>
                ) : (
                  <p className="mt-2 text-[11px] font-bold text-ink/45">{t("spec.noLinkYet")}</p>
                ))}
              {tab === "upcoming" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button variant="outline" className="h-10 rounded-full text-xs font-black" onClick={() => requestChange(appointment)}>
                    <RefreshCcw className="me-1.5 h-3.5 w-3.5" />
                    {t("parent.requestChange")}
                  </Button>
                  <Button variant="ghost" className="h-10 rounded-full text-xs font-black text-destructive" onClick={() => cancel(appointment)}>
                    <XCircle className="me-1.5 h-3.5 w-3.5" />
                    {t("parent.cancelAppointment")}
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <AppointmentPaymentDialog
        appointment={payTarget}
        open={!!payTarget}
        onOpenChange={(value) => !value && setPayTarget(null)}
        onPaid={reload}
      />
    </div>
  );
}