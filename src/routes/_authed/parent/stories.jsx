import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Star } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useRecords } from "@/hooks/useRecords";
import { useI18n, formatDate } from "@/lib/i18n";
import { ChildSelect } from "@/components/parent/ChildSelect";
import { EmptyState } from "@/components/dashboard/Panels";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/parent/stories")({
  component: StoriesPage,
});

function StoriesPage() {
  const { t, lang } = useI18n();
  const [childId, setChildId] = useState("all");
  const query = childId === "all" ? {} : { child_id: childId };
  const { items, reload } = useRecords("Story", query, { sort: "-created_date" });
  const [active, setActive] = useState(null);
  const [page, setPage] = useState(0);

  async function toggleFavorite(story) {
    await base44.entities.Story.update(story.id, { favorite: !story.favorite });
    reload();
  }

  return (
    <div className="space-y-5">
      <ChildSelect value={childId} onChange={setChildId} allowAll />

      {items.length === 0 ? (
        <EmptyState text={t("parent.empty")} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((story) => (
            <div key={story.id} className="lq-card flex flex-col p-5">
              <div className="mb-2 flex items-start justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-sky/10 text-xl">
                  {story.story_type === "complete_story" ? "📚" : "✨"}
                </span>
                <button
                  type="button"
                  onClick={() => toggleFavorite(story)}
                  aria-label={t("kid.library")}
                  className={`grid h-9 w-9 place-items-center rounded-full ${story.favorite ? "bg-sun/20 text-[#b07d00]" : "bg-muted text-ink/35"}`}
                >
                  <Star className={`h-4 w-4 ${story.favorite ? "fill-current" : ""}`} />
                </button>
              </div>
              <h3 className="text-base font-black text-ink">{story.title}</h3>
              <p className="mt-1 text-[11px] font-bold text-ink/45">
                {formatDate(story.created_date, lang)} · {(story.pages || []).length} {t("kid.page")}
              </p>
              <Button
                variant="outline"
                className="mt-4 h-11 rounded-full font-black"
                onClick={() => {
                  setActive(story);
                  setPage(0);
                }}
              >
                {t("parent.view")}
              </Button>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!active} onOpenChange={(value) => !value && setActive(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{active?.title}</DialogTitle>
          </DialogHeader>
          {active && (
            <div className="space-y-4">
              <div className="rounded-3xl bg-gradient-to-br from-[#F3E9FF] to-[#EAF6FF] p-6 text-center">
                <div className="mb-3 text-4xl">{active.pages?.[page]?.emoji || "✨"}</div>
                <p className="min-h-24 text-base leading-loose text-ink/80">{active.pages?.[page]?.text}</p>
              </div>
              <div className="flex items-center justify-between gap-2">
                <Button variant="outline" className="rounded-full" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
                  {t("kid.back")}
                </Button>
                <span className="text-xs font-bold text-ink/45">
                  {page + 1} / {(active.pages || []).length}
                </span>
                <Button
                  className="rounded-full"
                  disabled={page >= (active.pages || []).length - 1}
                  onClick={() => setPage((p) => p + 1)}
                >
                  {t("kid.next")}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}