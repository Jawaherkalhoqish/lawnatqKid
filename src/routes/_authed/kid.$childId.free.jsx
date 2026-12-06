import { createFileRoute, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { DrawingCanvas } from "@/components/kid/DrawingCanvas";
import { SaveDrawingDialog } from "@/components/kid/SaveDrawingDialog";
import { Celebration } from "@/components/kid/Celebration";

export const Route = createFileRoute("/_authed/kid/$childId/free")({
  validateSearch: (search) => (typeof search.title === "string" ? { title: search.title } : {}),
  component: FreeDrawing,
});

function FreeDrawing() {
  const { childId } = useParams({ from: "/_authed/kid/$childId/free" });
  const { title } = Route.useSearch();
  const { t } = useI18n();
  const [imageData, setImageData] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [celebrate, setCelebrate] = useState(false);

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h1 className="text-2xl font-black text-ink">{t("kid.drawFree")}</h1>
        <p className="text-xs font-bold text-ink/50">{t("kid.drawFreeDesc")}</p>
      </div>

      <DrawingCanvas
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
        activityType="free"
        defaultTitle={title || ""}
        onSaved={() => setCelebrate(true)}
      />
      <Celebration open={celebrate} onClose={() => setCelebrate(false)} />
    </div>
  );
}