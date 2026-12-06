import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  ClipboardList,
  CreditCard,
  MessageSquare,
  Palette,
  RefreshCw,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
  UsersRound,
} from "lucide-react";
import { adminOverview } from "@/lib/admin-fns";
import { platformOverview } from "@/lib/platform-fns";
import { useI18n } from "@/lib/i18n";
import { StatCard } from "@/components/dashboard/Panels";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/admin/")({
  ssr: false,
  component: AdminOverview,
});

function AdminOverview() {
  const { lang } = useI18n();
  const fetchPlatform = useServerFn(platformOverview);
  const fetchSpecialists = useServerFn(adminOverview);
  const [platform, setPlatform] = useState(null);
  const [specialists, setSpecialists] = useState(null);
  const [busy, setBusy] = useState(false);
  const L = (ar, en) => (lang === "ar" ? ar : en);

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const [platformData, specialistData] = await Promise.all([fetchPlatform(), fetchSpecialists()]);
      setPlatform(platformData);
      setSpecialists(specialistData);
    } finally {
      setBusy(false);
    }
  }, [fetchPlatform, fetchSpecialists]);

  useEffect(() => {
    load().catch(() => null);
  }, [load]);

  const value = (key) => (platform ? platform[key] : "—");

  const accountCards = [
    { icon: UsersRound, label: L("أولياء الأمور", "Parents"), value: value("parents"), tone: "bg-grape/10 text-grape" },
    { icon: Users, label: L("ملفات الأطفال", "Children"), value: value("children"), tone: "bg-sky/15 text-sky" },
    { icon: UserCheck, label: L("أعضاء الفريق", "Team members"), value: value("teamApproved"), tone: "bg-mint/15 text-[#0d7a5c]" },
    { icon: CreditCard, label: L("اشتراكات نشطة", "Active subscriptions"), value: value("subscriptions"), tone: "bg-sun/20 text-[#8a6400]" },
  ];

  const contentCards = [
    { icon: Palette, label: L("الرسومات", "Drawings"), value: value("drawings"), tone: "bg-coral/10 text-coral" },
    { icon: BookOpen, label: L("القصص", "Stories"), value: value("stories"), tone: "bg-grape/10 text-grape" },
    { icon: Activity, label: L("الأنشطة المكتملة", "Completed activities"), value: value("activities"), tone: "bg-mint/15 text-[#0d7a5c]" },
    { icon: CalendarDays, label: L("مواعيد نشطة", "Active appointments"), value: value("appointments"), tone: "bg-sky/15 text-sky" },
    { icon: MessageSquare, label: L("رسائل جديدة", "New messages"), value: value("messages"), tone: "bg-sun/20 text-[#8a6400]" },
    { icon: UserCheck, label: L("طلبات فريق بانتظار", "Pending team requests"), value: value("teamPending"), tone: "bg-coral/10 text-coral" },
  ];

  const specialistCards = [
    { icon: Users, label: L("إجمالي المختصين", "Total specialists"), value: specialists?.total, tone: "bg-grape/10 text-grape" },
    { icon: ClipboardList, label: L("بانتظار المراجعة", "Awaiting review"), value: specialists?.pending, tone: "bg-sun/20 text-[#8a6400]" },
    { icon: ShieldCheck, label: L("معتمدون", "Approved"), value: specialists?.approved, tone: "bg-mint/15 text-[#0d7a5c]" },
    { icon: UsersRound, label: L("مرفوضون", "Rejected"), value: specialists?.rejected, tone: "bg-destructive/10 text-destructive" },
  ];

  const links = [
    { to: "/admin/reports", icon: BarChart3, ar: "التقارير والإحصائيات", en: "Reports & statistics" },
    { to: "/admin/parents", icon: UsersRound, ar: "أولياء الأمور والأطفال", en: "Parents & children" },
    { to: "/admin/requests", icon: ClipboardList, ar: "طلبات المختصين", en: "Specialist requests" },
    { to: "/admin/team", icon: UserCheck, ar: "طلبات الفريق", en: "Team requests" },
    { to: "/admin/content", icon: Palette, ar: "المحتوى الإبداعي", en: "Creative content" },
    { to: "/admin/appointments", icon: CalendarDays, ar: "المواعيد والحجوزات", en: "Appointments" },
    { to: "/admin/subscriptions", icon: CreditCard, ar: "الاشتراكات والباقات", en: "Subscriptions" },
    { to: "/admin/messages", icon: MessageSquare, ar: "رسائل التواصل", en: "Contact messages" },
    { to: "/admin/notifications", icon: Bell, ar: "الإشعارات", en: "Notifications" },
    { to: "/admin/site", icon: Settings, ar: "إعدادات الموقع", en: "Site settings" },
    { to: "/admin/access", icon: ShieldCheck, ar: "الصلاحيات والوصول", en: "Access & permissions" },
    { to: "/admin/specialists", icon: Users, ar: "المختصون المعتمدون", en: "Approved specialists" },
  ];

  return (
    <div className="space-y-5">
      <div className="lq-card flex flex-wrap items-center justify-between gap-3 bg-gradient-to-br from-[#F3E9FF] to-white p-4">
        <div>
          <h2 className="text-lg font-black text-ink">{L("لوحة الإدارة المركزية", "Central admin dashboard")}</h2>
          <p className="text-xs font-bold text-ink/55">
            {L("كل أقسام منصة لونُطق في مكان واحد.", "Every part of the LAWNATQ platform in one place.")}
          </p>
        </div>
        <Button variant="outline" onClick={() => load()} disabled={busy} className="h-10 rounded-full font-black">
          <RefreshCw className={`me-2 h-4 w-4 ${busy ? "animate-spin" : ""}`} />
          {L("تحديث", "Refresh")}
        </Button>
      </div>

      <Section title={L("حسابات المنصة", "Platform accounts")}>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {accountCards.map((card) => (
            <StatCard key={card.label} icon={card.icon} label={card.label} value={card.value ?? "—"} tone={card.tone} />
          ))}
        </div>
      </Section>

      <Section title={L("المحتوى والنشاط", "Content & activity")}>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {contentCards.map((card) => (
            <StatCard key={card.label} icon={card.icon} label={card.label} value={card.value ?? "—"} tone={card.tone} />
          ))}
        </div>
      </Section>

      <Section title={L("المختصون", "Specialists")}>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {specialistCards.map((card) => (
            <StatCard key={card.label} icon={card.icon} label={card.label} value={card.value ?? "—"} tone={card.tone} />
          ))}
        </div>
      </Section>

      <div>
        <p className="mb-2 px-1 text-sm font-black text-ink">{L("أقسام لوحة التحكم", "Dashboard sections")}</p>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {links.map((link) => (
            <Link key={link.to} to={link.to} className="lq-card lq-card-hover flex items-center gap-3 p-4">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-grape/10 text-grape">
                <link.icon className="h-5 w-5" />
              </span>
              <span className="text-sm font-black text-ink">{L(link.ar, link.en)}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <p className="mb-2 px-1 text-sm font-black text-ink">{title}</p>
      {children}
    </div>
  );
}