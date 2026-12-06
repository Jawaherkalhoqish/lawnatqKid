import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { ChildSelect } from "@/components/parent/ChildSelect";
import { ActivityDrawings } from "@/components/parent/ActivityDrawings";
import { ActivityStories } from "@/components/parent/ActivityStories";

export const Route = createFileRoute("/_authed/parent/activity")({
  component: ActivityPage,
});

function ActivityPage() {
  const { t } = useI18n();
  const [childId, setChildId] = useState("all");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-ink">{t("parent.activity")}</h2>
          <p className="text-xs font-bold text-ink/50">{t("parent.activitySub")}</p>
        </div>
        <ChildSelect value={childId} onChange={setChildId} allowAll />
      </div>

      <ActivityDrawings childId={childId} />
      <ActivityStories childId={childId} />
    </div>
  );
}