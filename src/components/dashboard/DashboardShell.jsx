import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Bell, LogOut, Menu, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useI18n } from "@/lib/i18n";
import { isAdminUser } from "@/lib/adminAccess";
import { stopDevAdmin } from "@/lib/devAdmin";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Wordmark } from "@/components/site/Wordmark";
import { LanguageToggle } from "@/components/site/LanguageToggle";
import { cn } from "@/lib/utils";

export function DashboardShell({
  nav,
  title,
  subtitle,
  roleLabel,
  actions,
  notificationsTo = "/parent/notifications",
  children,
}) {
  const { user, logout } = useAuth();
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);

  const NavList = ({ onNavigate }) => (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
      {nav.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          activeOptions={{ exact: item.to.split("/").length <= 2 }}
          activeProps={{ className: "bg-grape/10 text-grape" }}
          className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold text-ink/65 transition hover:bg-grape/5 hover:text-grape"
        >
          <item.icon className="h-[18px] w-[18px] shrink-0" />
          <span className="truncate">{item.label}</span>
        </Link>
      ))}
    </nav>
  );

  const Sidebar = ({ onNavigate }) => (
    <div className="flex h-full flex-col bg-white">
      <div className="border-b border-border px-5 py-4">
        <Link to="/" onClick={onNavigate}>
          <Wordmark />
        </Link>
      </div>
      <NavList onNavigate={onNavigate} />
      <div className="border-t border-border p-3">
        <button
          type="button"
          onClick={() => {
            stopDevAdmin();
            logout();
          }}
          className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold text-destructive/80 transition hover:bg-destructive/10"
        >
          <LogOut className="h-[18px] w-[18px]" />
          {t("nav.logout")}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream lg:flex">
      <aside className="sticky top-0 hidden h-screen w-[260px] shrink-0 border-e border-border lg:block">
        <Sidebar />
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-border bg-white/85 backdrop-blur-xl">
          <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="h-11 w-11 rounded-2xl lg:hidden" aria-label={t("nav.menu")}>
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[86vw] max-w-[300px] border-none p-0">
                <SheetTitle className="sr-only">{t("nav.menu")}</SheetTitle>
                <Sidebar onNavigate={() => setOpen(false)} />
              </SheetContent>
            </Sheet>

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-lg font-black text-ink sm:text-xl">{title}</h1>
              {subtitle && <p className="truncate text-xs font-bold text-ink/50">{subtitle}</p>}
            </div>

            <div className="flex items-center gap-2">
              {actions}
              {isAdminUser(user) && (
                <Link to="/admin" className="hidden sm:block">
                  <Button variant="outline" className="h-11 rounded-2xl px-3 text-xs font-black text-grape">
                    <ShieldCheck className="me-1.5 h-4 w-4" />
                    {lang === "ar" ? "لوحة الإدارة" : "Admin"}
                  </Button>
                </Link>
              )}
              <Link to={notificationsTo} className="hidden sm:block">
                <Button variant="ghost" size="icon" className="h-11 w-11 rounded-2xl" aria-label={t("common.notifications")}>
                  <Bell className="h-[18px] w-[18px]" />
                </Button>
              </Link>
              <LanguageToggle className="hidden md:flex" />
              <div className="hidden items-center gap-2 rounded-2xl bg-muted px-3 py-2 sm:flex">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-grape text-xs font-black text-white">
                  {(user?.full_name || "ل").slice(0, 1)}
                </span>
                <div className="leading-tight">
                  <p className="max-w-[120px] truncate text-xs font-black text-ink">{user?.full_name || "—"}</p>
                  <p className="text-[10px] font-bold text-ink/45">{roleLabel}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className={cn("mx-auto w-full max-w-6xl px-4 py-6 sm:px-6")}>{children}</main>
      </div>
    </div>
  );
}