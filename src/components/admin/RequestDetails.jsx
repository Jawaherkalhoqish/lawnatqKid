import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useI18n, formatDate } from "@/lib/i18n";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function RequestDetails({ profile, onClose, actions }) {
  const { lang } = useI18n();
  const [docs, setDocs] = useState([]);
  const raw = JSON.stringify(profile?.documents || []);

  useEffect(() => {
    if (!profile) return;
    let alive = true;
    const uris = JSON.parse(raw);
    Promise.all(
      uris.map(async (uri) => {
        try {
          const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: uri, expires_in: 900 });
          return { uri, url: signed_url };
        } catch {
          return { uri, url: null };
        }
      }),
    ).then((rows) => alive && setDocs(rows));
    return () => {
      alive = false;
    };
  }, [profile, raw]);

  if (!profile) return null;
  const L = (ar, en) => (lang === "ar" ? ar : en);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{L("تفاصيل طلب المختص", "Specialist request details")}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-gradient-to-br from-[#F3E9FF] to-white px-4 py-3">
            <div>
              <p className="text-lg font-black text-ink">{profile.full_name}</p>
              <p dir="ltr" className="text-xs font-bold text-ink/55">{profile.email}</p>
            </div>
            <StatusBadge status={profile.status} />
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <Row label={L("رقم الجوال", "Phone")} value={profile.phone || "—"} />
            <Row label={L("التخصص", "Specialty")} value={profile.specialty || "—"} />
            <Row label={L("تاريخ التسجيل", "Submitted")} value={formatDate(profile.created_date, lang)} />
            <Row label={L("سنوات الخبرة", "Experience")} value={String(profile.years_experience || 0)} />
            <Row label={L("المؤهل", "Qualification")} value={profile.qualification || "—"} />
            <Row label={L("جهة العمل", "Workplace")} value={profile.workplace || "—"} />
          </div>

          <div className="rounded-2xl bg-muted/60 p-3">
            <p className="mb-1 text-[10px] font-black text-ink/45">{L("النبذة التعريفية", "Bio")}</p>
            <p className="text-sm leading-relaxed text-ink/75">{profile.bio || "—"}</p>
          </div>

          <div className="rounded-2xl bg-muted/60 p-3">
            <p className="mb-2 text-[10px] font-black text-ink/45">{L("المستندات المرفقة", "Attached documents")}</p>
            {docs.length === 0 ? (
              <p className="text-xs font-bold text-ink/45">{L("لا توجد مستندات مرفقة.", "No documents attached.")}</p>
            ) : (
              <ul className="space-y-1.5">
                {docs.map((doc, index) => (
                  <li key={doc.uri}>
                    {doc.url ? (
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 text-xs font-black text-grape hover:underline"
                      >
                        <FileText className="h-4 w-4" />
                        {L(`مستند ${index + 1}`, `Document ${index + 1}`)}
                      </a>
                    ) : (
                      <span className="text-xs font-bold text-ink/45">
                        {L(`تعذّر فتح المستند ${index + 1}`, `Document ${index + 1} could not be opened`)}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {(profile.info_request || profile.rejection_reason || profile.review_note) && (
            <div className="rounded-2xl bg-sun/15 p-3">
              <p className="mb-1 text-[10px] font-black text-ink/45">{L("ملاحظات الإدارة", "Admin notes")}</p>
              <p className="text-sm leading-relaxed text-ink/75">
                {profile.info_request || profile.rejection_reason || profile.review_note}
              </p>
            </div>
          )}

          {profile.reviewed_at && (
            <p className="text-[11px] font-bold text-ink/45">
              {L("آخر قرار", "Last decision")}: {formatDate(profile.reviewed_at, lang)}
              {profile.reviewed_by ? ` · ${profile.reviewed_by}` : ""}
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