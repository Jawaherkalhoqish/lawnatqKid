import { createFileRoute, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { DRAWING_TEMPLATES } from "@/lib/drawingTemplates";
import { DrawingCanvas } from "@/components/kid/DrawingCanvas";
import { SaveDrawingDialog } from "@/components/kid/SaveDrawingDialog";
import { Celebration } from "@/components/kid/Celebration";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/kid/$childId/complete")({
  component: CompleteDrawing,
});

function CompleteDrawing() {
  const { childId } = useParams({ from: "/_authed/kid/$childId/complete" });
  const { t, lang } = useI18n();
  const [selected, setSelected] = useState(null);
  const [imageData, setImageData] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [celebrate, setCelebrate] = useState(false);

  if (selected) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-black text-ink">{lang === "ar" ? selected.ar : selected.en}</h1>
          <Button variant="outline" className="h-10 rounded-full text-xs font-black" onClick={() => setSelected(null)}>
            {t("kid.pickDrawing")}
          </Button>
        </div>
        <DrawingCanvas
          templateSvg={selected.svg}
          onSave={(dataUrl) => {
            setImageData(dataUrl);
            setDialogOpen(true);
          }}
        />
        <SaveDrawingDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          childId={childId}
          imageData={imageData}
          activityType="complete"
          templateKey={selected.key}
          onSaved={() => setCelebrate(true)}
        />
        <Celebration open={celebrate} onClose={() => setCelebrate(false)} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h1 className="text-2xl font-black text-ink">{t("kid.drawComplete")}</h1>
        <p className="text-xs font-bold text-ink/50">{t("kid.pickDrawing")}</p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {DRAWING_TEMPLATES.map((template) => (
          <button
            key={template.key}
            type="button"
            onClick={() => setSelected(template)}
            className="lq-card lq-card-hover overflow-hidden p-2 text-start"
          >
            <div className="overflow-hidden rounded-2xl bg-white" dangerouslySetInnerHTML={{ __html: template.svg }} />
            <span className="mt-1 flex items-center justify-between px-1 text-[11px] font-black text-ink/70">
              {lang === "ar" ? template.ar : template.en}
              <ArrowRight className="h-3 w-3 rtl:rotate-180" />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}