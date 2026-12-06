import { createFileRoute, Link, useNavigate, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2, Palette, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { generateMyStory, storyChat } from "@/lib/server-fns";
import { useI18n } from "@/lib/i18n";
import { ASSETS } from "@/lib/assets";
import { Image } from "@/components/ui/image";
import { VoiceInput } from "@/components/kid/VoiceInput";
import { StoryReader } from "@/components/kid/StoryReader";
import { Celebration } from "@/components/kid/Celebration";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/_authed/kid/$childId/mystory")({
  component: MyStoryWizard,
});

function MyStoryWizard() {
  const { childId } = useParams({ from: "/_authed/kid/$childId/mystory" });
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [step, setStep] = useState("chat");
  const [messages, setMessages] = useState([{ role: "assistant", content: t("kid.storyChatStart") }]);
  const [text, setText] = useState("");
  const [story, setStory] = useState(null);
  const [busy, setBusy] = useState(false);
  const [celebrate, setCelebrate] = useState(false);

  async function writeStory(history) {
    setBusy(true);
    try {
      // Pair every answer with the question the child was asked, so the story
      // is built from the real conversation instead of bare answers.
      const answers = history
        .reduce((acc, message, index) => {
          if (message.role !== "user") return acc;
          const question = history[index - 1]?.role === "assistant" ? history[index - 1].content : "";
          acc.push({ q: question || `${acc.length + 1}`, a: message.content });
          return acc;
        }, [])
        .slice(0, 6);
      const result = await generateMyStory({ data: { child_id: childId, drawing_id: "", answers, lang } });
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

  async function send(event) {
    event.preventDefault();
    const value = text.trim();
    if (!value || busy) return;
    const history = [...messages, { role: "user", content: value }];
    setMessages(history);
    setText("");
    setBusy(true);
    try {
      const result = await storyChat({ data: { child_id: childId, messages: history.slice(-10), lang } });
      if (!result?.ok) {
        toast.error(t("common.error"));
        return;
      }
      const withReply = [...history, { role: "assistant", content: result.reply }];
      setMessages(withReply);
      setBusy(false);
      if (result.ready) await writeStory(withReply);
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
          finishLabel={t("kid.finish")}
          onFinish={() => setStep("draw")}
        />
      </div>
    );
  }

  if (step === "draw") {
    return (
      <div className="space-y-4">
        <div className="lq-card bg-gradient-to-br from-[#F3E9FF] via-white to-[#EAF6FF] p-5 text-center">
          <Image src={ASSETS.myStory} alt={t("kid.myStory")} fittingType="fit" className="mx-auto h-40" />
          <h1 className="mt-2 text-xl font-black text-ink">{t("kid.storyDrawAsk")}</h1>
          <p className="mt-1 text-xs font-bold leading-relaxed text-ink/55">{t("kid.storyDrawHint")}</p>
          <div className="mt-4 grid gap-2">
            <Button
              onClick={() =>
                navigate({
                  to: "/kid/$childId/free",
                  params: { childId },
                  search: { title: story?.title || "" },
                })
              }
              className="h-12 rounded-full text-base font-black"
            >
              <Palette className="me-2 h-4 w-4" />
              {t("kid.storyDrawYes")}
            </Button>
            <Button variant="outline" onClick={() => setCelebrate(true)} className="h-12 rounded-full font-black">
              {t("kid.storyDrawNo")}
            </Button>
          </div>
        </div>

        {celebrate && (
          <>
            <Celebration open onClose={() => setCelebrate(false)} />
            <Link to="/kid/$childId/library" params={{ childId }}>
              <Button variant="outline" className="h-11 w-full rounded-full font-black">
                {t("kid.library")}
              </Button>
            </Link>
            <Link to="/kid/$childId" params={{ childId }}>
              <Button variant="ghost" className="h-11 w-full rounded-full font-black">
                {t("kid.home")}
              </Button>
            </Link>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="lq-card flex items-center gap-3 bg-gradient-to-br from-[#F3E9FF] to-white p-4">
        <Image src={ASSETS.myStory} alt={t("kid.myStory")} fittingType="fit" className="h-16 w-16 shrink-0" />
        <div>
          <h1 className="text-lg font-black text-ink">{t("kid.storyChatTitle")}</h1>
          <p className="mt-0.5 text-[11px] font-bold leading-relaxed text-ink/55">{t("kid.storyChatSub")}</p>
        </div>
      </div>

      <div className="space-y-3">
        {messages.map((message, index) => (
          <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
            <p
              className={`max-w-[85%] whitespace-pre-line rounded-3xl px-4 py-3 text-sm font-bold leading-relaxed ${
                message.role === "user" ? "bg-grape text-white" : "border border-border bg-white text-ink/75"
              }`}
            >
              {message.content}
            </p>
          </div>
        ))}
        {busy && (
          <p className="flex items-center gap-2 text-xs font-bold text-ink/45">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            {t("kid.storyGenerating")}
          </p>
        )}
      </div>

      <form onSubmit={send} className="flex items-center gap-2">
        <Input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={t("kid.typeHere")}
          className="lq-input"
          maxLength={300}
        />
        <VoiceInput onText={(transcript) => setText((prev) => `${prev} ${transcript}`.trim())} />
        <Button type="submit" disabled={busy || !text.trim()} className="h-12 w-12 shrink-0 rounded-full p-0">
          <Send className="h-4 w-4 rtl:rotate-180" />
        </Button>
      </form>

      <p className="flex items-center justify-center gap-1.5 text-center text-[11px] font-bold text-ink/40">
        <Sparkles className="h-3.5 w-3.5" />
        {t("kid.storyChatSub")}
      </p>
    </div>
  );
}