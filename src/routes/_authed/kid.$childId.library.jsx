import { createFileRoute, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { useRecords } from "@/hooks/useRecords";
import { useI18n, formatDate } from "@/lib/i18n";
import { PrivateImage } from "@/components/media/PrivateImage";
import { StoryReader } from "@/components/kid/StoryReader";
import { EmptyState } from "@/components/dashboard/Panels";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_authed/kid/$childId/library")({
  component: LibraryPage,
});

function LibraryPage() {
  const { childId } = useParams({ from: "/_authed/kid/$childId/library" });
  const { t, lang } = useI18n();
  const [tab, setTab] = useState("drawings");
  const drawings = useRecords("Drawing", { child_id: childId }, { sort: "-created_date" });
  const stories = useRecords("Story", { child_id: childId }, { sort: "-created_date" });
  const [activeDrawing, setActiveDrawing] = useState(null);
  const [activeStory, setActiveStory] = useState(null);

  return (
    <div className="space-y-4">
      <h1 className="text-center text-2xl font-black text-ink">{t("kid.library")}</h1>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mx-auto flex w-fit rounded-full bg-white p-1 shadow-sm">
          <TabsTrigger value="drawings" className="rounded-full px-4 text-xs font-black">
            {t("parent.drawings")}
          </TabsTrigger>
          <TabsTrigger value="stories" className="rounded-full px-4 text-xs font-black">
            {t("parent.stories")}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {tab === "drawings" ? (
        drawings.items.length === 0 ? (
          <EmptyState text={t("kid.empty")} />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {drawings.items.map((drawing) => (
              <button key={drawing.id} type="button" onClick={() => setActiveDrawing(drawing)} className="lq-card lq-card-hover overflow-hidden text-start">
                <PrivateImage fileUri={drawing.image_url} alt={drawing.title || ""} className="h-28 w-full" />
                <span className="block truncate px-2 py-1.5 text-[11px] font-black text-ink/70">{drawing.title || "—"}</span>
              </button>
            ))}
          </div>
        )
      ) : stories.items.length === 0 ? (
        <EmptyState text={t("kid.empty")} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {stories.items.map((story) => (
            <button key={story.id} type="button" onClick={() => setActiveStory(story)} className="lq-card lq-card-hover flex items-center gap-3 p-4 text-start">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sky/10 text-2xl">{story.pages?.[0]?.emoji || "📖"}</span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-black text-ink">{story.title}</span>
                <span className="text-[11px] font-bold text-ink/45">
                  {(story.pages || []).length} {t("kid.page")} · {formatDate(story.created_date, lang)}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}

      <Dialog open={!!activeDrawing} onOpenChange={(value) => !value && setActiveDrawing(null)}>
        <DialogContent className="rounded-3xl sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{activeDrawing?.title || "—"}</DialogTitle>
          </DialogHeader>
          {activeDrawing && (
            <div className="space-y-2">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-muted">
                <PrivateImage fileUri={activeDrawing.image_url} alt={activeDrawing.title || ""} fittingType="fit" className="h-full w-full" />
              </div>
              {activeDrawing.description && <p className="text-sm leading-relaxed text-ink/70">“{activeDrawing.description}”</p>}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!activeStory} onOpenChange={(value) => !value && setActiveStory(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{activeStory?.title}</DialogTitle>
          </DialogHeader>
          {activeStory && <StoryReader pages={activeStory.pages} onFinish={() => setActiveStory(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}