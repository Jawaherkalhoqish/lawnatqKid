import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { CalendarPlus, Check, CheckCircle2, Video, X } from "lucide-react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { listMyAppointments, syncAppointmentToGoogle, updateMyAppointment } from "@/lib/server-fns";
import { useI18n, formatDate } from "@/lib/i18n";
import { googleCalendarUrl } from "@/lib/calendar";
import { EmptyState } from "@/components/dashboard/Panels";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/_authed/specialist/appointments")({
  component: SpecialistAppointments,
});

const TONE = {
  pending: "bg-sun/20 text-[#8a6400]",
  confirmed: "bg-mint/15 text-mint",
  completed: "bg-sky/15 text-sky",
  cancelled: "bg-destructive/10 text-destructive",
  reschedule_requested: "bg-grape/15 text-grape",
};

function SpecialistAppointments() {
  const { t, lang } = useI18n();
  const [tab, setTab] = useState("upcoming");
  const fetchAppointments = useServerFn(listMyAppointments);
  const saveAppointment = useServerFn(updateMyAppointment);
  const [items, setItems] = useState([]);
  const [noteDraft, setNoteDraft] = useState({});
  const [linkDraft, setLinkDraft] = useState({});

  const reload = useCallback(async () => {
    try {
      setItems(await fetchAppointments());
    } catch {
      setItems([]);
    }
  }, [fetchAppointments]);

  useEffect(() => {
    reload().catch(() => null);
  }, [reload]);

  const today = new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const upcoming = items.filter((item) => item.date >= today && item.status !== "cancelled");
  const past = items.filter((item) => item.date < today || item.status === "cancelled");
  const list = tab === "upcoming" ? upcoming : past;

  async function setStatus(appointment, status) {
    try {
      const result = await saveAppointment({ data: { id: appointment.id, status } });
      if (!result?.ok) {
        toast.error(t("common.error"));
        return;
      }
      toast.success(t("common.saved"));
      await reload();
    } catch (error) {
      toast.error(error?.message || t("common.error"));
    }
  }

  async function pushToGoogle(appointment) {
    try {
      const result = await syncAppointmentToGoogle({ data: { appointment_id: appointment.id } });
      if (result?.ok) {
        toast.success(t("spec.googleSynced"));
        reload();
        return;
      }
      toast.error(
        result?.reason === "not_connected"
          ? lang === "ar"
            ? "لم يُربط تقويم جوجل بعد."
            : "Google Calendar is not connected yet."
          : t("common.error"),
      );
    } catch (error) {
      toast.error(error?.message || t("common.error"));
    }
  }

  async function saveLink(appointment) {
    const link = (linkDraft[appointment.id] ?? appointment.meeting_link ?? "").trim();
    if (!link) return;
    try {
      const result = await saveAppointment({ data: { id: appointment.id, meeting_link: link } });
      if (!result?.ok) {
        toast.error(t("common.error"));
        return;
      }
      setLinkDraft((prev) => ({ ...prev, [appointment.id]: "" }));
      toast.success(t("common.saved"));
      await reload();
    } catch (error) {
      toast.error(error?.message || t("common.error"));
    }
  }

  async function saveNote(appointment) {
    const content = (noteDraft[appointment.id] || "").trim();
    if (!content) return;
    try {
      const result = await saveAppointment({ data: { id: appointment.id, specialist_note: content } });
      if (!result?.ok) {
        toast.error(t("common.error"));
        return;
      }
      setNoteDraft((prev) => ({ ...prev, [appointment.id]: "" }));
      toast.success(t("common.saved"));
      await reload();
    } catch (error) {
      toast.error(error?.message || t("common.error"));
    }
  }

  return (
    <div className="space-y-5">
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="rounded-full bg-muted p-1">
          <TabsTrigger value="upcoming" className="rounded-full px-4 text-xs font-black">
            {t("spec.upcoming")}
          </TabsTrigger>
          <TabsTrigger value="past" className="rounded-full px-4 text-xs font-black">
            {t("spec.past")}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {list.length === 0 ? (
        <EmptyState text={t("spec.noAppointments")} />
      ) : (
        <div className="space-y-3">
          {list.map((appointment) => (
            <div key={appointment.id} className="lq-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-base font-black text-ink">
                    {appointment.child_name} · {appointment.parent_name}
                  </p>
                  <p className="text-xs font-bold text-ink/55">
                    {formatDate(appointment.date, lang)} — {appointment.time} · {appointment.timezone || "Asia/Riyadh"}
                  </p>
                </div>
                <Badge className={`rounded-full text-[10px] font-black ${TONE[appointment.status] || "bg-muted text-ink/60"}`}>
                  {t(`status.${appointment.status}`)}
                </Badge>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-bold text-ink/60">
                <Badge className="rounded-full bg-grape/10 text-[10px] font-black text-grape">
                  {appointment.session_mode === "online" ? t("spec.online") : t("spec.inPerson")}
                </Badge>
                <span className="font-black text-ink/70">
                  {appointment.price > 0 ? `${appointment.price} ${t("common.sar")}` : t("spec.free")}
                </span>
                {appointment.session_mode !== "online" && appointment.location && <span>· {appointment.location}</span>}
                {appointment.payment_status === "paid" && (
                  <Badge className="rounded-full bg-mint/15 text-[10px] font-black text-mint">
                    {t("spec.paymentReceived")}
                  </Badge>
                )}
              </div>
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

              {appointment.notes && (
                <p className="mt-2 rounded-2xl bg-muted/60 px-3 py-2 text-xs leading-relaxed text-ink/65">{appointment.notes}</p>
              )}

              {appointment.session_mode === "online" && (
                <div className="mt-3">
                  <Input
                    value={linkDraft[appointment.id] ?? appointment.meeting_link ?? ""}
                    onChange={(e) => setLinkDraft((prev) => ({ ...prev, [appointment.id]: e.target.value }))}
                    placeholder="https://meet.google.com/..."
                    dir="ltr"
                    className="lq-input"
                  />
                  <Button variant="ghost" className="mt-2 h-9 rounded-full text-xs font-black" onClick={() => saveLink(appointment)}>
                    <Video className="me-1.5 h-3.5 w-3.5" />
                    {t("spec.sendLink")}
                  </Button>
                </div>
              )}

              {tab === "upcoming" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {appointment.status === "pending" && (
                    <>
                      <Button className="h-10 rounded-full text-xs font-black" onClick={() => setStatus(appointment, "confirmed")}>
                        <Check className="me-1.5 h-3.5 w-3.5" />
                        {t("spec.accept")}
                      </Button>
                      <Button variant="outline" className="h-10 rounded-full text-xs font-black text-destructive" onClick={() => setStatus(appointment, "cancelled")}>
                        <X className="me-1.5 h-3.5 w-3.5" />
                        {t("spec.reject")}
                      </Button>
                    </>
                  )}
                  {["confirmed", "reschedule_requested"].includes(appointment.status) && (
                    <Button className="h-10 rounded-full text-xs font-black" onClick={() => setStatus(appointment, "completed")}>
                      <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
                      {t("spec.complete")}
                    </Button>
                  )}
                </div>
              )}

              <div className="mt-3">
                <Textarea
                  value={noteDraft[appointment.id] ?? appointment.specialist_note ?? ""}
                  onChange={(e) => setNoteDraft((prev) => ({ ...prev, [appointment.id]: e.target.value }))}
                  placeholder={t("spec.sessionNote")}
                  rows={2}
                  className="rounded-2xl"
                  maxLength={1000}
                />
                <Button variant="ghost" className="mt-2 h-9 rounded-full text-xs font-black" onClick={() => saveNote(appointment)}>
                  {t("common.save")}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}