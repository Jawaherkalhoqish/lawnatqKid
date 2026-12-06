import { Link } from "@tanstack/react-router";
import { BookOpen, HeartHandshake, Palette, Sparkles, Users } from "lucide-react";
import { useI18n, formatDate } from "@/lib/i18n";
import { permissionLabel, teamAreaLabel } from "@/lib/teamFields";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

const LINKS = [
  { to: "/specialists", icon: HeartHandshake, ar: "دليل المختصين", en: "Specialist directory" },
  { to: "/activities", icon: Palette, ar: "الأنشطة الإبداعية", en: "Creative activities" },
  { to: "/stories", icon: BookOpen, ar: "عالم القصص", en: "Story world" },
  { to: "/parents", icon: Users, ar: "مساحة الوالدين", en: "Parents' space" },
];

export function TeamSpace({ application }) {
  const { lang } = useI18n();
  const L = (ar, en) => (lang === "ar" ? ar : en);

  return (
    <DashboardShell
      nav={[{ to: "/team", label: L("مساحة الفريق", "Team space"), icon: Sparkles }]}
      title={L("مساحة فريق لونُطق", "LAWNATQ team space")}
      subtitle={L("مرحبًا بك ضمن فريق المنصة", "Welcome to the platform team")}
      roleLabel={L("عضو فريق لونُطق", "LAWNATQ team member")}
    >
      <div className="space-y-5">
        <div className="lq-card flex flex-wrap items-center justify-between gap-4 bg-gradient-to-br from-[#F3E9FF] to-white p-5">
          <div>
            <h2 className="text-xl font-black text-ink">
              {L(`أهلًا ${application.full_name}`, `Welcome, ${application.full_name}`)}
            </h2>
            <p className="mt-1 text-sm font-bold text-ink/60">
              {L("عضويتك معتمدة في فريق لونُطق.", "Your LAWNATQ team membership is approved.")}
            </p>
          </div>
          <span className="rounded-full bg-mint/15 px-4 py-1.5 text-xs font-black text-[#0d7a5c]">
            {L("عضو معتمد", "Approved member")}
          </span>
        </div>

        <div className="lq-card p-5">
          <p className="mb-3 text-sm font-black text-ink">{L("بيانات العضوية", "Membership details")}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <Row label={L("مجال المساهمة", "Contribution area")} value={teamAreaLabel(application.area, lang)} />
            <Row label={L("البريد الإلكتروني", "Email")} value={application.email} dir="ltr" />
            <Row label={L("تاريخ الاعتماد", "Approved on")} value={formatDate(application.reviewed_at || application.created_date, lang)} />
            <Row label={L("رقم الجوال", "Phone")} value={application.phone || "—"} dir="ltr" />
          </div>
          {application.skills && (
            <p className="mt-3 rounded-2xl bg-muted/60 p-3 text-sm leading-relaxed text-ink/75">{application.skills}</p>
          )}
        </div>

        <div className="lq-card p-5">
          <p className="mb-2 text-sm font-black text-ink">{L("مجالات عملي في الفريق", "My areas in the team")}</p>
          {(application.permissions || []).length === 0 ? (
            <p className="text-xs font-bold text-ink/50">
              {L("لم تُحدَّد مجالات العمل بعد من قبل الإدارة.", "The admin has not set your working areas yet.")}
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {application.permissions.map((key) => (
                <span key={key} className="rounded-full bg-grape/10 px-3 py-1 text-[11px] font-black text-grape">
                  {permissionLabel(key, lang)}
                </span>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="mb-2 px-1 text-sm font-black text-ink">{L("روابط سريعة", "Quick links")}</p>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="lq-card lq-card-hover flex items-center gap-3 p-4"
              >
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-grape/10 text-grape">
                  <link.icon className="h-5 w-5" />
                </span>
                <span className="text-sm font-black text-ink">{L(link.ar, link.en)}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="lq-card bg-sun/10 p-4">
          <p className="text-xs font-bold leading-relaxed text-ink/70">
            {L(
              "بصفتك عضوًا في فريق لونُطق، تحافظ على سرية بيانات الأطفال وأسرهم، ولا تصل إلى أي بيانات طفل دون موافقة ولي الأمر.",
              "As a LAWNATQ team member you keep children's and families' data confidential and never access a child's data without the parent's consent.",
            )}
          </p>
        </div>
      </div>
    </DashboardShell>
  );
}

function Row({ label, value, dir }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-muted/60 px-3 py-2">
      <span className="text-[11px] font-bold text-ink/45">{label}</span>
      <span dir={dir} className="max-w-[60%] truncate text-xs font-black text-ink/80">{value}</span>
    </div>
  );
}