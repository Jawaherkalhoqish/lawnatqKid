import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, Eye, Loader2, RefreshCw, Search, X } from "lucide-react";
import { listTeamApplications } from "@/lib/team-fns";
import { useI18n, formatDate } from "@/lib/i18n";
import { teamAreaLabel } from "@/lib/teamFields";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { TeamRequestDetails } from "@/components/admin/TeamRequestDetails";
import { TeamDecisionDialog } from "@/components/admin/TeamDecisionDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_authed/admin/team")({
  ssr: false,
  component: AdminTeamRequests,
});

const STATUS_OPTIONS = [
  { value: "all", ar: "كل الحالات", en: "All statuses" },
  { value: "pending", ar: "بانتظار المراجعة", en: "Pending" },
  { value: "approved", ar: "معتمد", en: "Approved" },
  { value: "rejected", ar: "مرفوض", en: "Rejected" },
];

function AdminTeamRequests() {
  const { lang } = useI18n();
  const fetchRows = useServerFn(listTeamApplications);
  const [rows, setRows] = useState(null);
  const [status, setStatus] = useState("pending");
  const [search, setSearch] = useState("");
  const [detail, setDetail] = useState(null);
  const [decision, setDecision] = useState(null);
  const L = (ar, en) => (lang === "ar" ? ar : en);

  const load = useCallback(async () => {
    setRows(null);
    try {
      setRows(await fetchRows({ data: { status: "all" } }));
    } catch {
      setRows([]);
    }
  }, [fetchRows]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (rows || []).filter((row) => {
      if (status !== "all" && row.status !== status) return false;
      if (q && !`${row.full_name || ""} ${row.email || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, status, search]);

  function actionsFor(row) {
    return (
      <div className="flex flex-wrap gap-2">
        {row.status !== "approved" && (
          <Button
            size="sm"
            onClick={() => setDecision({ application: row, mode: "approve" })}
            className="h-9 rounded-full bg-mint px-3 font-black text-white hover:bg-mint/90"
          >
            <Check className="me-1 h-3.5 w-3.5" />
            {L("قبول", "Approve")}
          </Button>
        )}
        {row.status !== "rejected" && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setDecision({ application: row, mode: "reject" })}
            className="h-9 rounded-full border-destructive/30 px-3 font-black text-destructive"
          >
            <X className="me-1 h-3.5 w-3.5" />
            {L("رفض", "Reject")}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="lq-card space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto h-4 w-4 text-ink/35" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={L("ابحث بالاسم أو البريد الإلكتروني", "Search by name or email")}
              className="lq-input ps-9"
            />
          </div>
          <Button variant="outline" onClick={() => load()} className="h-12 rounded-full font-black">
            <RefreshCw className="me-2 h-4 w-4" />
            {L("تحديث", "Refresh")}
          </Button>
        </div>

        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="lq-input sm:max-w-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {lang === "ar" ? option.ar : option.en}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {rows === null ? (
        <p className="flex items-center justify-center gap-2 py-10 text-sm font-bold text-ink/50">
          <Loader2 className="h-4 w-4 animate-spin" />
          {L("جارٍ تحميل الطلبات", "Loading requests")}
        </p>
      ) : filtered.length === 0 ? (
        <div className="lq-card p-8 text-center">
          <p className="text-sm font-bold text-ink/55">
            {L("لا توجد طلبات مطابقة للتصفية الحالية.", "No requests match the current filters.")}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((row) => (
            <article key={row.id} className="lq-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-base font-black text-ink">{row.full_name}</p>
                  <p dir="ltr" className="truncate text-xs font-bold text-ink/55">{row.email}</p>
                  <p className="mt-1 text-[11px] font-bold text-ink/50">
                    {teamAreaLabel(row.area, lang)} · {formatDate(row.created_date, lang)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={row.status} />
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDetail(row)}
                    className="h-9 rounded-full font-black text-grape"
                  >
                    <Eye className="me-1 h-3.5 w-3.5" />
                    {L("تفاصيل", "Details")}
                  </Button>
                </div>
              </div>
              <div className="mt-3">{actionsFor(row)}</div>
            </article>
          ))}
        </div>
      )}

      {detail && (
        <TeamRequestDetails
          application={detail}
          onClose={() => setDetail(null)}
          actions={<div className="w-full">{actionsFor(detail)}</div>}
        />
      )}

      <TeamDecisionDialog target={decision} onClose={() => setDecision(null)} onDone={load} />
    </div>
  );
}