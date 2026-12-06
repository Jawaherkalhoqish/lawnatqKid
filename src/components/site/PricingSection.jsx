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

const FEATURES = ["plan.f1", "plan.f2", "plan.f3"];

export function PricingSection({ compact = false, headingAs = "h2" }) {
  const { t } = useI18n();

  const plans = [
    {
      id: "trial",
      name: t("plan.trial"),
      price: t("plan.trialPrice"),
      desc: t("plan.trialDesc"),
      icon: Sparkles,
      tint: "from-[#F1FBF7] to-white",
      accent: "bg-mint/15 text-[#0f9b78]",
      cta: "bg-white text-ink ring-1 ring-ink/10 hover:ring-grape/40",
      tag: t("plan.trialTag"),
    },
    {
      id: "monthly",
      name: t("plan.monthly"),
      price: t("plan.monthlyPrice"),
      desc: t("plan.monthlyDesc"),
      icon: Sun,
      tint: "from-[#F7F1FF] to-white",
      accent: "bg-grape/12 text-grape",
      cta: "bg-white text-ink ring-1 ring-ink/10 hover:ring-grape/40",
      tag: null,
    },
    {
      id: "yearly",
      name: t("plan.yearly"),
      price: t("plan.yearlyPrice"),
      desc: t("plan.yearlyDesc"),
      icon: Crown,
      tint: "from-[#FFF3F6] to-white",
      accent: "bg-coral/12 text-coral",
      cta: "bg-grape text-white hover:bg-[#7a3ef0]",
      featured: true,
      tag: t("plan.save"),
    },
  ];

  return (
    <section className="relative py-14" id="plans">
      <div className="lq-section">
        {!compact && (
          <SectionHeading
            as={headingAs}
            eyebrow={t("nav.pricing")}
            title={t("sec.pricingTitle")}
            subtitle={t("sec.pricingSub")}
          />
        )}
        <div className="grid items-stretch gap-5 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={cn(
                "lq-card lq-card-hover flex h-full flex-col bg-gradient-to-b p-6",
                plan.tint,
                plan.featured && "ring-1 ring-grape/25",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={cn("grid h-11 w-11 place-items-center rounded-2xl", plan.accent)}>
                  <plan.icon className="h-5 w-5" />
                </span>
                {plan.featured && (
                  <span className="rounded-full bg-white px-3 py-1 text-[11px] font-black text-grape ring-1 ring-grape/20">
                    {t("plan.popular")}
                  </span>
                )}
              </div>

              <h3 className="mt-4 text-xl font-black text-ink">{plan.name}</h3>
              <p className="mt-2 font-display text-3xl font-black leading-tight text-ink">{plan.price}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink/60">{plan.desc}</p>

              <ul className="mt-5 flex-1 space-y-2">
                {FEATURES.map((key) => (
                  <li key={key} className="flex items-start gap-2 text-sm font-bold leading-relaxed text-ink/65">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
                    {t(key)}
                  </li>
                ))}
              </ul>

              {plan.tag && (
                <p className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-black text-ink/55">
                  {plan.tag}
                </p>
              )}

              <Link
                to="/parent/subscription"
                search={{ plan: plan.id }}
                className={cn(
                  "mt-5 flex h-12 items-center justify-center rounded-full text-sm font-black transition",
                  plan.cta,
                )}
              >
                {t("plan.choose")}
              </Link>
            </div>
          ))}
        </div>
        <p className="mt-5 text-center text-xs font-bold text-ink/45">{t("plan.note")}</p>
      </div>
    </section>
  );
}