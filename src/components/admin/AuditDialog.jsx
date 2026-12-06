import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { listSpecialistAudit } from "@/lib/admin-fns";
import { useI18n, formatDate } from "@/lib/i18n";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const ACTION = {
  approve: ["قبول الطلب", "Approved"],
  reject: ["رفض الطلب", "Rejected"],
  request_information: ["طلب استكمال بيانات", "Requested information"],
  suspend: ["إيقاف الحساب", "Suspended"],
  reactivate: ["إعادة تفعيل", "Reactivated"],
  visibility: ["تغيير الظهور", "Visibility changed"],
  update: ["تعديل بيانات", "Data updated"],
  resubmit: ["إعادة إرسال الطلب", "Resubmitted"],
};

export function AuditDialog({ profile, onClose }) {
  const { lang } = useI18n();
  const fetchAudit = useServerFn(listSpecialistAudit);
  const [rows, setRows] = useState(null);
  const L = (ar, en) => (lang === "ar" ? ar : en);

  useEffect(() => {
    let alive = true;
    fetchAudit({ data: { target_id: profile.id } })
      .then((list) => alive && setRows(list))
      .catch(() => alive && setRows([]));
    return () => {
      alive = false;
    };
  }, [fetchAudit, profile.id]);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{L("سجل القرارات الإدارية", "Administrative decisions log")}</DialogTitle>
        </DialogHeader>
        <p className="-mt-2 text-xs font-bold text-ink/50">{profile.full_name}</p>
        {rows === null ? (
          <p className="flex items-center gap-2 py-6 text-sm font-bold text-ink/50">
            <Loader2 className="h-4 w-4 animate-spin" />
            {L("جارٍ التحميل", "Loading")}
          </p>
        ) : rows.length === 0 ? (
          <p className="py-6 text-sm font-bold text-ink/50">{L("لا توجد قرارات مسجلة بعد.", "No decisions recorded yet.")}</p>
        ) : (
          <ul className="space-y-2">
            {rows.map((row) => {
              const action = ACTION[row.action] || [row.action, row.action];
              return (
                <li key={row.id} className="rounded-2xl bg-muted/60 px-3 py-2">
                  <p className="text-sm font-black text-ink">{lang === "ar" ? action[0] : action[1]}</p>
                  <p className="text-[11px] font-bold text-ink/50">
                    {row.admin_name} · {formatDate(row.created_date, lang)}
                  </p>
                  {row.detail && <p className="mt-1 text-xs font-bold leading-relaxed text-ink/60">{row.detail}</p>}
                </li>
              );
            })}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}