import { useEffect, useRef, useState } from "react";
import { DoorOpen, HeartHandshake, Palette, Sparkles, UserPlus, UserRoundPlus } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";
import { cn } from "@/lib/utils";

const STEPS = [
  { n: 1, icon: UserPlus, tone: "bg-grape/12 text-grape", glow: "rgba(138,79,255,0.45)" },
  { n: 2, icon: UserRoundPlus, tone: "bg-coral/12 text-coral", glow: "rgba(255,107,139,0.42)" },
  { n: 3, icon: DoorOpen, tone: "bg-sky/15 text-sky", glow: "rgba(56,189,248,0.42)" },
  { n: 4, icon: Palette, tone: "bg-sun/20 text-[#a97a00]", glow: "rgba(255,184,0,0.4)" },
  { n: 5, icon: Sparkles, tone: "bg-mint/15 text-[#0f9b78]", glow: "rgba(0,200,150,0.4)" },
  { n: 6, icon: HeartHandshake, tone: "bg-[#A052FF]/12 text-[#A052FF]", glow: "rgba(160,82,255,0.42)" },
];

export function HowItWorks() {
  const { t } = useI18n();
  const sectionRef = useRef(null);
  const [shown, setShown] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="how" ref={sectionRef} className="relative overflow-hidden py-12">
      <div className="lq-aura opacity-25" aria-hidden="true" />
      <div className="lq-section relative">
        <SectionHeading eyebrow="01 → 06" title={t("sec.howTitle")} subtitle={t("sec.howSub")} />

        <div
          className="lq-no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:-mx-0 sm:px-0 lg:overflow-visible"
          role="list"
        >
          {STEPS.map((step, index) => {
            const isActive = active === index;
            return (
              <button
                key={step.n}
                type="button"
                role="listitem"
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onClick={() => setActive(index)}
                style={{
                  transitionDelay: shown ? `${index * 80}ms` : "0ms",
                  boxShadow: isActive ? `0 24px 46px -24px ${step.glow}` : undefined,
                }}
                className={cn(
                  "lq-card group relative w-[240px] shrink-0 snap-start p-5 text-start transition-all duration-500 ease-out sm:w-[260px] lg:w-auto lg:min-w-0 lg:flex-1",
                  shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0",
                  isActive
                    ? "z-10 scale-[1.03] bg-white ring-2 ring-grape/25"
                    : "bg-white/70 hover:bg-white",
                )}
              >
                <span
                  className={cn(
                    "mb-4 grid h-14 w-14 place-items-center rounded-3xl transition duration-500",
                    step.tone,
                    isActive ? "scale-105" : "",
                  )}
                >
                  <step.icon className="h-7 w-7" strokeWidth={1.8} />
                </span>
                <p className="text-[15px] font-black leading-relaxed text-ink/80">{t(`how.${step.n}`)}</p>
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-4 block h-1 w-10 rounded-full transition-all duration-500",
                    isActive ? "w-16 bg-grape/50" : "bg-grape/15",
                  )}
                />
              </button>
            );
          })}
        </div>

        <p className="mt-1 text-center text-[11px] font-bold text-ink/35 lg:hidden">
          {t("common.next")} ←→
        </p>
      </div>
    </section>
  );
}