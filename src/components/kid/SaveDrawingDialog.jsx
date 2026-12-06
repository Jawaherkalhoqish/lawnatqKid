import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { uploadPrivateImage } from "@/lib/upload";
import { useI18n } from "@/lib/i18n";
import { MOODS } from "@/lib/kidData";
import { VoiceInput } from "@/components/kid/VoiceInput";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function SaveDrawingDialog({ open, onOpenChange, childId, imageData, activityType, templateKey, onSaved, defaultTitle = "" }) {
  const { t, lang } = useI18n();
  const [title, setTitle] = useState(defaultTitle || "");

  useEffect(() => {
    if (open && defaultTitle) setTitle(defaultTitle);
  }, [open, defaultTitle]);
  const [description, setDescription] = useState("");
  const [moodAfter, setMoodAfter] = useState("");
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!imageData) return;
    setBusy(true);
    try {
      const fileUri = await uploadPrivateImage(imageData, `drawing-${Date.now()}.png`);
      const drawing = await base44.entities.Drawing.create({
        child_id: childId,
        title: title.trim() || (lang === "ar" ? "رسمتي" : "My drawing"),
        description: description.trim(),
        activity_type: activityType,
        image_url: fileUri,
        template_key: templateKey || "",
        mood_after: moodAfter,
        language: lang,
      });
      await base44.entities.ActivityLog.create({
        child_id: childId,
        activity_type: activityType === "complete" ? "complete_drawing" : "free_drawing",
        title: drawing.title,
        detail: templateKey || "",
        completed_at: new Date().toISOString(),
      });
      if (moodAfter) {
        await base44.entities.MoodLog.create({
          child_id: childId,
          mood: moodAfter,
          phase: "after",
          activity_type: activityType === "complete" ? "complete_drawing" : "free_drawing",
          activity_id: drawing.id,
        });
      }
      setTitle("");
      setDescription("");
      setMoodAfter("");
      onOpenChange(false);
      onSaved?.();
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-lg">{t("kid.nameQ")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("kid.nameQ")} className="lq-input text-center" maxLength={80} />
          <div>
            <Label className="mb-1.5 block text-sm font-bold text-ink/70">{t("kid.describeQ")}</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="rounded-2xl" maxLength={600} />
            <div className="mt-2 flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold text-ink/40">{t("kid.describeHint")}</p>
              <VoiceInput onText={(text) => setDescription((prev) => `${prev} ${text}`.trim())} />
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-bold text-ink/70">{t("mood.after")}</p>
            <div className="grid grid-cols-3 gap-2">
              {MOODS.map((mood) => (
                <button
                  key={mood.key}
                  type="button"
                  onClick={() => setMoodAfter(mood.key)}
                  className={`flex flex-col items-center gap-1 rounded-2xl border-2 bg-white px-2 py-2 text-[10px] font-black text-ink/70 ${
                    moodAfter === mood.key ? "border-grape" : mood.tone
                  }`}
                >
                  <span className="text-xl">{mood.emoji}</span>
                  {mood[lang]}
                </button>
              ))}
            </div>
          </div>
          <Button onClick={save} disabled={busy} className="h-12 w-full rounded-full text-base font-black">
            {busy && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
            {t("kid.save")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}