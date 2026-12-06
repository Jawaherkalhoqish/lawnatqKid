import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { LINA_STORY } from "@/lib/linaStory";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { LinaScene } from "@/components/kid/LinaScene";
import { LinaChoice } from "@/components/kid/LinaChoice";

export function LinaStory({ childId, onExit }) {
  const { lang, t } = useI18n();
  const [screen, setScreen] = useState("start");
  const [path, setPath] = useState(null);
  const [index, setIndex] = useState(0);
  const saved = useRef(false);

  const story = LINA_STORY;
  const pathScenes = path ? story.paths[path].map((id) => story.scenes[id]) : [];
  const sceneKey = screen === "start" ? "s01" : screen === "choose" ? "s02" : null;
  const scene = sceneKey ? story.scenes[sceneKey] : pathScenes[index];

  const inPath = screen === "read" && path;
  const total = inPath ? pathScenes.length : 2;
  const position = inPath ? index + 1 : screen === "start" ? 1 : 2;
  const isLast = inPath ? index === pathScenes.length - 1 : false;

  useEffect(() => {
    if (screen !== "end" || saved.current) return;
    saved.current = true;
    (async () => {
      try {
        await base44.entities.Story.create({
          child_id: childId,
          title: story[lang],
          story_type: "complete_story",
          pages: [
            { text: story.scenes.s01.text[lang], emoji: "🏖️" },
            ...pathScenes.map((item) => ({ text: item.text[lang], emoji: "✨" })),
            { text: story.ending[lang], emoji: "🌈" },
          ],
          answers: {
            story_id: story.id,
            path,
            path_label: story.pathLabels[path]?.[lang] || "",
            scene_ids: story.paths[path],
            images: pathScenes.map((item) => item.image),
          },
          language: lang,
        });
        await base44.entities.ActivityLog.create({
          child_id: childId,
          activity_type: "complete_story",
          title: story[lang],
          detail: story.pathLabels[path]?.[lang] || "",
          completed_at: new Date().toISOString(),
        });
        toast.success(t("kid.saved"));
      } catch {
        toast.error(lang === "ar" ? "تعذّر حفظ القصة." : "Could not save the story.");
      }
    })();
  }, [screen, path, lang, childId, pathScenes, story, t]);

  function readAgain() {
    saved.current = false;
    setPath(null);
    setIndex(0);
    setScreen("start");
  }

  function pick(nextPath) {
    setPath(nextPath);
    setIndex(0);
    setScreen("read");
  }

  function next() {
    if (screen === "start") return setScreen("choose");
    if (screen === "choose") return setScreen(path ? "read" : "choose");
    if (isLast) return setScreen("end");
    setIndex((value) => value + 1);
  }

  function back() {
    if (screen === "read") {
      if (index === 0) return setScreen("choose");
      return setIndex((value) => value - 1);
    }
    if (screen === "choose") return setScreen("start");
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-black text-ink">{story[lang]}</h1>
        {onExit && (
          <Button variant="ghost" className="h-9 rounded-full text-xs font-black" onClick={onExit}>
            {lang === "ar" ? "اختيار قصة أخرى" : "Pick another story"}
          </Button>
        )}
      </div>

      {screen !== "end" && (
        <div className="flex items-center justify-center gap-1.5">
          {Array.from({ length: total }).map((_, dot) => (
            <span
              key={dot}
              className={`h-2 rounded-full transition-all ${dot < position ? "w-6 bg-grape" : "w-2 bg-ink/15"}`}
            />
          ))}
        </div>
      )}

      {screen === "end" ? (
        <div className="lq-card space-y-4 bg-gradient-to-br from-[#F6EEFF] to-[#EAF6FF] p-6 text-center">
          <div className="text-5xl">🌈</div>
          <p className="text-lg leading-loose text-ink/85">{story.ending[lang]}</p>
        </div>
      ) : (
        <>
          <LinaScene image={scene.image} text={scene.text[lang]} alt={story[lang]} />
          {screen === "choose" && (
            <LinaChoice
              options={scene.choices.map((choice) => ({ ...choice, label: choice.label[lang] }))}
              selected={path}
              onPick={pick}
            />
          )}
        </>
      )}

      <div className="flex items-center justify-between gap-2">
        {screen === "end" ? (
          <Button variant="outline" className="h-12 flex-1 rounded-full font-black" onClick={readAgain}>
            <RotateCcw className="me-1.5 h-4 w-4" />
            {t("kid.readAgain")}
          </Button>
        ) : (
          <>
            <Button
              variant="outline"
              className="h-12 flex-1 rounded-full font-black"
              onClick={back}
              disabled={screen === "start"}
            >
              <ArrowLeft className="me-1.5 h-4 w-4 rtl:rotate-180" />
              {t("kid.back")}
            </Button>
            <Button className="h-12 flex-1 rounded-full font-black" onClick={next} disabled={screen === "choose" && !path}>
              {isLast ? (lang === "ar" ? "النهاية" : "Finish") : t("kid.next")}
              <ArrowRight className="ms-1.5 h-4 w-4 rtl:rotate-180" />
            </Button>
          </>
        )}
      </div>

      <Link to="/kid/$childId/stories" params={{ childId }}>
        <Button variant="ghost" className="h-11 w-full rounded-full font-black">
          {lang === "ar" ? "العودة إلى القصص" : "Back to Stories"}
        </Button>
      </Link>
    </div>
  );
}