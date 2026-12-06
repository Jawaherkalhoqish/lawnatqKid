import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BookOpen, Library, Palette } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useI18n } from "@/lib/i18n";
import { ASSETS } from "@/lib/assets";
import { Image } from "@/components/ui/image";
import { PrivateImage } from "@/components/media/PrivateImage";
import { MoodPicker } from "@/components/kid/MoodPicker";

export const Route = createFileRoute("/_authed/kid/$childId/")({
  component: KidHome,
});

function KidHome() {
  const { childId } = useParams({ from: "/_authed/kid/$childId/" });
  const { t, lang } = useI18n();
  const [moodDone, setMoodDone] = useState(false);
  const [child, setChild] = useState(null);

  useEffect(() => {
    base44.entities.Child.get(childId).then(setChild).catch(() => {});
    base44.entities.MoodLog.filter({ child_id: childId, phase: "before" }, { sort: "-created_date", limit: 1 })
      .then((page) => {
        const items = Array.isArray(page) ? page : page.items;
        const latest = items?.[0];
        if (latest) {
          const sameDay = new Date(latest.created_date).toDateString() === new Date().toDateString();
          setMoodDone(sameDay);
        }
      })
      .catch(() => {});
  }, [childId]);

  async function saveMood(mood) {
    await base44.entities.MoodLog.create({ child_id: childId, mood, phase: "before", activity_type: "session" });
    setMoodDone(true);
  }

  const worlds = [
    {
      to: "/kid/$childId/draw",
      icon: Palette,
      label: t("act.draw"),
      desc: t("act.drawDesc"),
      img: ASSETS.drawing,
      tone: "from-[#F3E9FF] to-[#FFE9F1]",
    },
    {
      to: "/kid/$childId/stories",
      icon: BookOpen,
      label: t("act.stories"),
      desc: t("act.storiesDesc"),
      img: ASSETS.stories,
      tone: "from-[#EAF6FF] to-[#EAFBF6]",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="lq-card relative overflow-hidden bg-gradient-to-br from-white via-[#FBF3FF] to-[#FFF3F7] p-5 text-center">
        <div className="lq-blob -left-6 -top-6 h-24 w-24 bg-coral/30" aria-hidden="true" />
        <div className="relative mx-auto mb-2 grid h-16 w-16 place-items-center overflow-hidden rounded-3xl bg-gradient-to-br from-grape/20 via-coral/15 to-sky/20">
          {child?.photo && (
            <PrivateImage fileUri={child.photo} alt={child?.name || ""} className="h-full w-full" />
          )}
        </div>
        <h1 className="relative text-2xl font-black text-ink sm:text-3xl">
          {t("kid.hello")} {child?.name}
        </h1>
        <p className="relative mt-1 text-sm font-bold text-ink/55">{t("kid.choose")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {worlds.map((world) => (
          <Link
            key={world.to}
            to={world.to}
            params={{ childId }}
            className={`lq-card lq-card-hover flex flex-col overflow-hidden bg-gradient-to-br ${world.tone} p-0 text-center`}
          >
            <div className="flex aspect-[4/3] w-full items-center justify-center bg-white/60 p-3">
              <Image src={world.img} alt={world.label} fittingType="fit" className="h-full w-full object-contain" />
            </div>
            <div className="flex flex-col items-center gap-2 px-5 py-5">
              <span className="grid h-9 w-9 place-items-center rounded-2xl bg-white text-grape">
                <world.icon className="h-4 w-4" />
              </span>
              <p className="text-xl font-black text-ink">{world.label}</p>
              <p className="text-xs font-bold leading-relaxed text-ink/55">{world.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      <Link
        to="/kid/$childId/library"
        params={{ childId }}
        className="lq-card lq-card-hover flex items-center justify-center gap-2 bg-white/80 p-4 text-sm font-black text-grape"
      >
        <Library className="h-4 w-4" />
        {t("kid.library")}
      </Link>

      {!moodDone ? (
        <div className="lq-card p-5">
          <MoodPicker onPick={saveMood} onSkip={() => setMoodDone(true)} compact />
        </div>
      ) : (
        <p className="text-center text-xs font-bold text-ink/40">
          {lang === "ar" ? "شكرًا لمشاركتنا شعورك اليوم 🤍" : "Thank you for sharing how you feel today 🤍"}
        </p>
      )}
    </div>
  );
}