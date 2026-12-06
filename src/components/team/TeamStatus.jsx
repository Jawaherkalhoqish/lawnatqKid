import { Link } from "@tanstack/react-router";
import { Clock, Send, ShieldX } from "lucide-react";
import { useI18n, formatDate } from "@/lib/i18n";
import { teamAreaLabel } from "@/lib/teamFields";
import { Wordmark } from "@/components/site/Wordmark";
import { Button } from "@/components/ui/button";

// Everything except the approved state: no application, waiting, or rejected.
export function TeamStatus({ application }) {
  const { lang } = useI18n();
  const L = (ar, en) => (lang === "ar" ? ar : en);
  const status = application?.status;
  const note = application?.rejection_reason || application?.review_note;

  const copy = !application
    ? {
        icon: Send,
        tone: "bg-grape/10 text-grape",
        title: [ "لم تقدّم طلب انضمام بعد", "No team application yet" ],
        body: [
          "يمكنك التقديم للانضمام إلى فريق لونُطق، وبعد اعتماد الإدارة تُفتح لك مساحة الفريق.",
          "You can apply to join the LAWNATQ team. The team space opens once the admin approves your request.",
        ],
      }
    : status === "rejected"
      ? {
          icon: ShieldX,
          tone: "bg-destructive/10 text-destructive",
          title: [ "تم رفض طلب الانضمام", "Application rejected" ],
          body: [
            "بعد مراجعة طلبك، نعتذر عن عدم قبول الانضمام إلى فريق لونُطق في الوقت الحالي.",
            "After reviewing your request, we are unable to accept you into the LAWNATQ team at this time.",
          ],
        }
      : {
          icon: Clock,
          tone: "bg-sun/15 text-[#8a6400]",
          title: [ "طلبك قيد المراجعة", "Your request is under review" ],
          body: [
            "تم استلام طلب انضمامك إلى فريق لونُطق، وهو الآن بانتظار قرار الإدارة. ستصلك رسالة عند صدور القرار.",
            "Your team application was received and is waiting for the admin's decision. You will be emailed when it is made.",
          ],
        };

  const Icon = copy.icon;

  return (
    <div className="min-h-screen bg-cream px-4 py-10">
      <div className="mx-auto max-w-xl space-y-5">
        <div className="flex justify-center">
          <Link to="/">
            <Wordmark />
          </Link>
        </div>

        <div className="lq-card overflow-hidden p-0">
          <div className={`flex items-center gap-3 p-5 ${copy.tone}`}>
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/70">
              <Icon className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-lg font-black">{L(copy.title[0], copy.title[1])}</h1>
              {application && <p className="text-[11px] font-bold opacity-80">{application.full_name}</p>}
            </div>
          </div>

          <div className="space-y-4 p-5">
            <p className="text-sm font-bold leading-relaxed text-ink/70">{L(copy.body[0], copy.body[1])}</p>

            {application && (
              <div className="grid gap-2">
                <Row label={L("مجال المساهمة", "Contribution area")} value={teamAreaLabel(application.area, lang)} />
                <Row label={L("تاريخ التقديم", "Submitted")} value={formatDate(application.created_date, lang)} />
                {note && <Row label={L("ملاحظات الإدارة", "Notes from the team")} value={note} />}
              </div>
            )}

            <div className="grid gap-2 sm:grid-cols-2">
              {(!application || status === "rejected") && (
                <Button asChild className="h-11 rounded-full font-black">
                  <Link to="/register" search={{ type: "team" }}>
                    {L("تقديم طلب انضمام", "Apply to join")}
                  </Link>
                </Button>
              )}
              <Button asChild variant="outline" className="h-11 rounded-full font-black">
                <Link to="/">{L("العودة للمنصة", "Back to the app")}</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-2xl bg-muted/60 px-3 py-2">
      <span className="text-[11px] font-bold text-ink/45">{label}</span>
      <span className="max-w-[62%] text-end text-xs font-black text-ink/80">{value}</span>
    </div>
  );
}