import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, Crown, Loader2, Lock, Sparkles, Sun } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useRecords } from "@/hooks/useRecords";
import { useI18n, formatDate } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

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
  const [paypalPending, setPaypalPending] = useState(false);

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

  function choosePlan(plan) {
    if (isCurrentPlan(plan)) return;
    if (plan.price === 0) {
      startTrial();
      return;
    }
    setPaypalPending(false);
    setPendingPlan(plan);
  }

  async function payWithPaypal() {
    // The PayPal checkout is connected from the payment setup; until that
    // connection is active the plan is not activated and nothing is charged.
    setPaypalPending(true);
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

      <Dialog open={!!pendingPlan} onOpenChange={(value) => !value && setPendingPlan(null)}>
        <DialogContent className="rounded-3xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("plan.checkoutTitle")}</DialogTitle>
            <DialogDescription className="text-xs font-bold leading-relaxed text-ink/55">
              {t("plan.securePay")}
            </DialogDescription>
          </DialogHeader>

          <div className="rounded-2xl bg-muted/70 p-4">
            <p className="text-[11px] font-black text-ink/45">{t("plan.summary")}</p>
            <div className="mt-2 flex items-center justify-between gap-3">
              <p className="text-sm font-black text-ink">{pendingPlan ? t(pendingPlan.nameKey) : ""}</p>
              <p className="font-display text-xl font-black text-ink">
                {pendingPlan ? `${pendingPlan.price} ${t("common.sar")}` : ""}
              </p>
            </div>
            <p className="mt-3 text-[11px] font-black text-ink/45">{t("plan.payment")}</p>
            <p className="mt-1 text-sm font-black text-[#003087]">PayPal</p>
          </div>

          {paypalPending && (
            <p className="rounded-2xl bg-sun/15 px-4 py-3 text-xs font-bold leading-relaxed text-ink/70">
              {t("plan.paypalSoon")}
            </p>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" className="h-11 rounded-full font-bold" onClick={() => setPendingPlan(null)}>
              {t("common.cancel")}
            </Button>
            <Button className="h-11 rounded-full font-black" onClick={payWithPaypal} disabled={busy}>
              {busy ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <Lock className="me-2 h-4 w-4" />}
              {t("plan.payWithPaypal")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}