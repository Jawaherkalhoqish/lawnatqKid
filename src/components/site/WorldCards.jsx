import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { ASSETS } from "@/lib/assets";
import { useI18n } from "@/lib/i18n";

export function WorldCards() {
  const { t, isRTL } = useI18n();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  const worlds = [
    {
      to: "/activities/drawing",
      img: ASSETS.drawing,
      title: t("act.draw"),
      desc: t("world.drawDesc"),
      cta: t("world.drawCta"),
      tone: "from-[#F3E9FF] via-[#FFF0F5] to-[#FFF7E8]",
      ctaClass: "bg-grape text-white shadow-[0_18px_34px_-18px_rgba(138,79,255,0.9)] hover:bg-[#7a3ef0]",
    },
    {
      to: "/stories",
      img: ASSETS.stories,
      title: t("act.stories"),
      desc: t("world.storiesDesc"),
      cta: t("world.storiesCta"),
      tone: "from-[#E9F4FF] via-[#EFF8FF] to-[#EAFBF6]",
      ctaClass: "bg-sky text-white shadow-[0_18px_34px_-18px_rgba(56,189,248,0.9)] hover:bg-[#2ba9e0]",
    },
  ];

  return (
    <div className="grid items-stretch gap-6 md:grid-cols-2">
      {worlds.map((world) => (
        <Link key={world.to} to={world.to} className="lq-card lq-card-hover group flex h-full flex-col overflow-hidden">
          <div className={`relative flex h-52 items-center justify-center bg-gradient-to-br ${world.tone} p-6 sm:h-60`}>
            <Image
              src={world.img}
              alt={world.title}
              fittingType="fit"
              className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.04]"
            />
          </div>
          <div className="flex flex-1 flex-col p-7">
            <h3 className="text-2xl font-black text-ink">{world.title}</h3>
            <p className="mt-2 flex-1 text-[15px] leading-relaxed text-ink/65">{world.desc}</p>
            <span
              className={`mt-6 inline-flex h-12 w-fit items-center gap-2 rounded-full px-6 text-sm font-black transition ${world.ctaClass}`}
            >
              {world.cta}
              <Arrow className="h-4 w-4 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}