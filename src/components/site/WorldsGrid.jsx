import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BookOpen, Palette } from "lucide-react";
import { Image } from "@/components/ui/image";
import { ASSETS } from "@/lib/assets";
import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";

export function WorldsGrid() {
  const { t, isRTL, lang } = useI18n();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  const worlds = [
    {
      to: "/activities",
      img: ASSETS.drawing,
      icon: Palette,
      title: t("act.draw"),
      desc: t("act.drawDesc"),
      tone: "bg-[#F7F1F8]",
      badge: "bg-grape",
      items: [t("kid.drawFree"), t("kid.drawComplete")],
    },
    {
      to: "/stories",
      img: ASSETS.stories,
      icon: BookOpen,
      title: t("act.stories"),
      desc: t("act.storiesDesc"),
      tone: "bg-[#EFF5F4]",
      badge: "bg-mint",
      items: [t("kid.myStory"), t("kid.completeStory")],
    },
  ];

  return (
    <section className="relative py-10">
      <div className="lq-section">
        <SectionHeading eyebrow={t("nav.activities")} title={t("sec.activitiesTitle")} subtitle={t("sec.activitiesSub")} />
        <div className="grid gap-5 md:grid-cols-2">
          {worlds.map((world) => (
            <Link
              key={world.to}
              to={world.to}
              className={`lq-card lq-card-hover group relative overflow-hidden p-6 ${world.tone}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className={`mb-3 grid h-11 w-11 place-items-center rounded-2xl text-white ${world.badge}`}>
                    <world.icon className="h-5 w-5" />
                  </span>
                  <h3 className="text-2xl font-black text-ink">{world.title}</h3>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink/65">{world.desc}</p>
                </div>
                <Image
                  src={world.img}
                  alt={world.title}
                  fittingType="fit"
                  className="h-32 w-32 shrink-0 object-contain transition duration-500 group-hover:scale-105 sm:h-40 sm:w-40"
                />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {world.items.map((item) => (
                  <span key={item} className="rounded-full bg-white/80 px-3 py-1.5 text-xs font-bold text-ink/65">
                    {item}
                  </span>
                ))}
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-black text-grape">
                {t("act.open")}
                <Arrow className="h-4 w-4 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
        <p className="mt-4 text-center text-xs font-bold text-ink/45">
          {lang === "ar"
            ? "لكل عالم أدواته وخياراته الخاصة، ولا تختلط أنشطة الرسم بالقصص."
            : "Each world has its own tools and choices — drawing and stories never mix."}
        </p>
      </div>
    </section>
  );
}