import { useI18n } from "@/lib/i18n";

const TONE = {
  pending: "bg-sun/20 text-[#8a6400]",
  approved: "bg-mint/15 text-[#0d7a5c]",
  rejected: "bg-destructive/10 text-destructive",
  needs_information: "bg-grape/10 text-grape",
  suspended: "bg-muted text-ink/60",
};

const LABEL = {
  pending: ["بانتظار المراجعة", "Pending"],
  approved: ["معتمد", "Approved"],
  rejected: ["مرفوض", "Rejected"],
  needs_information: ["بحاجة لاستكمال", "Needs information"],
  suspended: ["موقوف", "Suspended"],
};

export function StatusBadge({ status, className = "" }) {
  const { lang } = useI18n();
  const label = LABEL[status] || [status || "—", status || "—"];
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[11px] font-black ${
        TONE[status] || "bg-muted text-ink/60"
      } ${className}`}
    >
      {lang === "ar" ? label[0] : label[1]}
    </span>
  );
}