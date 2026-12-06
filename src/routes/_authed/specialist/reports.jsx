import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { FileHeart, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { addSpecialistNote, getSharedChildReport, listMyShares } from "@/lib/server-fns";
import { useI18n, formatDate } from "@/lib/i18n";
import { PrivateImage } from "@/components/media/PrivateImage";
import { moodByKey } from "@/lib/kidData";
import { EmptyState } from "@/components/dashboard/Panels";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authed/specialist/reports")({
  component: SharedReports,
});

function SharedReports() {
  const { t, lang } = useI18n();
  const [shares, setShares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState(null);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    listMyShares({})
      .then(setShares)
      .catch(() => setShares([]))
      .finally(() => setLoading(false));
  }, []);

  async function openShare(share) {
    setOpen(true);
    setReport(null);
    setNote("");
    try {
      const result = await getSharedChildReport({ data: { share_id: share.id } });
      if (!result?.ok) {
        toast.error(t("spec.noPermission"));
        setOpen(false);
        return;
      }
      setReport(result);
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    }
  }

  async function saveNote() {
    if (!note.trim() || !report) return;
    setBusy(true);
    try {
      const result = await addSpecialistNote({ data: { share_id: report.share.id, content: note.trim() } });
      if (!result?.ok) {
        toast.error(t("spec.noPermission"));
        return;
      }
      toast.success(t("common.saved"));
      setNote("");
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p className="text-sm font-bold text-ink/40">{t("common.loading")}</p>;

  return (
    <div className="space-y-4">
      <div className="lq-card flex items-start gap-3 bg-sky/10 p-4">
        <FileHeart className="mt-0.5 h-5 w-5 shrink-0 text-sky" />
        <p className="text-xs font-bold leading-relaxed text-ink/65">{t("spec.reportsEmpty")}</p>
      </div>

      {shares.length === 0 ? (
        <EmptyState text={t("spec.noShares")} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {shares.map((share) => (
            <button
              key={share.id}
              type="button"
              onClick={() => openShare(share)}
              className="lq-card lq-card-hover p-5 text-start"
            >
              <p className="text-base font-black text-ink">{share.child_name || "—"}</p>
              <p className="mt-1 text-[11px] font-bold text-ink/45">{formatDate(share.created_date, lang)}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {(share.scope || []).map((scope) => (
                  <Badge key={scope} className="rounded-full bg-grape/10 text-[10px] font-black text-grape">
                    {scope}
                  </Badge>
                ))}
              </div>
            </button>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{report?.child?.name || "—"}</DialogTitle>
          </DialogHeader>
          {!report ? (
            <p className="py-6 text-center text-sm font-bold text-ink/40">{t("common.loading")}</p>
          ) : (
            <div className="space-y-4">
              <p className="text-xs font-bold text-ink/50">
                {t("spec.shareScopeLabel")}: {(report.share.scope || []).join(" · ")}
              </p>

              {report.drawings.length > 0 && (
                <section>
                  <h3 className="mb-2 text-sm font-black text-ink">{t("parent.drawings")}</h3>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {report.drawings.map((drawing) => (
                      <div key={drawing.id} className="overflow-hidden rounded-2xl border border-border">
                        <PrivateImage fileUri={drawing.image_url} alt={drawing.title || ""} className="h-24 w-full" />
                        <p className="truncate px-2 py-1 text-[10px] font-bold text-ink/60">{drawing.title || "—"}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {report.stories.length > 0 && (
                <section>
                  <h3 className="mb-2 text-sm font-black text-ink">{t("parent.stories")}</h3>
                  <ul className="space-y-1">
                    {report.stories.map((story) => (
                      <li key={story.id} className="rounded-2xl bg-muted/60 px-3 py-2 text-xs font-bold text-ink/65">
                        {story.title}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {report.moods.length > 0 && (
                <section>
                  <h3 className="mb-2 text-sm font-black text-ink">{t("parent.moods")}</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {report.moods.map((mood) => (
                      <span key={mood.id} className="rounded-full bg-muted px-2 py-1 text-[10px] font-bold text-ink/60">
                        {moodByKey(mood.mood)?.emoji} {moodByKey(mood.mood)?.[lang]} · {mood.phase}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              <section>
                <h3 className="mb-2 text-sm font-black text-ink">{t("spec.addNote")}</h3>
                <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="rounded-2xl" maxLength={2000} placeholder={t("spec.writeNote")} />
                <Button onClick={saveNote} disabled={busy} className="mt-2 h-11 w-full rounded-full font-black">
                  {busy ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <Send className="me-2 h-4 w-4" />}
                  {t("common.submit")}
                </Button>
              </section>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}