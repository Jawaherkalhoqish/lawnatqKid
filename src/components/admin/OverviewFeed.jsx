import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Inbox, Mail } from "lucide-react";
import { formatDate } from "@/lib/i18n";

const STATUS_TONE = {
  pending: "bg-sun/20 text-[#8a6400]",
  needs_information: "bg-grape/10 text-grape",
};

export default function OverviewFeed({ stats, lang }) {
  const L = (ar, en) => (lang === "ar" ? ar : en);
  const Arrow = lang === "ar" ? ArrowLeft : ArrowRight;
  const requests = stats.recentRequests || [];
  const messages = stats.recentMessages || [];

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <div className="lq-card p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-sm font-black text-ink">{L("أحدث طلبات المختصين", "Latest specialist requests")}</p>
          <Link to="/admin/requests" className="inline-flex items-center gap-1 text-[11px] font-black text-grape hover:underline">
            {L("عرض الكل", "View all")}
            <Arrow className="h-3.5 w-3.5" />
          </Link>
        </div>
        {requests.length === 0 ? (
          <p className="rounded-2xl bg-muted/60 px-3 py-6 text-center text-xs font-bold text-ink/50">
            {L("لا توجد طلبات معلقة.", "No pending requests.")}
          </p>
        ) : (
          <ul className="space-y-2">
            {requests.map((row) => (
              <li key={row.id}>
                <Link
                  to="/admin/requests"
                  className="flex items-center gap-3 rounded-2xl border border-border/70 bg-white p-3 transition hover:-translate-y-0.5 hover:shadow-sm"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-grape/10 text-grape">
                    <Inbox className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-black text-ink">{row.full_name}</span>
                    <span className="block truncate text-[11px] font-bold text-ink/50">{row.specialty || "—"}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-black ${STATUS_TONE[row.status] || "bg-muted text-ink/60"}`}>
                      {row.status === "needs_information" ? L("بانتظار معلومات", "Info needed") : L("قيد المراجعة", "In review")}
                    </span>
                    <span className="text-[10px] font-bold text-ink/40">{formatDate(row.created_date, lang)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="lq-card p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-sm font-black text-ink">{L("أحدث الرسائل الجديدة", "Latest new messages")}</p>
          <Link to="/admin/messages" className="inline-flex items-center gap-1 text-[11px] font-black text-grape hover:underline">
            {L("عرض الكل", "View all")}
            <Arrow className="h-3.5 w-3.5" />
          </Link>
        </div>
        {messages.length === 0 ? (
          <p className="rounded-2xl bg-muted/60 px-3 py-6 text-center text-xs font-bold text-ink/50">
            {L("لا توجد رسائل جديدة.", "No new messages.")}
          </p>
        ) : (
          <ul className="space-y-2">
            {messages.map((row) => (
              <li key={row.id}>
                <Link
                  to="/admin/messages"
                  className="flex items-center gap-3 rounded-2xl border border-border/70 bg-white p-3 transition hover:-translate-y-0.5 hover:shadow-sm"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sky/15 text-sky">
                    <Mail className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-black text-ink">{row.subject || row.name}</span>
                    <span dir="ltr" className="block truncate text-[11px] font-bold text-ink/50">{row.email}</span>
                  </span>
                  <span className="shrink-0 text-[10px] font-bold text-ink/40">{formatDate(row.created_date, lang)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}