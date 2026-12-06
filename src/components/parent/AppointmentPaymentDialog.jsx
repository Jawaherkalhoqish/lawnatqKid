import { useEffect, useState } from "react";
import { Apple, Check, CreditCard, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { payAppointment } from "@/lib/server-fns";
import { useI18n, formatDate } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

// Payment is only offered after the specialist confirms the appointment.
export function AppointmentPaymentDialog({ appointment, open, onOpenChange, onPaid }) {
  const { t, lang } = useI18n();
  const payNow = useServerFn(payAppointment);
  const [step, setStep] = useState("pay");
  const [busy, setBusy] = useState(false);
  const [card, setCard] = useState({ name: "", number: "", expiry: "", cvc: "" });

  useEffect(() => {
    if (open) {
      setStep("pay");
      setBusy(false);
      setCard({ name: "", number: "", expiry: "", cvc: "" });
    }
  }, [open]);

  async function pay() {
    if (!appointment || busy) return;
    setBusy(true);
    try {
      const result = await payNow({ data: { appointment_id: appointment.id } });
      if (!result?.ok) {
        toast.error(
          result?.reason === "not_confirmed"
            ? lang === "ar"
              ? "الموعد لم يُؤكَّد بعد من المختص."
              : "The appointment is not confirmed yet."
            : t("common.error"),
        );
        return;
      }
      setStep("done");
      toast.success(lang === "ar" ? "تم الدفع بنجاح" : "Payment successful");
      onPaid?.();
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl sm:max-w-md">
        {step === "done" ? (
          <div className="py-3 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-mint/15 text-[#0f9b78]">
              <Check className="h-8 w-8" strokeWidth={2.4} />
            </span>
            <h3 className="mt-4 text-2xl font-black text-ink">{lang === "ar" ? "تم الدفع بنجاح" : "Payment successful"}</h3>
            <p className="mt-2 text-sm font-bold leading-relaxed text-ink/60">
              {appointment?.child_name} · {appointment?.specialist_name}
            </p>
            <p className="mt-1 text-xs font-bold text-ink/45">
              {formatDate(appointment?.date, lang)} — {appointment?.time}
            </p>
            <Button className="mt-6 h-11 w-full rounded-full font-black" onClick={() => onOpenChange(false)}>
              {t("plan.gotIt")}
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>{t("parent.payTitle")}</DialogTitle>
              <DialogDescription className="text-xs font-bold leading-relaxed text-ink/55">
                {t("plan.securePay")}
              </DialogDescription>
            </DialogHeader>

            <div className="rounded-2xl bg-muted/70 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-black text-ink">
                  {appointment?.child_name} · {appointment?.specialist_name}
                </p>
                <p className="font-display text-xl font-black text-ink">
                  {appointment?.price > 0 ? `${appointment.price} ${t("common.sar")}` : t("spec.free")}
                </p>
              </div>
              <p className="mt-1 text-[11px] font-bold text-ink/45">
                {formatDate(appointment?.date, lang)} — {appointment?.time}
              </p>
            </div>

            <button
              type="button"
              onClick={pay}
              disabled={busy}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink text-sm font-black text-white transition hover:bg-ink/90 disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Apple className="h-4 w-4" />}
              {t("plan.applePay")}
            </button>

            <p className="text-center text-[11px] font-bold text-ink/40">{t("plan.cardTitle")}</p>

            <div className="space-y-2">
              <Input value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} placeholder={t("plan.cardName")} className="lq-input" />
              <Input
                value={card.number}
                onChange={(e) => setCard({ ...card, number: e.target.value.replace(/[^\d ]/g, "").slice(0, 19) })}
                placeholder="0000 0000 0000 0000"
                dir="ltr"
                className="lq-input"
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  value={card.expiry}
                  onChange={(e) => setCard({ ...card, expiry: e.target.value.slice(0, 5) })}
                  placeholder="MM/YY"
                  dir="ltr"
                  className="lq-input"
                />
                <Input
                  value={card.cvc}
                  onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, "").slice(0, 4) })}
                  placeholder="CVC"
                  dir="ltr"
                  className="lq-input"
                />
              </div>
              <Button onClick={pay} disabled={busy} className="h-12 w-full rounded-full font-black">
                {busy ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <CreditCard className="me-2 h-4 w-4" />}
                {t("parent.payNow")}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}