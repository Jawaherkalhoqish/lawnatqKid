import { Link } from "@tanstack/react-router";
import { Check, Crown, Sparkles, Sun } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";
import { cn } from "@/lib/utils";

export const PLANS = {
  trial: { price: 0, days: 7 },
  monthly: { price: 29.99, days: 30 },
  yearly: { price: 299.99, days: 365 },
};

export function PricingSection({ compact = false }) {
  const { t } = useI18n();

  const plans = [
    {
      id: "trial",
      name: t("plan.trial"),
      price: t("plan.trialPrice"),
      desc: t("plan.trialDesc"),
      icon: Sparkles,
      card: "bg-[#F0F5F1]",
      iconTone: "bg-mint",
      priceTone: "text-mint",
    },
    {
      id: "monthly",
      name: t("plan.monthly"),
      price: t("plan.monthlyPrice"),
      desc: t("plan.monthlyDesc"),
      icon: Sun,
      card: "bg-[#FBF1EF]",
      iconTone: "bg-coral",
      priceTone: "text-coral",
    },
    {
      id: "yearly",
      name: t("plan.yearly"),
      price: t("plan.yearlyPrice"),
      desc: t("plan.yearlyDesc"),
      icon: Crown,
      card: "bg-[#F7F1F8]",
      iconTone: "bg-grape",
      priceTone: "text-grape",
      featured: true,
    },
  ];

  return (
    <section className="relative py-10" id="plans">
      <div className="lq-section">
        {!compact && (
          <SectionHeading eyebrow={t("nav.pricing")} title={t("sec.pricingTitle")} subtitle={t("sec.pricingSub")} />
        )}
        <div className="grid items-stretch gap-5 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={cn(
                "lq-card lq-card-hover relative flex h-full flex-col p-7",
                plan.card,
                plan.featured && "ring-1 ring-grape/30",
              )}
            >
              {plan.featured && (
                <span className="absolute end-4 top-4 rounded-full bg-grape px-3 py-1 text-[11px] font-black text-white">
                  {t("plan.popular")}
                </span>
              )}
              <span className={cn("mb-5 grid h-11 w-11 place-items-center rounded-2xl text-white", plan.iconTone)}>
                <plan.icon className="h-5 w-5" />
              </span>
              <h3 className="text-lg font-black text-ink">{plan.name}</h3>
              <p className={cn("mt-2 font-display text-2xl font-black", plan.priceTone)}>{plan.price}</p>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ink/60">{plan.desc}</p>
              {plan.id === "yearly" ? (
                <p className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-xs font-black text-mint">
                  <Check className="h-3.5 w-3.5" />
                  {t("plan.save")}
                </p>
              ) : (
                <span className="mt-4 h-[30px]" aria-hidden="true" />
              )}
              <Link
                to="/register"
                className={cn(
                  "mt-5 flex h-12 items-center justify-center rounded-full text-sm font-black transition",
                  plan.featured
                    ? "bg-grape text-white hover:bg-grape/90"
                    : "bg-white text-ink/75 shadow-sm hover:text-grape",
                )}
              >
                {t("plan.choose")}
              </Link>
            </div>
          ))}
        </div>
        <p className="mt-4 text-center text-xs font-bold text-ink/45">{t("plan.note")}</p>
      </div>
    </section>
  );
}