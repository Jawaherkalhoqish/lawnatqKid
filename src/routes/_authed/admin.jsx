import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { ClipboardList, LayoutDashboard, Loader2, Users } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useI18n } from "@/lib/i18n";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const Route = createFileRoute("/_authed/admin")({
  ssr: false,
  component: AdminLayout,
});

function AdminLayout() {
  const { user, isLoadingAuth } = useAuth();
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (!isLoadingAuth && !isAdmin) navigate({ to: "/portal", replace: true });
  }, [isLoadingAuth, isAdmin, navigate]);

  if (isLoadingAuth || !isAdmin) {
    return (
      <div className="grid min-h-screen place-items-center bg-cream px-4">
        <div className="lq-card max-w-sm p-6 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-grape" />
          <p className="mt-3 text-sm font-bold text-ink/60">
            {isLoadingAuth
              ? t("common.loading")
              : lang === "ar"
                ? "هذه الصفحة مخصصة لإدارة لونُطق فقط."
                : "This page is for the LAWNQT team only."}
          </p>
        </div>
      </div>
    );
  }

  const nav = [
    { to: "/admin", label: lang === "ar" ? "نظرة عامة" : "Overview", icon: LayoutDashboard },
    { to: "/admin/requests", label: lang === "ar" ? "طلبات المختصين" : "Specialist requests", icon: ClipboardList },
    { to: "/admin/specialists", label: lang === "ar" ? "المختصون المعتمدون" : "Approved specialists", icon: Users },
  ];

  const current = [...nav].reverse().find((item) => pathname === item.to || pathname.startsWith(`${item.to}/`));

  return (
    <DashboardShell
      nav={nav}
      title={current?.label || (lang === "ar" ? "لوحة الإدارة" : "Admin dashboard")}
      subtitle={lang === "ar" ? "مراجعة واعتماد حسابات المختصين" : "Review and approve specialist accounts"}
      roleLabel={lang === "ar" ? "إدارة لونُطق" : "LAWNATQ admin"}
    >
      <Outlet />
    </DashboardShell>
  );
}