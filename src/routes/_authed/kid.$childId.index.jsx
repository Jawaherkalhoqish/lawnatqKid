import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BookOpen, Library, Palette, Wand2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useI18n } from "@/lib/i18n";
import { ASSETS } from "@/lib/assets";
import { Image } from "@/components/ui/image";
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
    { to: "/kid/$childId/draw", icon: Palette, label: t("kid.draw"), img: ASSETS.drawing, tone: "from-[#F3E9FF] to-[#FFE9F1]" },
    { to: "/kid/$childId/mystory", icon: Wand2, label: t("kid.myStory"), img: ASSETS.myStory, tone: "from-[#EAF6FF] to-[#F3E9FF]" },
    { to: "/kid/$childId/completestory", icon: BookOpen, label: t("kid.completeStory"), img: ASSETS.completeStory, tone: "from-[#EAFBF6] to-[#FFF8E5]" },
    { to: "/kid/$childId/library", icon: Library, label: t("kid.library"), img: ASSETS.stories, tone: "from-[#FFF8E5] to-[#FFF0F4]" },
  ];

  return (
    <div className="space-y-6">
      <div className="lq-card relative overflow-hidden bg-gradient-to-br from-white via-[#FBF3FF] to-[#FFF3F7] p-5 text-center">
        <div className="lq-blob -left-6 -top-6 h-24 w-24 bg-coral/30" aria-hidden="true" />
        <h1 className="relative text-2xl font-black text-ink sm:text-3xl">
          {t("kid.hello")} {child?.name} {child?.avatar || "🌟"}
        </h1>
        <p className="relative mt-1 text-sm font-bold text-ink/55">{t("kid.choose")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {worlds.map((world) => (
          <Link
            key={world.to}
            to={world.to}
            params={{ childId }}
            className={`lq-card lq-card-hover flex items-center gap-3 bg-gradient-to-br ${world.tone} p-4`}
          >
            <Image src={world.img} alt={world.label} fittingType="fit" className="h-24 w-24 shrink-0" />
            <div className="min-w-0">
              <span className="mb-1 grid h-9 w-9 place-items-center rounded-2xl bg-white text-grape">
                <world.icon className="h-4 w-4" />
              </span>
              <p className="text-lg font-black text-ink">{world.label}</p>
            </div>
          </Link>
        ))}
      </div>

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