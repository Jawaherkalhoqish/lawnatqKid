import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { generateMyStory } from "@/lib/server-fns";
import { useRecords } from "@/hooks/useRecords";
import { useI18n } from "@/lib/i18n";
import { PrivateImage } from "@/components/media/PrivateImage";
import { VoiceInput } from "@/components/kid/VoiceInput";
import { StoryReader } from "@/components/kid/StoryReader";
import { Celebration } from "@/components/kid/Celebration";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/dashboard/Panels";

export const Route = createFileRoute("/_authed/kid/$childId/mystory")({
  component: MyStoryWizard,
});

function MyStoryWizard() {
  const { childId } = useParams({ from: "/_authed/kid/$childId/mystory" });
  const { t, lang } = useI18n();
  const { items: drawings } = useRecords("Drawing", { child_id: childId }, { sort: "-created_date" });
  const [step, setStep] = useState("pick");
  const [drawing, setDrawing] = useState(null);
  const [answers, setAnswers] = useState({ hero: "", place: "", event: "" });
  const [story, setStory] = useState(null);
  const [busy, setBusy] = useState(false);
  const [celebrate, setCelebrate] = useState(false);

  const questions = [
    {
      key: "hero",
      q: lang === "ar" ? "من بطل قصتك؟" : "Who is the hero of your story?",
      options: lang === "ar" ? ["أنا", "صديقي", "حيوان", "شخصية خيالية"] : ["Me", "My friend", "An animal", "A fantasy character"],
    },
    {
      key: "place",
      q: lang === "ar" ? "أين تحدث القصة؟" : "Where does the story happen?",
      options: lang === "ar" ? ["البيت", "الحديقة", "البحر", "الفضاء"] : ["Home", "The garden", "The sea", "Space"],
    },
  ];

  async function generate() {
    setBusy(true);
    try {
      const payload = [
        { q: questions[0].q, a: answers.hero },
        { q: questions[1].q, a: answers.place },
        { q: lang === "ar" ? "ماذا يحدث في القصة؟" : "What happens in the story?", a: answers.event },
      ].filter((item) => item.a);
      const result = await generateMyStory({
        data: { child_id: childId, drawing_id: drawing?.id || "", answers: payload, lang },
      });
      if (!result?.ok) {
        toast.error(t("common.error"));
        return;
      }
      setStory(result.story);
      setStep("read");
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  if (step === "read" && story) {
    return (
      <div className="space-y-4">
        <StoryReader
          title={story.title}
          pages={story.pages}
          finishLabel={t("kid.saveStory")}
          onFinish={() => setCelebrate(true)}
        />
        <Celebration open={celebrate} onClose={() => setCelebrate(false)} />
        <Link to="/kid/$childId/library" params={{ childId }}>
          <Button variant="outline" className="h-11 w-full rounded-full font-black">
            {t("kid.library")}
          </Button>
        </Link>
      </div>
    );
  }

  if (step === "pick") {
    return (
      <div className="space-y-4">
        <div className="text-center">
          <h1 className="text-2xl font-black text-ink">{t("kid.myStory")}</h1>
          <p className="text-xs font-bold text-ink/50">{t("kid.pickDrawing")}</p>
        </div>
        {drawings.length === 0 ? (
          <div className="space-y-3">
            <EmptyState text={t("kid.empty")} />
            <Link to="/kid/$childId/free" params={{ childId }}>
              <Button className="h-12 w-full rounded-full font-black">{t("kid.newDrawing")}</Button>
            </Link>
            <Button variant="outline" className="h-12 w-full rounded-full font-black" onClick={() => setStep("questions")}>
              {t("kid.skip")}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {drawings.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setDrawing(item);
                  setStep("questions");
                }}
                className="lq-card lq-card-hover overflow-hidden text-start"
              >
                <PrivateImage fileUri={item.image_url} alt={item.title || ""} className="h-28 w-full" />
                <span className="block truncate px-2 py-1.5 text-[11px] font-black text-ink/70">{item.title || "—"}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h1 className="text-2xl font-black text-ink">{t("kid.questions")}</h1>
        <p className="text-xs font-bold text-ink/50">{t("kid.describeHint")}</p>
      </div>

      {drawing && (
        <div className="lq-card flex items-center gap-3 p-3">
          <PrivateImage fileUri={drawing.image_url} alt={drawing.title || ""} className="h-16 w-16 rounded-2xl" />
          <div className="min-w-0">
            <p className="truncate text-sm font-black text-ink">{drawing.title || "—"}</p>
            {drawing.description && <p className="line-clamp-2 text-[11px] font-bold text-ink/50">{drawing.description}</p>}
          </div>
        </div>
      )}

      <div className="space-y-4">
        {questions.map((question) => (
          <div key={question.key} className="lq-card p-4">
            <p className="mb-2 text-sm font-black text-ink">{question.q}</p>
            <div className="flex flex-wrap gap-2">
              {question.options.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [question.key]: option }))}
                  className={`rounded-full border px-3 py-2 text-xs font-black transition ${
                    answers[question.key] === option ? "border-grape bg-grape text-white" : "border-border bg-white text-ink/65"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        ))}

        <div className="lq-card p-4">
          <p className="mb-2 text-sm font-black text-ink">
            {lang === "ar" ? "ماذا يحدث في القصة؟" : "What happens in the story?"}
          </p>
          <Input
            value={answers.event}
            onChange={(e) => setAnswers((prev) => ({ ...prev, event: e.target.value }))}
            placeholder={t("kid.answerHere")}
            className="lq-input"
            maxLength={300}
          />
          <div className="mt-2 flex justify-end">
            <VoiceInput onText={(text) => setAnswers((prev) => ({ ...prev, event: `${prev.event} ${text}`.trim() }))} />
          </div>
        </div>
      </div>

      <Button onClick={generate} disabled={busy} className="h-12 w-full rounded-full text-base font-black">
        {busy ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <Sparkles className="me-2 h-4 w-4" />}
        {t("kid.makeStory")}
      </Button>
    </div>
  );
}