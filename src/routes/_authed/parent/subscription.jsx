import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Apple, Check, CreditCard, Crown, Loader2, Sparkles, Sun } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useRecords } from "@/hooks/useRecords";
import { useI18n, formatDate } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_authed/parent/subscription")({
  validateSearch: (search) => ({ plan: typeof search.plan === "string" ? search.plan : undefined }),
  component: SubscriptionPage,
});

const PLANS = [
  { id: "trial", nameKey: "plan.trial", price: 0, days: 7, icon: Sparkles, tone: "from-[#EAFBF6] to-[#EAF6FF]" },
  { id: "monthly", nameKey: "plan.monthly", price: 29.99, days: 30, icon: Sun, tone: "from-[#FFF8E5] to-[#FFF0F4]" },
  { id: "yearly", nameKey: "plan.yearly", price: 299.99, days: 365, icon: Crown, tone: "from-[#F3E9FF] to-[#FFE9F1]" },
];

function SubscriptionPage() {
  const { t, lang } = useI18n();
  const { plan: planParam } = Route.useSearch();
  const { items, reload } = useRecords("Subscription", {}, { sort: "-created_date", limit: 1 });
  const current = items[0];
  const [pendingPlan, setPendingPlan] = useState(null);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState("pay");
  const [card, setCard] = useState({ name: "", number: "", expiry: "", cvc: "" });

  const expired = current?.end_date ? new Date(current.end_date).getTime() < Date.now() : false;

  useEffect(() => {
    if (current && expired && current.status !== "expired") {
      base44.entities.Subscription.update(current.id, { status: "expired" }).then(reload).catch(() => {});
    }
  }, [current, expired, reload]);

  // Arriving from the plans section on the public site opens that plan straight away.
  useEffect(() => {
    const match = PLANS.find((plan) => plan.id === planParam);
    if (!match) return;
    if (match.price === 0) return;
    setPendingPlan(match);
  }, [planParam]);

  function isCurrentPlan(plan) {
    return Boolean(current && current.plan === plan.id && current.status === "active" && !expired);
  }

  async function saveSubscription(plan) {
    const me = await base44.auth.me();
    const start = new Date();
    const end = new Date(start.getTime() + plan.days * 24 * 60 * 60 * 1000);
    const payload = {
      plan: plan.id,
      status: "active",
      start_date: start.toISOString(),
      end_date: end.toISOString(),
      amount: plan.price,
    };
    if (current) {
      await base44.entities.Subscription.update(current.id, payload);
    } else {
      await base44.entities.Subscription.create({ ...payload, parent_id: me.id });
    }
  }

  async function startTrial() {
    setBusy(true);
    try {
      await saveSubscription(PLANS[0]);
      toast.success(t("plan.trialStarted"));
      reload();
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  async function payNow() {
    if (!pendingPlan) return;
    setBusy(true);
    try {
      await saveSubscription(pendingPlan);
      setStep("done");
      reload();
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  function choosePlan(plan) {
    if (isCurrentPlan(plan)) return;
    if (plan.price === 0) {
      startTrial();
      return;
    }
    setPendingPlan(plan);
  }

  return (
    <div className="space-y-5">
      <div className="lq-card bg-gradient-to-br from-[#F3E9FF] via-white to-[#EAF6FF] p-6">
        <p className="text-xs font-black text-ink/45">{t("parent.plan")}</p>
        <p className="mt-1 font-display text-2xl font-black text-ink">
          {current ? t(PLANS.find((plan) => plan.id === current.plan)?.nameKey || "plan.trial") : "—"}
        </p>
        {current && (
          <div className="mt-2 space-y-1 text-xs font-bold text-ink/60">
            <p>
              {current.plan === "trial" ? t("parent.trialEnds") : t("parent.activeUntil")}: {formatDate(current.end_date, lang)}
            </p>
            <p>
              {formatDate(current.start_date, lang)} → {formatDate(current.end_date, lang)}
            </p>
            <p className="text-ink/45">{t(`status.${expired ? "expired" : current.status}`)}</p>
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {PLANS.map((plan) => (
          <div key={plan.id} className={`lq-card bg-gradient-to-br ${plan.tone} p-5`}>
            <span className="mb-3 grid h-11 w-11 place-items-center rounded-2xl bg-white text-grape">
              <plan.icon className="h-5 w-5" />
            </span>
            <h3 className="text-base font-black text-ink">{t(plan.nameKey)}</h3>
            <p className="mt-1 font-display text-xl font-black text-grape">
              {plan.id === "trial" ? t("plan.trialPrice") : `${plan.price} ${t("common.sar")}`}
            </p>
            {plan.id === "yearly" && (
              <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-1 text-[10px] font-black text-mint">
                <Check className="h-3 w-3" /> {t("plan.save")}
              </p>
            )}
            <Button
              className="mt-4 h-11 w-full rounded-full font-black"
              variant={isCurrentPlan(plan) ? "outline" : "default"}
              disabled={isCurrentPlan(plan) || busy}
              onClick={() => choosePlan(plan)}
            >
              {isCurrentPlan(plan) ? t("plan.current") : plan.id === "trial" ? t("plan.startTrial") : t("plan.choose")}
            </Button>
          </div>
        ))}
      </div>

      <p className="text-center text-[11px] font-bold text-ink/40">{t("plan.note")}</p>

      <Dialog
        open={!!pendingPlan}
        onOpenChange={(value) => {
          if (!value) {
            setPendingPlan(null);
            setStep("pay");
          }
        }}
      >
        <DialogContent className="rounded-3xl sm:max-w-md">
          {step === "done" ? (
            <div className="py-3 text-center">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-mint/15 text-[#0f9b78]">
                <Check className="h-8 w-8" strokeWidth={2.4} />
              </span>
              <h3 className="mt-4 text-2xl font-black text-ink">{t("plan.thanks")}</h3>
              <p className="mt-2 text-sm font-bold leading-relaxed text-ink/60">
                {t("plan.selected")} · {pendingPlan ? t(pendingPlan.nameKey) : ""}
              </p>
              <Button
                className="mt-6 h-11 w-full rounded-full font-black"
                onClick={() => {
                  setPendingPlan(null);
                  setStep("pay");
                }}
              >
                {t("plan.gotIt")}
              </Button>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>{t("plan.checkoutTitle")}</DialogTitle>
                <DialogDescription className="text-xs font-bold leading-relaxed text-ink/55">
                  {t("plan.securePay")}
                </DialogDescription>
              </DialogHeader>

              <div className="rounded-2xl bg-muted/70 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-black text-ink">{pendingPlan ? t(pendingPlan.nameKey) : ""}</p>
                  <p className="font-display text-xl font-black text-ink">
                    {pendingPlan ? `${pendingPlan.price} ${t("common.sar")}` : ""}
                  </p>
                </div>
              </div>

              <p className="text-xs font-black text-ink/60">{t("plan.payment")}</p>

              <button
                type="button"
                onClick={payNow}
                disabled={busy}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-black text-base font-black text-white transition hover:bg-black/90 disabled:opacity-60"
              >
                {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Apple className="h-5 w-5" />}
                Pay
              </button>

              <div className="flex items-center gap-3">
                <span className="h-px flex-1 bg-border" />
                <span className="text-[11px] font-black text-ink/40">{t("plan.or")}</span>
                <span className="h-px flex-1 bg-border" />
              </div>

              <div className="space-y-3">
                <p className="text-xs font-black text-ink/60">{t("plan.cardTitle")}</p>
                <Input
                  value={card.name}
                  onChange={(event) => setCard((prev) => ({ ...prev, name: event.target.value }))}
                  placeholder={t("plan.cardName")}
                  className="lq-input"
                />
                <Input
                  value={card.number}
                  onChange={(event) =>
                    setCard((prev) => ({
                      ...prev,
                      number: event.target.value
                        .replace(/\D/g, "")
                        .slice(0, 16)
                        .replace(/(.{4})/g, "$1 ")
                        .trim(),
                    }))
                  }
                  placeholder="0000 0000 0000 0000"
                  dir="ltr"
                  inputMode="numeric"
                  className="lq-input"
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    value={card.expiry}
                    onChange={(event) => {
                      const digits = event.target.value.replace(/\D/g, "").slice(0, 4);
                      setCard((prev) => ({
                        ...prev,
                        expiry: digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits,
                      }));
                    }}
                    placeholder="MM/YY"
                    dir="ltr"
                    inputMode="numeric"
                    className="lq-input"
                  />
                  <Input
                    value={card.cvc}
                    onChange={(event) =>
                      setCard((prev) => ({ ...prev, cvc: event.target.value.replace(/\D/g, "").slice(0, 4) }))
                    }
                    placeholder={t("plan.cardCvc")}
                    dir="ltr"
                    inputMode="numeric"
                    className="lq-input"
                  />
                </div>
                <Button onClick={payNow} disabled={busy} className="h-12 w-full rounded-full font-black">
                  {busy ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <CreditCard className="me-2 h-4 w-4" />}
                  {t("plan.payNow")}
                </Button>
              </div>

              <p className="text-center text-[11px] font-bold text-ink/40">{t("plan.demoNote")}</p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}