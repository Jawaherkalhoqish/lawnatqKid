import { useState } from "react";
import { Baby, FileText, History, Loader2, Mail, NotebookPen, Pencil, Phone, User } from "lucide-react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { addSpecialistNote, updateSpecialistNote } from "@/lib/server-fns";
import { useI18n, formatDate, formatDateTime } from "@/lib/i18n";
import { PrivateImage } from "@/components/media/PrivateImage";
import { moodByKey } from "@/lib/kidData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

function Field({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2 rounded-2xl bg-muted/50 px-3 py-2">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-grape" />
      <div className="min-w-0">
        <p className="text-[10px] font-black text-ink/40">{label}</p>
        <p className="truncate text-xs font-bold text-ink/75">{value || "—"}</p>
      </div>
    </div>
  );
}

function Section({ icon: Icon, title, action, children }) {
  return (
    <section className="lq-card p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-sm font-black text-ink">
          <Icon className="h-4 w-4 text-grape" />
          {title}
        </h3>
        {action}
      </div>
      {children}
    </section>
  );
}

// One saved note or report inside the child's file, with an inline edit action.
function EntryList({ entries, emptyText, onEdit, lang }) {
  if (entries.length === 0) {
    return <p className="rounded-2xl bg-muted/50 px-3 py-2 text-[11px] font-bold text-ink/45">{emptyText}</p>;
  }
  return (
    <ul className="space-y-2">
      {entries.map((entry) => (
        <li key={entry.id} className="rounded-2xl bg-muted/50 px-3 py-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              {entry.title && <p className="text-xs font-black text-ink">{entry.title}</p>}
              <p className="whitespace-pre-line text-xs leading-relaxed text-ink/75">{entry.content}</p>
            </div>
            <button
              type="button"
              onClick={() => onEdit(entry)}
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-ink/50 hover:text-grape"
              aria-label="edit"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1 text-[10px] font-bold text-ink/40">
            {entry.specialist_name ? `${entry.specialist_name} · ` : ""}
            {formatDateTime(entry.updated_date || entry.created_date, lang)}
          </p>
        </li>
      ))}
    </ul>
  );
}

