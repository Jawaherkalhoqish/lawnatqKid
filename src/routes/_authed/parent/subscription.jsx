import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, Crown, Sparkles, Sun } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useRecords } from "@/hooks/useRecords";
import { useI18n, formatDate } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_authed/parent/subscription")({
  component: SubscriptionPage,
});

const PLANS = [
  { id: "trial", nameKey: "plan.trial", price: 0, days: 7, icon: Sparkles, tone: "from-[#F0F5F1] to-[#EFF5F4]" },
  { id: "monthly", nameKey: "plan.monthly", price: 29.99, days: 30, icon: Sun, tone: "from-[#FBF1EF] to-[#FAF4EC]" },
  { id: "yearly", nameKey: "plan.yearly", price: 299.99, days: 365, icon: Crown, tone: "from-[#F7F1F8] to-[#FBF1EF]" },
];

function SubscriptionPage() {
  const { t, lang } = useI18n();
  const { items, reload } = useRecords("Subscription", {}, { sort: "-created_date", limit: 1 });
  const current = items[0];
  const [pendingPlan, setPendingPlan] = useState(null);
  const [busy, setBusy] = useState(false);

  const expired = current?.end_date ? new Date(current.end_date).getTime() < Date.now() : false;

  useEffect(() => {
    if (current && expired && current.status !== "expired") {
      base44.entities.Subscription.update(current.id, { status: "expired" }).then(reload).catch(() => {});
    }
  }, [current, expired, reload]);

  async function activate() {
    if (!pendingPlan) return;
    setBusy(true);
    try {
      const me = await base44.auth.me();
      const start = new Date();
      const end = new Date(start.getTime() + pendingPlan.days * 24 * 60 * 60 * 1000);
      if (current) {
        await base44.entities.Subscription.update(current.id, {
          plan: pendingPlan.id,
          status: "active",
          start_date: start.toISOString(),
          end_date: end.toISOString(),
          amount: pendingPlan.price,
          simulated: true,
        });
      } else {
        await base44.entities.Subscription.create({
          parent_id: me.id,
          plan: pendingPlan.id,
          status: "active",
          start_date: start.toISOString(),
          end_date: end.toISOString(),
          amount: pendingPlan.price,
          simulated: true,
        });
      }
      toast.success(t("parent.paySuccess"));
      setPendingPlan(null);
      reload();
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="lq-card bg-gradient-to-br from-[#F3E9FF] via-white to-[#EAF6FF] p-6">
        <p className="text-xs font-black text-ink/45">{t("parent.plan")}</p>
        <p className="mt-1 font-display text-2xl font-black text-ink">
          {current ? t(PLANS.find((p) => p.id === current.plan)?.nameKey || "plan.trial") : "—"}
        </p>
        {current && (
          <div className="mt-2 space-y-1 text-xs font-bold text-ink/60">
            <p>
              {current.plan === "trial" ? t("parent.trialEnds") : t("parent.activeUntil")}: {formatDate(current.end_date, lang)}
            </p>
            <p>
              {formatDate(current.start_date, lang)} → {formatDate(current.end_date, lang)}
            </p>
            <p className="text-ink/45">
              {t(`status.${expired ? "expired" : current.status}`)} · {current.simulated ? t("plan.note") : ""}
            </p>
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
            <Button className="mt-4 h-11 w-full rounded-full font-black" onClick={() => setPendingPlan(plan)}>
              {t("plan.choose")}
            </Button>
          </div>
        ))}
      </div>

      <p className="text-center text-[11px] font-bold text-ink/40">{t("plan.note")}</p>

      <Dialog open={!!pendingPlan} onOpenChange={(value) => !value && setPendingPlan(null)}>
        <DialogContent className="rounded-3xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{pendingPlan ? t(pendingPlan.nameKey) : ""}</DialogTitle>
            <DialogDescription className="text-xs font-bold leading-relaxed text-ink/55">
              {t("parent.simulateNote")}
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-2xl bg-muted/70 p-4 text-center">
            <p className="font-display text-3xl font-black text-ink">
              {pendingPlan?.id === "trial" ? t("plan.trialPrice") : `${pendingPlan?.price} ${t("common.sar")}`}
            </p>
            <p className="mt-1 text-[11px] font-bold text-ink/45">{t("plan.note")}</p>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" className="h-11 rounded-full font-bold" onClick={() => setPendingPlan(null)}>
              {t("common.cancel")}
            </Button>
            <Button className="h-11 rounded-full font-black" onClick={activate} disabled={busy}>
              {t("parent.applePay")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}