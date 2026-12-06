import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  Bell,
  CalendarDays,
  Clock,
  FileHeart,
  LayoutDashboard,
  Loader2,
  MessageSquare,
  NotebookPen,
  Settings,
  UserRound,
} from "lucide-react";
import { getMySpecialistProfile } from "@/lib/specialist-fns";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { SpecialistStatusPanel } from "@/components/specialists/SpecialistStatusPanel";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authed/specialist")({
  ssr: false,
  component: SpecialistLayout,
});

function SpecialistLayout() {
  const { t } = useI18n();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const fetchMine = useServerFn(getMySpecialistProfile);
  const [profile, setProfile] = useState(undefined);

  useEffect(() => {
    let alive = true;
    fetchMine()
      .then((value) => alive && setProfile(value))
      .catch(() => alive && setProfile(null));
    return () => {
      alive = false;
    };
  }, [fetchMine]);

  const nav = [
    { to: "/specialist", label: t("spec.home"), icon: LayoutDashboard },
    { to: "/specialist/profile", label: t("spec.profile"), icon: UserRound },
    { to: "/specialist/appointments", label: t("parent.appointments"), icon: CalendarDays },
    { to: "/specialist/messages", label: t("chat.specNav"), icon: MessageSquare },
    { to: "/specialist/availability", label: t("spec.availability"), icon: Clock },
    { to: "/specialist/reports", label: t("spec.reports"), icon: FileHeart },
    { to: "/specialist/notes", label: t("spec.notes"), icon: NotebookPen },
    { to: "/specialist/notifications", label: t("common.notifications"), icon: Bell },
    { to: "/specialist/settings", label: t("spec.settings"), icon: Settings },
  ];

  if (profile === undefined) {
    return (
      <div className="grid min-h-screen place-items-center bg-cream">
        <Loader2 className="h-6 w-6 animate-spin text-grape" />
      </div>
    );
  }

  const approved = profile?.status === "approved";
  const editingOwnProfile = pathname.startsWith("/specialist/profile");

  // A specialist whose account is not approved keeps only their own data page;
  // every dashboard feature (appointments, availability, reports, notes) is blocked.
  if (!approved && !editingOwnProfile) {
    return <SpecialistStatusPanel profile={profile} />;
  }

  if (!approved) {
    return (
      <DashboardShell
        nav={nav.filter((item) => item.to === "/specialist/profile" || item.to === "/specialist/status")}
        title={t("spec.profile")}
        subtitle={t("spec.pendingNotice")}
        roleLabel={t("auth.specialist")}
        notificationsTo="/specialist/notifications"
      >
        <Outlet />
      </DashboardShell>
    );
  }

  const current = [...nav].reverse().find((item) => pathname === item.to || pathname.startsWith(`${item.to}/`));

  return (
    <DashboardShell
      nav={nav}
      title={current?.label || t("spec.home")}
      subtitle={t("sec.specTitle")}
      roleLabel={t("auth.specialist")}
      notificationsTo="/specialist/notifications"
    >
      <Outlet />
    </DashboardShell>
  );
}