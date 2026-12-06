import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  Bell,
  CalendarDays,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Loader2,
  MessageSquare,
  Palette,
  Settings,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
  UsersRound,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useI18n } from "@/lib/i18n";
import { ADMIN_ONLY_MESSAGE, isPrimaryAdmin } from "@/lib/adminAccess";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/admin")({
  ssr: false,
  component: AdminLayout,
});

function AdminLayout() {
  const { user, isLoadingAuth, logout } = useAuth();
  const { t, lang } = useI18n();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const allowed = isPrimaryAdmin(user);

  if (isLoadingAuth) {
    return (
      <div className="grid min-h-screen place-items-center bg-cream px-4">
        <div className="lq-card max-w-sm p-6 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-grape" />
          <p className="mt-3 text-sm font-bold text-ink/60">{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  if (!allowed) {
    return (
      <div className="grid min-h-screen place-items-center bg-cream px-4">
        <div className="lq-card w-full max-w-md p-7 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-destructive/10 text-destructive">
            <ShieldAlert className="h-7 w-7" />
          </span>
          <h1 className="mt-4 text-lg font-black text-ink">
            {lang === "ar" ? "دخول غير مصرح" : "Access denied"}
          </h1>
          <p className="mt-2 text-sm font-bold leading-relaxed text-ink/60">
            {lang === "ar" ? ADMIN_ONLY_MESSAGE.ar : ADMIN_ONLY_MESSAGE.en}
          </p>
          <div className="mt-5 flex flex-col gap-2">
            <Button asChild className="h-11 rounded-full font-black">
              <Link to="/">{lang === "ar" ? "العودة للمنصة" : "Back to the app"}</Link>
            </Button>
            <Button variant="outline" className="h-11 rounded-full font-black" onClick={() => logout()}>
              {lang === "ar" ? "تسجيل الدخول بحساب آخر" : "Sign in with another account"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const nav = [
    { to: "/admin", label: lang === "ar" ? "نظرة عامة" : "Overview", icon: LayoutDashboard },
    { to: "/admin/reports", label: lang === "ar" ? "التقارير والإحصائيات" : "Reports & statistics", icon: BarChart3 },
    { to: "/admin/parents", label: lang === "ar" ? "أولياء الأمور والأطفال" : "Parents & children", icon: UsersRound },
    { to: "/admin/requests", label: lang === "ar" ? "طلبات المختصين" : "Specialist requests", icon: ClipboardList },
    { to: "/admin/specialists", label: lang === "ar" ? "المختصون المعتمدون" : "Approved specialists", icon: Users },
    { to: "/admin/team", label: lang === "ar" ? "طلبات الفريق" : "Team requests", icon: UserCheck },
    { to: "/admin/content", label: lang === "ar" ? "المحتوى الإبداعي" : "Creative content", icon: Palette },
    { to: "/admin/appointments", label: lang === "ar" ? "المواعيد والحجوزات" : "Appointments", icon: CalendarDays },
    { to: "/admin/subscriptions", label: lang === "ar" ? "الاشتراكات والباقات" : "Subscriptions", icon: CreditCard },
    { to: "/admin/messages", label: lang === "ar" ? "رسائل التواصل" : "Contact messages", icon: MessageSquare },
    { to: "/admin/notifications", label: lang === "ar" ? "الإشعارات" : "Notifications", icon: Bell },
    { to: "/admin/site", label: lang === "ar" ? "إعدادات الموقع" : "Site settings", icon: Settings },
    { to: "/admin/access", label: lang === "ar" ? "الصلاحيات والوصول" : "Access & permissions", icon: ShieldCheck },
  ];

  const current = [...nav].reverse().find((item) => pathname === item.to || pathname.startsWith(`${item.to}/`));

  return (
    <DashboardShell
      nav={nav}
      title={current?.label || (lang === "ar" ? "لوحة الإدارة" : "Admin dashboard")}
      subtitle={lang === "ar" ? "لوحة تحكم مركزية لكل أقسام منصة لونُطق" : "One control centre for every part of LAWNATQ"}
      roleLabel={lang === "ar" ? "إدارة لونُطق" : "LAWNATQ admin"}
    >
      <Outlet />
    </DashboardShell>
  );
}