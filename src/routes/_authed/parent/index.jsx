import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Baby, BookOpen, CalendarDays, ListChecks, Palette, Plus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useRecords } from "@/hooks/useRecords";
import { useI18n, formatDate } from "@/lib/i18n";
import { StatCard, Panel, EmptyState } from "@/components/dashboard/Panels";
import { Button } from "@/components/ui/button";
import { PrivateImage } from "@/components/media/PrivateImage";
import { CreativityCharts } from "@/components/parent/CreativityCharts";

export const Route = createFileRoute("/_authed/parent/")({
  component: ParentOverview,
});

function ParentOverview() {
  const { t, lang } = useI18n();
  const children = useRecords("Child", {}, { sort: "-created_date" });
  const drawings = useRecords("Drawing", {}, { sort: "-created_date", limit: 4 });
  const stories = useRecords("Story", {}, { sort: "-created_date", limit: 4 });
  const activities = useRecords("ActivityLog", {}, { sort: "-created_date", limit: 5 });
  const appointments = useRecords("Appointment", { status: { $in: ["pending", "confirmed", "reschedule_requested"] } }, { sort: "date", limit: 3 });
  const notifications = useRecords("Notification", {}, { sort: "-created_date", limit: 4 });

  const [counts, setCounts] = useState({ drawings: 0, stories: 0, activities: 0 });
  useEffect(() => {
    Promise.all([
      base44.entities.Drawing.count({}),
      base44.entities.Story.count({}),
      base44.entities.ActivityLog.count({}),
    ])
      .then(([d, s, a]) => setCounts({ drawings: d, stories: s, activities: a }))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Baby} label={t("parent.childrenCount")} value={children.items.length} tone="bg-grape/10 text-grape" />
        <StatCard icon={Palette} label={t("parent.drawingsCount")} value={counts.drawings} tone="bg-coral/10 text-coral" />
        <StatCard icon={BookOpen} label={t("parent.storiesCount")} value={counts.stories} tone="bg-sky/10 text-sky" />
        <StatCard icon={ListChecks} label={t("parent.completedCount")} value={counts.activities} tone="bg-mint/10 text-mint" />
      </div>

      <CreativityCharts />

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel
          title={t("parent.latestDrawings")}
          action={
            <Link to="/parent/activity" className="text-xs font-black text-grape hover:underline">
              {t("parent.view")}
            </Link>
          }
        >
          {drawings.items.length === 0 ? (
            <EmptyState text={t("parent.empty")} />
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {drawings.items.map((drawing) => (
                <Link key={drawing.id} to="/parent/activity" className="group overflow-hidden rounded-2xl border border-border">
                  <PrivateImage fileUri={drawing.image_url} alt={drawing.title || ""} className="h-24 w-full" />
                  <p className="truncate px-2 py-1.5 text-xs font-bold text-ink/70">{drawing.title || "—"}</p>
                </Link>
              ))}
            </div>
          )}
        </Panel>

        <Panel
          title={t("parent.latestStories")}
          action={
            <Link to="/parent/activity" className="text-xs font-black text-grape hover:underline">
              {t("parent.view")}
            </Link>
          }
        >
          {stories.items.length === 0 ? (
            <EmptyState text={t("parent.empty")} />
          ) : (
            <ul className="space-y-2">
              {stories.items.map((story) => (
                <li key={story.id} className="flex items-center gap-3 rounded-2xl bg-muted/60 px-3 py-2">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-sky/15 text-sky">📖</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink">{story.title}</p>
                    <p className="text-[11px] font-bold text-ink/45">{formatDate(story.created_date, lang)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title={t("parent.upcoming")}
          action={
            <Link to="/parent/appointments" className="text-xs font-black text-grape hover:underline">
              {t("parent.view")}
            </Link>
          }
        >
          {appointments.items.length === 0 ? (
            <EmptyState text={t("spec.noAppointments")} />
          ) : (
            <ul className="space-y-2">
              {appointments.items.map((appointment) => (
                <li key={appointment.id} className="rounded-2xl bg-muted/60 px-3 py-2">
                  <p className="text-sm font-bold text-ink">
                    {appointment.child_name} · {appointment.specialist_name}
                  </p>
                  <p className="text-[11px] font-bold text-ink/50">
                    {formatDate(appointment.date, lang)} — {appointment.time} · {t(`status.${appointment.status}`)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title={t("parent.latestNotifications")}>
          {notifications.items.length === 0 ? (
            <EmptyState text={t("parent.empty")} />
          ) : (
            <ul className="space-y-2">
              {notifications.items.map((notification) => (
                <li key={notification.id} className="rounded-2xl bg-muted/60 px-3 py-2">
                  <p className="text-sm font-bold text-ink">{notification.title}</p>
                  <p className="line-clamp-2 text-[11px] font-bold text-ink/50">{notification.body}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title={t("parent.lastActivity")}>
        {activities.items.length === 0 ? (
          <EmptyState text={t("parent.empty")} />
        ) : (
          <ul className="space-y-2">
            {activities.items.map((activity) => (
              <li key={activity.id} className="flex items-center justify-between gap-3 rounded-2xl bg-muted/60 px-3 py-2">
                <span className="truncate text-sm font-bold text-ink">{activity.title || activity.activity_type}</span>
                <span className="shrink-0 text-[11px] font-bold text-ink/45">{formatDate(activity.created_date, lang)}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {children.items.length === 0 && (
        <Link to="/parent/children">
          <Button className="h-12 w-full rounded-full font-black">
            <Plus className="me-2 h-4 w-4" />
            {t("parent.addChild")}
          </Button>
        </Link>
      )}

      <div className="flex items-center gap-2 text-xs font-bold text-ink/40">
        <CalendarDays className="h-4 w-4" />
        Asia/Riyadh
      </div>
    </div>
  );
}