import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import {
  CalendarDays,
  Clock,
  FileHeart,
  LayoutDashboard,
  NotebookPen,
  Settings,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authed/specialist")({
  component: SpecialistLayout,
});

function SpecialistLayout() {
  const { t } = useI18n();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  const nav = [
    { to: "/specialist", label: t("spec.home"), icon: LayoutDashboard },
    { to: "/specialist/profile", label: t("spec.profile"), icon: UserRound },
    { to: "/specialist/appointments", label: t("parent.appointments"), icon: CalendarDays },
    { to: "/specialist/availability", label: t("spec.availability"), icon: Clock },
    { to: "/specialist/reports", label: t("spec.reports"), icon: FileHeart },
    { to: "/specialist/notes", label: t("spec.notes"), icon: NotebookPen },
    { to: "/specialist/settings", label: t("spec.settings"), icon: Settings },
  ];

  const current = [...nav].reverse().find((item) => pathname === item.to || pathname.startsWith(`${item.to}/`));

  return (
    <DashboardShell nav={nav} title={current?.label || t("spec.home")} subtitle={t("sec.specTitle")} roleLabel={t("auth.specialist")}>
      <Outlet />
    </DashboardShell>
  );
}