import { Link } from "@tanstack/react-router";
import { Clock, ShieldAlert, ShieldCheck, ShieldX } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { Wordmark } from "@/components/site/Wordmark";
import { Button } from "@/components/ui/button";

const COPY = {
  pending: {
    icon: Clock,
    tone: "bg-sun/15 text-[#8a6400]",
    title: ["طلبك قيد المراجعة", "Your request is under review"],
    body: [
      "تم استلام طلب انضمامك إلى لونُطق بنجاح. طلبك الآن بانتظار المراجعة، وسنرسل إليك إشعارًا عبر البريد الإلكتروني عند صدور القرار.",
      "Your LAWNATQ application was received. It is now waiting for review, and we will email you when a decision is made.",
    ],
  },
  needs_information: {
    icon: ShieldAlert,
    tone: "bg-grape/10 text-grape",
    title: ["مطلوب استكمال بيانات", "More information needed"],
    body: [
      "تحتاج الإدارة إلى استكمال بعض البيانات أو المستندات. عدّل بياناتك ثم أعد إرسال الطلب للمراجعة.",
      "The team needs some details or documents. Update your data and resubmit the request for review.",
    ],
  },
  rejected: {
    icon: ShieldX,
    tone: "bg-destructive/10 text-destructive",
    title: ["تم رفض الطلب", "Request rejected"],
    body: [
      "بعد مراجعة طلبك، نعتذر عن عدم قبول طلب الانضمام في الوقت الحالي. يمكنك تعديل بياناتك وإعادة إرسال الطلب.",
      "After reviewing your request, we are unable to accept it at this time. You can update your data and resubmit.",
    ],
  },
  suspended: {
    icon: ShieldX,
    tone: "bg-muted text-ink/60",
    title: ["الحساب موقوف", "Account suspended"],
    body: [
      "تم إيقاف حسابك من قبل إدارة لونُطق، ولا يمكن استخدام لوحة المختص حتى إعادة التفعيل.",
      "Your account was suspended by the LAWNATQ team. The specialist dashboard is unavailable until reactivation.",
    ],
  },
  approved: {
    icon: ShieldCheck,
    tone: "bg-mint/15 text-[#0d7a5c]",
    title: ["تم اعتماد حسابك", "Your account is approved"],
    body: [
      "حسابك معتمد ويمكنك استخدام لوحة المختص واستقبال الحجوزات.",
      "Your account is approved. You can use the specialist dashboard and receive bookings.",
    ],
  },
};

export function SpecialistStatusPanel({ profile }) {
  const { lang } = useI18n();
  const L = (ar, en) => (lang === "ar" ? ar : en);
  const status = profile?.status || "pending";
  const copy = COPY[status] || COPY.pending;
  const Icon = copy.icon;
  const note = profile?.info_request || profile?.rejection_reason || profile?.review_note;

  return (
    <div className="min-h-screen bg-cream px-4 py-10">
      <div className="mx-auto max-w-xl space-y-5">
        <div className="flex justify-center">
          <Link to="/">
            <Wordmark />
          </Link>
        </div>

        {!profile ? (
          <div className="lq-card p-6 text-center">
            <h1 className="text-xl font-black text-ink">{L("لا يوجد طلب انضمام", "No application found")}</h1>
            <p className="mt-2 text-sm font-bold leading-relaxed text-ink/60">
              {L(
                "لم نجد طلب انضمام مرتبطًا بحسابك. يمكنك التقديم كمختص من صفحة التسجيل.",
                "We could not find an application linked to your account. You can apply as a specialist from the registration page.",
              )}
            </p>
            <Button asChild className="mt-5 h-11 w-full rounded-full font-black">
              <Link to="/register" search={{ type: "specialist" }}>
                {L("التقديم كمختص", "Apply as a specialist")}
              </Link>
            </Button>
          </div>
        ) : (
          <div className="lq-card overflow-hidden p-0">
            <div className={`flex items-center gap-3 p-5 ${copy.tone}`}>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/70">
                <Icon className="h-6 w-6" />
              </span>
              <div>
                <h1 className="text-lg font-black">{L(copy.title[0], copy.title[1])}</h1>
                <p className="text-[11px] font-bold opacity-80">{profile.full_name}</p>
              </div>
            </div>

            <div className="space-y-4 p-5">
              <p className="text-sm font-bold leading-relaxed text-ink/70">{L(copy.body[0], copy.body[1])}</p>

              {note && (
                <div className="rounded-2xl bg-muted/70 p-3">
                  <p className="mb-1 text-[10px] font-black text-ink/45">{L("ملاحظات الإدارة", "Notes from the team")}</p>
                  <p className="text-sm leading-relaxed text-ink/75">{note}</p>
                </div>
              )}

              {profile.reviewed_by && (
                <p className="text-[11px] font-bold text-ink/45">
                  {L("آخر مراجعة بواسطة", "Last reviewed by")}: {profile.reviewed_by}
                </p>
              )}

              <div className="grid gap-2 sm:grid-cols-2">
                <Button asChild className="h-11 rounded-full font-black">
                  <Link to="/specialist/profile">
                    {status === "approved"
                      ? L("ملفي المهني", "My profile")
                      : L("تعديل بياناتي", "Update my data")}
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-11 rounded-full font-black">
                  <Link to="/">{L("العودة للمنصة", "Back to the app")}</Link>
                </Button>
              </div>

              {status !== "approved" && (
                <p className="text-center text-[11px] font-bold text-ink/40">
                  {L(
                    "تعديل البيانات وحفظها يعيد طلبك إلى قائمة المراجعة.",
                    "Saving your data sends the request back for review.",
                  )}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}