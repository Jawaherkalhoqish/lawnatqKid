import { useState } from "react";
import { Loader2, Plus, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useRecords } from "@/hooks/useRecords";
import { useI18n, formatDate } from "@/lib/i18n";
import { ACTIVITY_LABELS } from "@/lib/kidData";
import { analyzeDrawing } from "@/lib/server-fns";
import { PrivateImage } from "@/components/media/PrivateImage";
import { DrawingUploader } from "@/components/parent/DrawingUploader";
import { ChildSelect } from "@/components/parent/ChildSelect";
import { EmptyState } from "@/components/dashboard/Panels";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export function ActivityDrawings({ childId }) {
  const { t, lang } = useI18n();
  const query = { child_id: childId || "none" };
  const { items, reload } = useRecords("Drawing", query, { sort: "-created_date", limit: 60 });
  const { items: children } = useRecords("Child", {}, { sort: "-created_date" });

  const [open, setOpen] = useState(false);
  const [uploadChild, setUploadChild] = useState("");
  const [active, setActive] = useState(null);
  const [analysis, setAnalysis] = useState({});
  const [analyzing, setAnalyzing] = useState(false);

  async function handleUploaded(fileUri) {
    const child = uploadChild || childId || children[0]?.id;
    if (!child) {
      toast.error(t("parent.noChildren"));
      return;
    }
    await base44.entities.Drawing.create({
      child_id: child,
      title: lang === "ar" ? "رسمة ورقية" : "Paper drawing",
      activity_type: "upload",
      image_url: fileUri,
      language: lang,
    });
    await base44.entities.ActivityLog.create({
      child_id: child,
      activity_type: "upload",
      title: lang === "ar" ? "رسمة ورقية" : "Paper drawing",
      completed_at: new Date().toISOString(),
    });
    toast.success(t("common.saved"));
    setOpen(false);
    reload();
  }

  async function runAnalysis(drawing) {
    setAnalyzing(true);
    try {
      const result = await analyzeDrawing({ data: { drawing_id: drawing.id, lang } });
      if (!result?.ok) {
        toast.error(t("common.error"));
        return;
      }
      setAnalysis((prev) => ({ ...prev, [drawing.id]: result }));
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    } finally {
      setAnalyzing(false);
    }
  }

  function openDrawing(drawing) {
    setActive(drawing);
    if (drawing.analysis?.summary) {
      setAnalysis((prev) => ({ ...prev, [drawing.id]: drawing.analysis }));
      return;
    }
    runAnalysis(drawing);
  }

  const activeAnalysis = active ? analysis[active.id] || active.analysis : null;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base font-black text-ink">{t("parent.drawings")}</h3>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="h-11 rounded-full font-black">
              <Plus className="me-1.5 h-4 w-4" />
              {t("parent.uploadDrawing")}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[88vh] overflow-y-auto rounded-3xl sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>{t("parent.uploadDrawing")}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <ChildSelect value={uploadChild || childId || children[0]?.id || ""} onChange={setUploadChild} />
              <DrawingUploader onUploaded={handleUploaded} />
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {items.length === 0 ? (
        <EmptyState text={t("parent.empty")} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((drawing) => (
            <button
              key={drawing.id}
              type="button"
              onClick={() => openDrawing(drawing)}
              className="lq-card lq-card-hover overflow-hidden text-start"
            >
              <PrivateImage fileUri={drawing.image_url} alt={drawing.title || ""} className="h-44 w-full" />
              <div className="p-4">
                <p className="truncate text-sm font-black text-ink">{drawing.title || "—"}</p>
                <p className="mt-0.5 text-[11px] font-bold text-ink/45">{formatDate(drawing.created_date, lang)}</p>
                <Badge className="mt-2 rounded-full bg-grape/10 text-[10px] font-black text-grape">
                  {(ACTIVITY_LABELS[drawing.activity_type === "free" ? "free_drawing" : drawing.activity_type === "complete" ? "complete_drawing" : "upload"] || {})[lang] || drawing.activity_type}
                </Badge>
                {drawing.description && (
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink/60">{drawing.description}</p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      <Dialog open={!!active} onOpenChange={(value) => !value && setActive(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{active?.title || "—"}</DialogTitle>
          </DialogHeader>
          {active && (
            <div className="space-y-3">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-muted">
                <PrivateImage
                  fileUri={active.image_url}
                  alt={active.title || ""}
                  fittingType="fit"
                  className="h-full w-full"
                />
              </div>
              <p className="text-xs font-bold text-ink/45">{formatDate(active.created_date, lang)}</p>
              {active.description && (
                <div className="rounded-2xl bg-muted/70 p-4">
                  <p className="mb-1 text-xs font-black text-ink/50">{t("parent.childWords")}</p>
                  <p className="text-sm leading-relaxed text-ink/75">{active.description}</p>
                </div>
              )}

              <div className="rounded-2xl border border-grape/25 bg-grape/5 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-black text-ink/60">{t("parent.analysisTitle")}</p>
                  <Button
                    size="sm"
                    onClick={() => runAnalysis(active)}
                    disabled={analyzing}
                    className="h-9 rounded-full text-xs font-black"
                  >
                    {analyzing ? (
                      <Loader2 className="me-1.5 h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="me-1.5 h-3.5 w-3.5" />
                    )}
                    {analyzing
                      ? t("parent.analyzing")
                      : activeAnalysis
                        ? t("parent.reanalyze")
                        : t("parent.analyzeDrawing")}
                  </Button>
                </div>

                {activeAnalysis ? (
                  <div className="mt-3 space-y-2">
                    <p className="text-sm leading-loose text-ink/80">{activeAnalysis.summary}</p>
                    {activeAnalysis.parts?.length > 0 && (
                      <div className="rounded-2xl bg-white/70 p-3">
                        <p className="mb-1 text-[11px] font-black text-ink/45">{t("parent.analysisParts")}</p>
                        <ul className="space-y-1">
                          {activeAnalysis.parts.map((part, index) => (
                            <li key={`${part.name}-${index}`} className="text-xs leading-relaxed text-ink/70">
                              <span className="font-black text-ink/85">{part.name}</span>
                              {part.detail ? ` — ${part.detail}` : ""}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {activeAnalysis.themes?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {activeAnalysis.themes.map((theme) => (
                          <Badge key={theme} className="rounded-full bg-grape/10 text-[10px] font-black text-grape">
                            {theme}
                          </Badge>
                        ))}
                      </div>
                    )}
                    {activeAnalysis.words?.length > 0 && (
                      <p className="text-xs font-bold text-ink/55">{activeAnalysis.words.join(" · ")}</p>
                    )}
                  </div>
                ) : (
                  <p className="mt-2 text-[11px] font-bold leading-relaxed text-ink/50">{t("parent.analysisHint")}</p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}