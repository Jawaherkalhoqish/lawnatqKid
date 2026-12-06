import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CalendarDays, FileHeart, NotebookPen, ShieldAlert, Stethoscope } from "lucide-react";
import { listMyAppointments, listMyShares } from "@/lib/server-fns";
import { useAuth } from "@/lib/AuthContext";
import { useRecords } from "@/hooks/useRecords";
import { useI18n, formatDate } from "@/lib/i18n";
import { StatCard, Panel, EmptyState } from "@/components/dashboard/Panels";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/specialist/")({
  component: SpecialistOverview,
});

function SpecialistOverview() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const { items: profiles } = useRecords(
    "SpecialistProfile",
    { created_by_id: user?.id || "none" },
    {},
  );
  const profile = profiles[0];
  const notes = useRecords("SpecialistNote", {}, { sort: "-created_date", limit: 5 });
  const fetchAppointments = useServerFn(listMyAppointments);
  const fetchShares = useServerFn(listMyShares);
  const [appointments, setAppointments] = useState([]);
  const [shareCount, setShareCount] = useState(0);

  useEffect(() => {
    let alive = true;
    Promise.all([fetchAppointments(), fetchShares()])
      .then(([rows, shares]) => {
        if (!alive) return;
        setAppointments(Array.isArray(rows) ? rows : []);
        setShareCount(Array.isArray(shares) ? shares.length : 0);
      })
      .catch(() => null);
    return () => {
      alive = false;
    };
  }, [fetchAppointments, fetchShares]);

  const today = new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const upcoming = appointments.filter((item) => item.date >= today && item.status !== "cancelled");

  const statusTone =
    profile?.status === "approved"
      ? "bg-mint/15 text-mint"
      : profile?.status === "pending"
        ? "bg-sun/20 text-[#8a6400]"
        : "bg-destructive/10 text-destructive";

  return (
    <div className="space-y-5">
      {profile?.status !== "approved" && (
        <div className="lq-card flex items-start gap-3 border-sun/40 bg-sun/10 p-4">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#b07d00]" />
          <div>
            <p className="text-sm font-black text-ink">{t("auth.pendingTitle")}</p>
            <p className="mt-1 text-xs font-bold leading-relaxed text-ink/65">{t("spec.pendingNotice")}</p>
            {profile?.review_note && <p className="mt-1 text-xs font-bold text-ink/60">{profile.review_note}</p>}
          </div>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={CalendarDays} label={t("parent.upcoming")} value={upcoming.length} tone="bg-grape/10 text-grape" />
        <StatCard icon={NotebookPen} label={t("spec.notes")} value={notes.items.length} tone="bg-coral/10 text-coral" />
        <StatCard icon={FileHeart} label={t("spec.reports")} value={shareCount} tone="bg-sky/10 text-sky" />
        <StatCard
          icon={Stethoscope}
          label={t("parent.status")}
          value={profile ? t(`spec.${profile.status}`) : "—"}
          tone="bg-mint/10 text-mint"
        />
      </div>

      <Panel
        title={t("spec.upcoming")}
        action={
          <Link to="/specialist/appointments" className="text-xs font-black text-grape hover:underline">
            {t("parent.view")}
          </Link>
        }
      >
        {upcoming.length === 0 ? (
          <EmptyState text={t("spec.noAppointments")} />
        ) : (
          <ul className="space-y-2">
            {upcoming.slice(0, 4).map((appointment) => (
              <li key={appointment.id} className="rounded-2xl bg-muted/60 px-3 py-2">
                <p className="text-sm font-black text-ink">
                  {appointment.child_name} · {appointment.parent_name}
                </p>
                <p className="text-[11px] font-bold text-ink/50">
                  {formatDate(appointment.date, lang)} — {appointment.time} · {t(`status.${appointment.status}`)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title={t("spec.notes")}>
        {notes.items.length === 0 ? (
          <EmptyState text={t("parent.empty")} />
        ) : (
          <ul className="space-y-2">
            {notes.items.map((note) => (
              <li key={note.id} className="rounded-2xl bg-muted/60 px-3 py-2">
                <p className="text-sm leading-relaxed text-ink/75">{note.content}</p>
                <p className="mt-1 text-[11px] font-bold text-ink/45">
                  {note.child_name} · {formatDate(note.created_date, lang)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <div className={`inline-flex rounded-full px-3 py-1.5 text-xs font-black ${statusTone}`}>
        {profile ? t(`spec.${profile.status}`) : t("common.loading")}
      </div>

      <Link to="/specialist/profile">
        <Button variant="outline" className="h-11 w-full rounded-full font-black">
          {t("spec.profile")}
        </Button>
      </Link>
    </div>
  );
}