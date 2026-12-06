import { useI18n, formatDate } from "@/lib/i18n";
import { teamAreaLabel } from "@/lib/teamFields";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function TeamRequestDetails({ application, onClose, actions }) {
  const { lang } = useI18n();
  if (!application) return null;
  const L = (ar, en) => (lang === "ar" ? ar : en);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{L("تفاصيل طلب الانضمام للفريق", "Team application details")}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-gradient-to-br from-[#EAFBF6] to-white px-4 py-3">
            <div>
              <p className="text-lg font-black text-ink">{application.full_name}</p>
              <p dir="ltr" className="text-xs font-bold text-ink/55">{application.email}</p>
            </div>
            <StatusBadge status={application.status} />
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <Row label={L("مجال المساهمة", "Contribution area")} value={teamAreaLabel(application.area, lang)} />
            <Row label={L("رقم الجوال", "Phone")} value={application.phone || "—"} />
            <Row label={L("تاريخ التقديم", "Submitted")} value={formatDate(application.created_date, lang)} />
            <Row label={L("معرض الأعمال", "Portfolio")} value={application.portfolio_url || "—"} />
          </div>

          <Block label={L("المهارات والخبرات", "Skills and experience")} value={application.skills} />
          <Block label={L("سبب الانضمام", "Why they want to join")} value={application.motivation} />

          {(application.rejection_reason || application.review_note) && (
            <Block
              label={L("ملاحظات الإدارة", "Admin notes")}
              value={application.rejection_reason || application.review_note}
              tone="bg-sun/15"
            />
          )}

          {application.reviewed_at && (
            <p className="text-[11px] font-bold text-ink/45">
              {L("آخر قرار", "Last decision")}: {formatDate(application.reviewed_at, lang)}
              {application.reviewed_by ? ` · ${application.reviewed_by}` : ""}
            </p>
          )}

          {actions && <div className="flex flex-wrap gap-2 pt-1">{actions}</div>}

          <Button variant="outline" onClick={onClose} className="h-11 w-full rounded-full font-black">
            {L("إغلاق", "Close")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-muted/60 px-3 py-2">
      <span className="text-[11px] font-bold text-ink/45">{label}</span>
      <span className="max-w-[60%] truncate text-xs font-black text-ink/80">{value}</span>
    </div>
  );
}

function Block({ label, value, tone = "bg-muted/60" }) {
  return (
    <div className={`rounded-2xl p-3 ${tone}`}>
      <p className="mb-1 text-[10px] font-black text-ink/45">{label}</p>
      <p className="text-sm leading-relaxed text-ink/75">{value || "—"}</p>
    </div>
  );
}