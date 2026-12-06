import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import {
  Baby,
  Bell,
  BookOpen,
  CalendarDays,
  CreditCard,
  HeartPulse,
  LayoutDashboard,
  Lightbulb,
  ListChecks,
  MessagesSquare,
  NotebookPen,
  Palette,
  Settings,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authed/parent")({
  component: ParentLayout,
});

function ParentLayout() {
  const { t } = useI18n();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  const nav = [
    { to: "/parent", label: t("parent.home"), icon: LayoutDashboard },
    { to: "/parent/assistant", label: t("parent.assistant"), icon: Sparkles },
    { to: "/parent/children", label: t("parent.children"), icon: Baby },
    { to: "/parent/drawings", label: t("parent.drawings"), icon: Palette },
    { to: "/parent/stories", label: t("parent.stories"), icon: BookOpen },
    { to: "/parent/activity", label: t("parent.activity"), icon: ListChecks },
    { to: "/parent/moods", label: t("parent.moods"), icon: HeartPulse },
    { to: "/parent/notes", label: t("parent.notes"), icon: NotebookPen },
    { to: "/parent/conversations", label: t("parent.conversations"), icon: MessagesSquare },
    { to: "/parent/suggestions", label: t("parent.suggestions"), icon: Lightbulb },
    { to: "/parent/specialists", label: t("parent.specialists"), icon: Stethoscope },
    { to: "/parent/appointments", label: t("parent.appointments"), icon: CalendarDays },
    { to: "/parent/subscription", label: t("parent.subscription"), icon: CreditCard },
    { to: "/parent/notifications", label: t("parent.notifications"), icon: Bell },
    { to: "/parent/settings", label: t("parent.settings"), icon: Settings },
  ];

  const current = [...nav].reverse().find((item) => pathname === item.to || pathname.startsWith(`${item.to}/`));

  return (
    <DashboardShell
      nav={nav}
      title={current?.label || t("parent.home")}
      subtitle={t("brand.tagline")}
      roleLabel={t("auth.parent")}
    >
      <Outlet />
    </DashboardShell>
  );
}