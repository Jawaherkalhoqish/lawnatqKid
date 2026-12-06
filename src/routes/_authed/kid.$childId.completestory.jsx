import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { STORY_STARTERS } from "@/lib/storyStarters";
import { LINA_STORY } from "@/lib/linaStory";
import { useI18n } from "@/lib/i18n";
import { StoryReader } from "@/components/kid/StoryReader";
import { LinaStory } from "@/components/kid/LinaStory";
import { Celebration } from "@/components/kid/Celebration";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";

export const Route = createFileRoute("/_authed/kid/$childId/completestory")({
  component: CompleteStory,
});

function CompleteStory() {
  const { childId } = useParams({ from: "/_authed/kid/$childId/completestory" });
  const { t, lang } = useI18n();
  const [lina, setLina] = useState(false);
  const [starter, setStarter] = useState(null);
  const [stepId, setStepId] = useState(null);
  const [path, setPath] = useState([]);
  const [ending, setEnding] = useState(null);
  const [celebrate, setCelebrate] = useState(false);

  function begin(item) {
    setStarter(item);
    setStepId(item.steps[0].id);
    setPath([]);
    setEnding(null);
  }

  function choose(option, step) {
    const nextPath = [...path, { prompt: step.prompt[lang], answer: option[lang], emoji: option.emoji }];
    setPath(nextPath);
    if (option.next.startsWith("end")) {
      setEnding(starter.endings[option.next]);
      return;
    }
    setStepId(option.next);
  }

  async function saveStory() {
    const pages = [
      { text: starter.intro[lang], emoji: starter.cover },
      ...path.map((item) => ({ text: `${item.prompt} ${item.answer}`, emoji: item.emoji || "✨" })),
      { text: ending[lang], emoji: ending.emoji || "🌈" },
    ];
    await base44.entities.Story.create({
      child_id: childId,
      title: `${starter[lang]} · ${t("kid.completeStory")}`,
      story_type: "complete_story",
      pages,
      answers: { choices: path.map((item) => item.answer) },
      language: lang,
    });
    await base44.entities.ActivityLog.create({
      child_id: childId,
      activity_type: "complete_story",
      title: starter[lang],
      completed_at: new Date().toISOString(),
    });
    toast.success(t("kid.saved"));
    setCelebrate(true);
  }

  if (lina) {
    return <LinaStory childId={childId} onExit={() => setLina(false)} />;
  }

  if (!starter) {
    return (
      <div className="space-y-4">
        <div className="text-center">
          <h1 className="text-2xl font-black text-ink">{t("kid.completeStory")}</h1>
          <p className="text-xs font-bold text-ink/50">{lang === "ar" ? "اختر قصة لتبدأ" : "Pick a story to begin"}</p>
        </div>
        <button
          type="button"
          onClick={() => setLina(true)}
          className="lq-card lq-card-hover block w-full overflow-hidden p-0 text-start"
        >
          <span className="relative block aspect-[2/1] w-full bg-muted">
            <Image
              src={LINA_STORY.cover}
              alt={LINA_STORY[lang]}
              fittingType="fit"
              className="h-full w-full object-contain"
            />
          </span>
          <span className="block px-4 py-4">
            <span className="block text-lg font-black text-ink">{LINA_STORY[lang]}</span>
            <span className="block text-[11px] font-bold text-ink/55">
              {lang === "ar" ? "قصة تفاعلية تختار فيها المسار" : "An interactive story where you choose the path"}
            </span>
          </span>
        </button>
        <div className="grid gap-3 sm:grid-cols-2">
          {STORY_STARTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => begin(item)}
              className="lq-card lq-card-hover flex items-center gap-3 bg-gradient-to-br from-[#F3E9FF] to-white p-4 text-start"
            >
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-2xl">{item.cover}</span>
              <span>
                <span className="block text-base font-black text-ink">{item[lang]}</span>
                <span className="line-clamp-2 text-[11px] font-bold text-ink/50">{item.intro[lang]}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (ending) {
    return (
      <div className="space-y-4">
        <StoryReader
          title={starter[lang]}
          pages={[
            { text: starter.intro[lang], emoji: starter.cover },
            ...path.map((item) => ({ text: `${item.prompt} ${item.answer}`, emoji: item.emoji })),
            { text: ending[lang], emoji: ending.emoji },
          ]}
          finishLabel={t("kid.saveStory")}
          onFinish={saveStory}
        />
        <Button variant="outline" className="h-11 w-full rounded-full font-black" onClick={() => begin(starter)}>
          {t("kid.readAgain")}
        </Button>
        <Celebration open={celebrate} onClose={() => setCelebrate(false)} />
        <Link to="/kid/$childId/library" params={{ childId }}>
          <Button variant="ghost" className="h-11 w-full rounded-full font-black">
            {t("kid.library")}
          </Button>
        </Link>
      </div>
    );
  }

  const step = starter.steps.find((item) => item.id === stepId);

  return (
    <div className="space-y-4">
      <div className="lq-card bg-gradient-to-br from-[#F6EEFF] to-[#EAF6FF] p-5">
        <p className="text-lg leading-loose text-ink/85">{starter.intro[lang]}</p>
      </div>
      {step && (
        <div className="lq-card p-5">
          <p className="mb-3 text-base font-black text-ink">{step.prompt[lang]}</p>
          <div className="grid gap-2">
            {step.options.map((option) => (
              <button
                key={option[lang]}
                type="button"
                onClick={() => choose(option, step)}
                className="flex items-center gap-3 rounded-2xl border border-border bg-white px-4 py-3 text-start text-sm font-bold text-ink/75 transition hover:border-grape/50"
              >
                <span className="text-xl">{option.emoji}</span>
                {option[lang]}
              </button>
            ))}
          </div>
        </div>
      )}
      <Button variant="ghost" className="h-10 w-full rounded-full text-xs font-black" onClick={() => setStarter(null)}>
        {t("kid.pickDrawing")}
      </Button>
    </div>
  );
}