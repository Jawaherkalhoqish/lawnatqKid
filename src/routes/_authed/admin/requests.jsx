import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, Eye, Info, Loader2, RefreshCw, Search, X } from "lucide-react";
import { listSpecialistRequests } from "@/lib/admin-fns";
import { useI18n, formatDate } from "@/lib/i18n";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { RequestDetails } from "@/components/admin/RequestDetails";
import { DecisionDialog } from "@/components/admin/DecisionDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_authed/admin/requests")({
  ssr: false,
  component: AdminRequests,
});

const STATUS_OPTIONS = [
  { value: "all", ar: "كل الحالات", en: "All statuses" },
  { value: "pending", ar: "بانتظار المراجعة", en: "Pending" },
  { value: "needs_information", ar: "بحاجة لاستكمال", en: "Needs information" },
  { value: "approved", ar: "معتمد", en: "Approved" },
  { value: "rejected", ar: "مرفوض", en: "Rejected" },
  { value: "suspended", ar: "موقوف", en: "Suspended" },
];

function AdminRequests() {
  const { lang } = useI18n();
  const fetchRows = useServerFn(listSpecialistRequests);
  const [rows, setRows] = useState(null);
  const [status, setStatus] = useState("pending");
  const [specialty, setSpecialty] = useState("all");
  const [from, setFrom] = useState("");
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

  const specialties = useMemo(
    () => Array.from(new Set((rows || []).map((row) => row.specialty).filter(Boolean))),
    [rows],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (rows || []).filter((row) => {
      if (status !== "all" && row.status !== status) return false;
      if (specialty !== "all" && row.specialty !== specialty) return false;
      if (from && (row.created_date || "").slice(0, 10) < from) return false;
      if (q && !`${row.full_name || ""} ${row.email || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, status, specialty, from, search]);

  function actionsFor(row) {
    return (
      <div className="flex flex-wrap gap-2">
        {["pending", "needs_information", "rejected"].includes(row.status) && (
          <Button
            size="sm"
            onClick={() => setDecision({ profile: row, mode: "approve" })}
            className="h-9 rounded-full bg-mint px-3 font-black text-white hover:bg-mint/90"
          >
            <Check className="me-1 h-3.5 w-3.5" />
            {L("قبول", "Approve")}
          </Button>
        )}
        {row.status !== "rejected" && row.status !== "suspended" && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setDecision({ profile: row, mode: "reject" })}
            className="h-9 rounded-full border-destructive/30 px-3 font-black text-destructive"
          >
            <X className="me-1 h-3.5 w-3.5" />
            {L("رفض", "Reject")}
          </Button>
        )}
        {row.status !== "approved" && row.status !== "suspended" && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setDecision({ profile: row, mode: "needs_information" })}
            className="h-9 rounded-full border-grape/30 px-3 font-black text-grape"
          >
            <Info className="me-1 h-3.5 w-3.5" />
            {L("استكمال بيانات", "More info")}
          </Button>
        )}
        {row.status === "suspended" && (
          <Button
            size="sm"
            onClick={() => setDecision({ profile: row, mode: "reactivate" })}
            className="h-9 rounded-full px-3 font-black"
          >
            {L("إعادة تفعيل", "Reactivate")}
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

        <div className="grid gap-2 sm:grid-cols-3">
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="lq-input">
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

          <Select value={specialty} onValueChange={setSpecialty}>
            <SelectTrigger className="lq-input">
              <SelectValue placeholder={L("التخصص", "Specialty")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{L("كل التخصصات", "All specialties")}</SelectItem>
              {specialties.map((value) => (
                <SelectItem key={value} value={value}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            type="date"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
            className="lq-input"
            aria-label={L("تاريخ التسجيل من", "Submitted from")}
          />
        </div>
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
                    {row.specialty || "—"} · {formatDate(row.created_date, lang)}
                    {row.phone ? ` · ${row.phone}` : ""}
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
        <RequestDetails
          profile={detail}
          onClose={() => setDetail(null)}
          actions={
            <div className="w-full">
              {actionsFor(detail)}
            </div>
          }
        />
      )}

      <DecisionDialog
        target={decision}
        onClose={() => setDecision(null)}
        onDone={load}
      />
    </div>
  );
}