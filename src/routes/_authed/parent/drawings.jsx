import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useRecords } from "@/hooks/useRecords";
import { useI18n, formatDate } from "@/lib/i18n";
import { ACTIVITY_LABELS } from "@/lib/kidData";
import { PrivateImage } from "@/components/media/PrivateImage";
import { DrawingUploader } from "@/components/parent/DrawingUploader";
import { ChildSelect } from "@/components/parent/ChildSelect";
import { EmptyState } from "@/components/dashboard/Panels";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authed/parent/drawings")({
  component: DrawingsPage,
});

function DrawingsPage() {
  const { t, lang } = useI18n();
  const [childId, setChildId] = useState("all");
  const query = childId === "all" ? {} : { child_id: childId };
  const { items, reload } = useRecords("Drawing", query, { sort: "-created_date" });
  const { items: children } = useRecords("Child", {}, { sort: "-created_date" });
  const [open, setOpen] = useState(false);
  const [uploadChild, setUploadChild] = useState("");
  const [active, setActive] = useState(null);

  async function handleUploaded(fileUri) {
    const child = uploadChild || children[0]?.id;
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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ChildSelect value={childId} onChange={setChildId} allowAll />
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
              <ChildSelect value={uploadChild || children[0]?.id || ""} onChange={setUploadChild} />
              <DrawingUploader onUploaded={handleUploaded} />
              <p className="text-[11px] font-bold text-ink/40">UploadPrivateFile — stored privately</p>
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
              onClick={() => setActive(drawing)}
              className="lq-card lq-card-hover overflow-hidden text-start"
            >
              <PrivateImage fileUri={drawing.image_url} alt={drawing.title || ""} className="h-44 w-full" />
              <div className="p-4">
                <p className="truncate text-sm font-black text-ink">{drawing.title || "—"}</p>
                <p className="mt-0.5 text-[11px] font-bold text-ink/45">{formatDate(drawing.created_date, lang)}</p>
                <Badge className="mt-2 rounded-full bg-grape/10 text-[10px] font-black text-grape">
                  {(ACTIVITY_LABELS[drawing.activity_type === "free" ? "free_drawing" : drawing.activity_type === "complete" ? "complete_drawing" : "upload"] || {})[lang] || drawing.activity_type}
                </Badge>
                {drawing.description && <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink/60">{drawing.description}</p>}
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
              <PrivateImage fileUri={active.image_url} alt={active.title || ""} fittingType="fit" className="w-full rounded-2xl" />
              <dl className="grid grid-cols-2 gap-2 text-sm">
                <Info label={t("parent.date")} value={formatDate(active.created_date, lang)} />
                <Info label={t("parent.type")} value={active.activity_type} />
              </dl>
              {active.description && (
                <div className="rounded-2xl bg-muted/70 p-4">
                  <p className="mb-1 text-xs font-black text-ink/50">{t("parent.childWords")}</p>
                  <p className="text-sm leading-relaxed text-ink/75">{active.description}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-2xl bg-muted/60 px-3 py-2">
      <dt className="text-[10px] font-bold text-ink/45">{label}</dt>
      <dd className="text-xs font-black text-ink/80">{value}</dd>
    </div>
  );
}