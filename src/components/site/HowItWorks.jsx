import { useEffect, useRef, useState } from "react";
import { HeartHandshake, Palette, UserPlus } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";
import { cn } from "@/lib/utils";

const STEPS = [
  { n: 1, icon: UserPlus, tone: "bg-grape/12 text-grape", glow: "rgba(138,79,255,0.45)" },
  { n: 2, icon: Palette, tone: "bg-sun/20 text-[#a97a00]", glow: "rgba(255,184,0,0.4)" },
  { n: 3, icon: HeartHandshake, tone: "bg-mint/15 text-[#0f9b78]", glow: "rgba(0,200,150,0.4)" },
];

export function HowItWorks() {
  const { t } = useI18n();
  const sectionRef = useRef(null);
  const [shown, setShown] = useState(false);
  const [active, setActive] = useState(-1);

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

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((step, index) => {
            const isActive = active === index;
            return (
              <article
                key={step.n}
                onMouseEnter={() => setActive(index)}
                onMouseLeave={() => setActive(-1)}
                style={{
                  transitionDelay: shown ? `${index * 90}ms` : "0ms",
                  boxShadow: isActive ? `0 26px 50px -26px ${step.glow}` : undefined,
                }}
                className={cn(
                  "lq-card group relative flex h-full flex-col p-6 text-start transition-all duration-500 ease-out",
                  index === STEPS.length - 1 && "sm:col-span-2 lg:col-span-1",
                  shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0",
                  isActive ? "bg-white ring-2 ring-grape/20" : "bg-white/80 hover:bg-white",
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
                <h3 className="text-xl font-black text-ink">{t(`how.${step.n}`)}</h3>
                <p className="mt-2 text-base leading-relaxed text-ink/60">{t(`how.${step.n}d`)}</p>
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-5 block h-1 rounded-full transition-all duration-500",
                    isActive ? "w-16 bg-grape/50" : "w-10 bg-grape/15",
                  )}
                />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}