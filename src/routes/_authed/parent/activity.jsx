import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useRecords } from "@/hooks/useRecords";
import { useI18n } from "@/lib/i18n";
import { ActivityDrawings } from "@/components/parent/ActivityDrawings";
import { ActivityStories } from "@/components/parent/ActivityStories";
import { ChildActivity } from "@/components/parent/ChildActivity";
import { ChildReports } from "@/components/parent/ChildReports";
import { EmptyState } from "@/components/dashboard/Panels";

export const Route = createFileRoute("/_authed/parent/activity")({
  component: ActivityPage,
});

// Each child has their own file: the switcher above shows one child at a time
// so no child's activity ever appears inside a sibling's file.
function ActivityPage() {
  const { t } = useI18n();
  const { items: children, loading } = useRecords("Child", {}, { sort: "-created_date" });
  const [childId, setChildId] = useState("");

  useEffect(() => {
    if (!childId && children[0]) setChildId(children[0].id);
  }, [children, childId]);

  const activeChild = children.find((child) => child.id === childId);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-black text-ink">{t("parent.activity")}</h2>
        <p className="text-xs font-bold text-ink/50">{t("parent.activitySub")}</p>
      </div>

      {!loading && children.length === 0 ? (
        <EmptyState text={t("parent.noChildren")} />
      ) : (
        <>
          <div className="lq-no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {children.map((child) => (
              <button
                key={child.id}
                type="button"
                onClick={() => setChildId(child.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-black transition ${
                  childId === child.id ? "bg-grape text-white" : "bg-white text-ink/60 shadow-sm hover:text-grape"
                }`}
              >
                {child.name}
              </button>
            ))}
          </div>

          {activeChild ? (
            <div className="space-y-6">
              <div className="lq-card flex items-center justify-between gap-3 bg-grape/5 p-4">
                <p className="text-sm font-black text-ink">{activeChild.name}</p>
                <p className="text-[11px] font-bold text-ink/50">
                  {t("parent.age")} {activeChild.age}
                </p>
              </div>
              <ActivityDrawings childId={activeChild.id} />
              <ActivityStories childId={activeChild.id} />
              <ChildActivity childId={activeChild.id} />
              <ChildReports childId={activeChild.id} />
            </div>
          ) : (
            <p className="text-sm font-bold text-ink/40">{t("common.loading")}</p>
          )}
        </>
      )}
    </div>
  );
}