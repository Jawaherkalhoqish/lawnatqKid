import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2, Share2, ShieldCheck, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { generateDescriptiveSummary } from "@/lib/server-fns";
import { useRecords } from "@/hooks/useRecords";
import { useI18n, formatDate } from "@/lib/i18n";
import { ChildSelect } from "@/components/parent/ChildSelect";
import { EmptyState } from "@/components/dashboard/Panels";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_authed/parent/notes")({
  component: NotesPage,
});

const SCOPES = [
  { key: "drawings", ar: "الرسومات", en: "Drawings" },
  { key: "stories", ar: "القصص", en: "Stories" },
  { key: "moods", ar: "اختيارات المشاعر", en: "Mood check-ins" },
  { key: "activities", ar: "سجل الأنشطة", en: "Activity log" },
];

function NotesPage() {
  const { t, lang } = useI18n();
  const { items: children } = useRecords("Child", {}, { sort: "-created_date" });
  const [childId, setChildId] = useState("");
  useEffect(() => {
    if (!childId && children[0]) setChildId(children[0].id);
  }, [children, childId]);

  const drawings = useRecords("Drawing", childId ? { child_id: childId } : { child_id: "none" }, { sort: "-created_date", limit: 12 });
  const shares = useRecords("ReportShare", {}, { sort: "-created_date" });
  const notes = useRecords("SpecialistNote", {}, { sort: "-created_date" });
  const specialists = useRecords("SpecialistProfile", { status: "approved" }, {});
  const [summary, setSummary] = useState(null);
  const [busy, setBusy] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [specialistId, setSpecialistId] = useState("");
  const [scope, setScope] = useState(["drawings", "stories"]);

  async function summarize() {
    if (!childId) return;
    setBusy(true);
    try {
      const result = await generateDescriptiveSummary({ data: { child_id: childId, lang } });
      if (!result?.ok) {
        toast.error(result?.reason === "no_content" ? t("parent.empty") : t("common.error"));
        return;
      }
      setSummary(result);
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  async function createShare() {
    const specialist = specialists.items.find((item) => item.id === specialistId);
    if (!specialist || !childId) {
      toast.error(t("common.selectSpecialist"));
      return;
    }
    const child = children.find((item) => item.id === childId);
    const me = await base44.auth.me();
    await base44.entities.ReportShare.create({
      parent_id: me.id,
      child_id: childId,
      child_name: child?.name || "",
      specialist_id: specialist.created_by_id,
      specialist_name: specialist.full_name,
      scope,
      status: "active",
    });
    toast.success(t("common.saved"));
    setShareOpen(false);
    shares.reload();
  }

  async function revoke(share) {
    await base44.entities.ReportShare.update(share.id, { status: "revoked" });
    toast.success(t("common.saved"));
    shares.reload();
  }

  return (
    <div className="space-y-5">
      <div className="lq-card flex items-start gap-3 border-sun/40 bg-sun/10 p-4">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#b07d00]" />
        <p className="text-xs font-bold leading-relaxed text-ink/70">{t("parent.notesDisclaimer")}</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <ChildSelect value={childId} onChange={setChildId} />
        <Button onClick={summarize} disabled={busy || !childId} className="h-11 rounded-full font-black">
          {busy ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <Sparkles className="me-2 h-4 w-4" />}
          {t("parent.summarize")}
        </Button>
      </div>

      {summary && (
        <div className="lq-card space-y-3 bg-gradient-to-br from-[#F3E9FF] to-white p-5">
          <p className="text-xs font-black text-ink/45">{t("parent.summaryHint")}</p>
          <p className="text-sm leading-loose text-ink/80">{summary.summary}</p>
          <div className="flex flex-wrap gap-1.5">
            {summary.themes.map((theme) => (
              <Badge key={theme} className="rounded-full bg-grape/10 text-[10px] font-black text-grape">
                {theme}
              </Badge>
            ))}
          </div>
          {summary.words.length > 0 && (
            <div>
              <p className="mb-1 text-[10px] font-black text-ink/45">{t("parent.childWords")}</p>
              <p className="text-xs font-bold text-ink/60">{summary.words.join(" · ")}</p>
            </div>
          )}
        </div>
      )}

      <div className="lq-card p-5">
        <h2 className="mb-3 text-base font-black text-ink">{t("parent.reviewDrawings")}</h2>
        {drawings.items.length === 0 ? (
          <EmptyState text={t("parent.empty")} />
        ) : (
          <ul className="space-y-2">
            {drawings.items.map((drawing) => (
              <li key={drawing.id} className="rounded-2xl bg-muted/60 px-3 py-2">
                <p className="text-sm font-black text-ink">{drawing.title || "—"}</p>
                <p className="text-[11px] font-bold text-ink/45">{formatDate(drawing.created_date, lang)}</p>
                {drawing.description && <p className="mt-1 text-xs leading-relaxed text-ink/65">“{drawing.description}”</p>}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="lq-card p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-base font-black text-ink">{t("parent.activeShares")}</h2>
          <Dialog open={shareOpen} onOpenChange={setShareOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="h-10 rounded-full text-xs font-black">
                <Share2 className="me-1.5 h-3.5 w-3.5" />
                {t("parent.shareReport")}
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-3xl sm:max-w-md">
              <DialogHeader>
                <DialogTitle>
                  {t("parent.shareReport")}
                  {children.find((item) => item.id === childId)?.name
                    ? ` · ${children.find((item) => item.id === childId).name}`
                    : ""}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label className="mb-1.5 block text-sm font-bold text-ink/70">{t("common.selectSpecialist")}</Label>
                  <Select value={specialistId} onValueChange={setSpecialistId}>
                    <SelectTrigger className="lq-input">
                      <SelectValue placeholder={t("common.selectSpecialist")} />
                    </SelectTrigger>
                    <SelectContent>
                      {specialists.items.map((specialist) => (
                        <SelectItem key={specialist.id} value={specialist.id}>
                          {specialist.full_name} · {specialist.specialty}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="mb-1.5 block text-sm font-bold text-ink/70">{t("parent.shareScope")}</Label>
                  <div className="space-y-2">
                    {SCOPES.map((item) => (
                      <label key={item.key} className="flex items-center gap-2 rounded-2xl bg-muted/60 px-3 py-2 text-sm font-bold text-ink/70">
                        <Checkbox
                          checked={scope.includes(item.key)}
                          onCheckedChange={(checked) =>
                            setScope((prev) => (checked ? [...prev, item.key] : prev.filter((key) => key !== item.key)))
                          }
                        />
                        {item[lang]}
                      </label>
                    ))}
                  </div>
                </div>
                <Button onClick={createShare} className="h-12 w-full rounded-full font-black">
                  {t("common.confirm")}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
        {shares.items.length === 0 ? (
          <EmptyState text={t("parent.empty")} />
        ) : (
          <ul className="space-y-2">
            {shares.items.map((share) => (
              <li key={share.id} className="flex flex-wrap items-center gap-2 rounded-2xl bg-muted/60 px-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-black text-ink">
                    {share.specialist_name} · {share.child_name}
                  </p>
                  <p className="text-[11px] font-bold text-ink/45">{(share.scope || []).join(" · ")}</p>
                </div>
                <Badge className={`rounded-full text-[10px] font-black ${share.status === "active" ? "bg-mint/15 text-mint" : "bg-muted text-ink/50"}`}>
                  {t(`status.${share.status}`)}
                </Badge>
                {share.status === "active" && (
                  <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-destructive" onClick={() => revoke(share)} aria-label={t("parent.revokeShare")}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="lq-card p-5">
        <h2 className="mb-3 text-base font-black text-ink">{t("parent.specNotes")}</h2>
        {notes.items.length === 0 ? (
          <EmptyState text={t("parent.empty")} />
        ) : (
          <ul className="space-y-2">
            {notes.items.map((note) => (
              <li key={note.id} className="rounded-2xl bg-sky/10 px-3 py-2">
                {note.title && <p className="text-xs font-black text-ink">{note.title}</p>}
                <p className="text-sm leading-relaxed text-ink/80">{note.content}</p>
                <p className="mt-1 text-[11px] font-bold text-ink/45">
                  {note.specialist_name} · {formatDate(note.created_date, lang)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}