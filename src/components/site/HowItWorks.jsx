import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, DoorOpen, HeartHandshake, Palette, Sparkles, UserPlus, UserRoundPlus } from "lucide-react";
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
  const { t, isRTL } = useI18n();
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [shown, setShown] = useState(false);
  const [active, setActive] = useState(0);

  const scrollSteps = (direction) => {
    const node = trackRef.current;
    if (!node) return;
    node.scrollBy({ left: (isRTL ? -1 : 1) * direction * 290, behavior: "smooth" });
  };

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
      { threshold: 0.12 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="how" ref={sectionRef} className="relative overflow-hidden py-14">
      <div className="lq-aura opacity-25" aria-hidden="true" />
      <div className="lq-section relative">
        <SectionHeading title={t("sec.howTitle")} subtitle={t("sec.howSub")} />

        <div className="mb-4 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => scrollSteps(-1)}
            aria-label={t("common.prev")}
            className="grid h-11 w-11 place-items-center rounded-full border border-border bg-white text-ink/60 transition hover:border-grape/40 hover:text-grape"
          >
            {isRTL ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={() => scrollSteps(1)}
            aria-label={t("common.next")}
            className="grid h-11 w-11 place-items-center rounded-full border border-border bg-white text-ink/60 transition hover:border-grape/40 hover:text-grape"
          >
            {isRTL ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
          </button>
        </div>

        <div className="relative">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-[86px] hidden h-px bg-gradient-to-r from-transparent via-grape/30 to-transparent lg:block"
          />

          <div
            ref={trackRef}
            className="lq-no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:mx-0 sm:px-0"
          >
            {STEPS.map((step, index) => {
              const isActive = active === index;
              return (
                <article
                  key={step.n}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => setActive(index)}
                  style={{
                    transitionDelay: shown ? `${index * 70}ms` : "0ms",
                    boxShadow: isActive ? `0 26px 50px -26px ${step.glow}` : undefined,
                  }}
                  className={cn(
                    "lq-card group relative w-[250px] shrink-0 snap-start p-5 text-start transition-all duration-500 ease-out sm:w-[270px]",
                    shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0",
                    isActive ? "z-10 scale-[1.03] bg-white ring-2 ring-grape/20" : "bg-white/75 hover:bg-white",
                  )}
                >
                  <span
                    className={cn(
                      "mb-4 grid h-14 w-14 place-items-center rounded-3xl transition duration-500",
                      step.tone,
                      isActive && "scale-105",
                    )}
                  >
                    <step.icon className="h-7 w-7" strokeWidth={1.8} />
                  </span>
                  <h3 className="text-base font-black text-ink">{t(`how.${step.n}`)}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink/60">{t(`how.${step.n}d`)}</p>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-4 block h-1 rounded-full transition-all duration-500",
                      isActive ? "w-16 bg-grape/50" : "w-10 bg-grape/15",
                    )}
                  />
                </article>
              );
            })}
          </div>
        </div>

        <p className="mt-1 text-center text-[11px] font-bold text-ink/35 lg:hidden">
          {t("common.next")} ←→
        </p>
      </div>
    </section>
  );
}