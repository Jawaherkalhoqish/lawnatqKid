import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { FileHeart, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getSharedChildReport, listMyShares } from "@/lib/server-fns";
import { useI18n } from "@/lib/i18n";
import { ChildFile } from "@/components/specialist/ChildFile";
import { EmptyState } from "@/components/dashboard/Panels";

export const Route = createFileRoute("/_authed/specialist/reports")({
  component: SharedReports,
});

// Each child has one independent file; the list on the side switches between
// files without mixing their data.
function SharedReports() {
  const { t } = useI18n();
  const [shares, setShares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState("");
  const [report, setReport] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    listMyShares({})
      .then((rows) => {
        const list = Array.isArray(rows) ? rows : [];
        setShares(list);
        setActiveId(list[0]?.id || "");
      })
      .catch(() => setShares([]))
      .finally(() => setLoading(false));
  }, []);

  const load = useCallback(async (shareId) => {
    if (!shareId) return;
    setBusy(true);
    setReport(null);
    try {
      const result = await getSharedChildReport({ data: { share_id: shareId } });
      if (!result?.ok) {
        toast.error(t("spec.noPermission"));
        return;
      }
      setReport(result);
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }, [t]);

  useEffect(() => {
    load(activeId);
  }, [activeId, load]);

  if (loading) return <p className="text-sm font-bold text-ink/40">{t("common.loading")}</p>;

  return (
    <div className="space-y-4">
      <div className="lq-card flex items-start gap-3 bg-sky/10 p-4">
        <FileHeart className="mt-0.5 h-5 w-5 shrink-0 text-sky" />
        <p className="text-xs font-bold leading-relaxed text-ink/65">{t("spec.noteVisibility")}</p>
      </div>

      {shares.length === 0 ? (
        <EmptyState text={t("spec.noShares")} />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
          <aside className="lq-card h-fit p-3">
            <p className="mb-2 px-1 text-[11px] font-black text-ink/40">{t("spec.childrenFiles")}</p>
            <ul className="space-y-1">
              {shares.map((share) => (
                <li key={share.id}>
                  <button
                    type="button"
                    onClick={() => setActiveId(share.id)}
                    className={`w-full rounded-2xl px-3 py-2 text-start transition ${
                      activeId === share.id ? "bg-grape text-white" : "text-ink/70 hover:bg-muted"
                    }`}
                  >
                    <span className="block truncate text-xs font-black">{share.child_name || "—"}</span>
                    <span
                      className={`block truncate text-[10px] font-bold ${
                        activeId === share.id ? "text-white/70" : "text-ink/40"
                      }`}
                    >
                      {(share.scope || []).join(" · ")}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <div className="min-w-0">
            {busy && !report ? (
              <div className="lq-card grid place-items-center p-10 text-ink/40">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            ) : report ? (
              <ChildFile report={report} onReload={() => load(activeId)} />
            ) : (
              <EmptyState text={t("spec.pickChildFile")} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}