export function ChildFile({ report, onReload }) {
  const { t, lang } = useI18n();
  const createEntry = useServerFn(addSpecialistNote);
  const saveEntry = useServerFn(updateSpecialistNote);
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);

  const child = report.child;
  const parent = report.parent;
  const notes = report.notes || [];
  const reports = report.reports || [];
  const drawings = report.drawings || [];
  const stories = report.stories || [];
  const moods = report.moods || [];
  const activities = report.activities || [];

  function startNew(kind) {
    setDraft({ kind, id: "", title: "", content: "" });
  }

  function startEdit(kind, entry) {
    setDraft({ kind, id: entry.id, title: entry.title || "", content: entry.content || "" });
  }

  async function save() {
    if (!draft || busy) return;
    const content = draft.content.trim();
    if (content.length < 2) {
      toast.error(t("common.error"));
      return;
    }
    setBusy(true);
    try {
      const result = draft.id
        ? await saveEntry({ data: { id: draft.id, content, title: draft.title.trim() } })
        : await createEntry({
            data: { share_id: report.share.id, content, kind: draft.kind, title: draft.title.trim() },
          });
      if (!result?.ok) {
        toast.error(t("spec.noPermission"));
        return;
      }
      toast.success(t("common.saved"));
      setDraft(null);
      onReload?.();
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  const editor = (kind) =>
    draft?.kind === kind ? (
      <div className="mb-3 space-y-2 rounded-2xl border border-grape/30 bg-grape/5 p-3">
        {kind === "report" && (
          <Input
            value={draft.title}
            onChange={(event) => setDraft({ ...draft, title: event.target.value })}
            placeholder={t("spec.reportTitleHint")}
            maxLength={160}
            className="lq-input h-10"
          />
        )}
        <Textarea
          value={draft.content}
          onChange={(event) => setDraft({ ...draft, content: event.target.value })}
          rows={4}
          maxLength={2000}
          placeholder={t("spec.writeNote")}
          className="rounded-2xl bg-white"
        />
        <div className="flex gap-2">
          <Button onClick={save} disabled={busy} className="h-10 flex-1 rounded-full text-xs font-black">
            {busy ? <Loader2 className="me-1.5 h-3.5 w-3.5 animate-spin" /> : null}
            {draft.id ? t("spec.saveChanges") : t("common.save")}
          </Button>
          <Button variant="outline" onClick={() => setDraft(null)} className="h-10 rounded-full text-xs font-black">
            {t("common.cancel")}
          </Button>
        </div>
      </div>
    ) : null;

  return (
    <div className="space-y-3">
      <div className="lq-card bg-grape/5 p-4">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-2xl bg-white text-grape">
            {child?.photo ? (
              <PrivateImage fileUri={child.photo} alt={child.name || ""} className="h-full w-full" />
            ) : (
              <Baby className="h-6 w-6" />
            )}
          </span>
          <div className="min-w-0">
            <p className="text-base font-black text-ink">{child?.name || report.share.child_name || "—"}</p>
            <p className="text-[11px] font-bold text-ink/50">
              {parent?.full_name ? `${t("spec.parentName")}: ${parent.full_name}` : report.share.child_name}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Section icon={Baby} title={t("spec.childData")}>
          <div className="space-y-2">
            <Field icon={Baby} label={t("spec.childName")} value={child?.name} />
            <Field icon={User} label={t("parent.age")} value={child?.age} />
            <Field icon={FileText} label={t("spec.shareScopeLabel")} value={(report.share.scope || []).join(" · ")} />
          </div>
        </Section>
        <Section icon={User} title={t("spec.parentData")}>
          <div className="space-y-2">
            <Field icon={User} label={t("spec.parentName")} value={parent?.full_name} />
            <Field icon={Mail} label={t("auth.email")} value={parent?.email} />
            <Field icon={Phone} label={t("spec.parentPhone")} value={parent?.phone} />
          </div>
        </Section>
      </div>

      {(drawings.length > 0 || stories.length > 0) && (
        <Section icon={FileText} title={t("spec.sharedContent")}>
          {drawings.length > 0 && (
            <div className="mb-3 grid grid-cols-3 gap-2">
              {drawings.slice(0, 6).map((drawing) => (
                <div key={drawing.id} className="overflow-hidden rounded-2xl border border-border bg-white">
                  <div className="aspect-square w-full">
                    <PrivateImage fileUri={drawing.image_url} alt={drawing.title || ""} className="h-full w-full" />
                  </div>
                  <p className="truncate px-2 py-1 text-[10px] font-black text-ink/60">{drawing.title || "—"}</p>
                </div>
              ))}
            </div>
          )}
          {stories.length > 0 && (
            <ul className="space-y-1">
              {stories.map((story) => (
                <li key={story.id} className="truncate rounded-xl bg-muted/50 px-3 py-1.5 text-[11px] font-bold text-ink/65">
                  {story.title}
                </li>
              ))}
            </ul>
          )}
          {moods.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {moods.slice(0, 8).map((mood) => (
                <span key={mood.id} className="rounded-full bg-muted px-2 py-1 text-[10px] font-bold text-ink/60">
                  {moodByKey(mood.mood)?.[lang] || mood.mood}
                </span>
              ))}
            </div>
          )}
        </Section>
      )}

      <Section
        icon={NotebookPen}
        title={t("spec.childNotes")}
        action={
          <Button variant="outline" onClick={() => startNew("note")} className="h-8 rounded-full px-3 text-[11px] font-black">
            {t("spec.newNote")}
          </Button>
        }
      >
        {editor("note")}
        <EntryList entries={notes} emptyText={t("spec.noNotes")} onEdit={(entry) => startEdit("note", entry)} lang={lang} />
      </Section>

      <Section
        icon={FileText}
        title={t("spec.childReports")}
        action={
          <Button variant="outline" onClick={() => startNew("report")} className="h-8 rounded-full px-3 text-[11px] font-black">
            {t("spec.newReport")}
          </Button>
        }
      >
        {editor("report")}
        <EntryList entries={reports} emptyText={t("spec.noReports")} onEdit={(entry) => startEdit("report", entry)} lang={lang} />
      </Section>

      <Section icon={History} title={t("spec.followUp")}>
        {activities.length === 0 ? (
          <p className="rounded-2xl bg-muted/50 px-3 py-2 text-[11px] font-bold text-ink/45">{t("spec.noFollowUp")}</p>
        ) : (
          <ol className="space-y-1.5 border-s-2 border-border ps-3">
            {activities.slice(0, 20).map((activity) => (
              <li key={activity.id} className="relative">
                <span className="absolute -start-[17px] top-1.5 h-2 w-2 rounded-full bg-grape" />
                <p className="text-[11px] font-black text-ink/70">{activity.title || activity.activity_type}</p>
                <p className="text-[10px] font-bold text-ink/40">
                  {formatDate(activity.completed_at || activity.created_date, lang)}
                </p>
              </li>
            ))}
          </ol>
        )}
      </Section>
    </div>
  );
}