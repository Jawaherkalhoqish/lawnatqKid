import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Eye, EyeOff, History, Loader2, Pencil, RefreshCw, Search, ShieldCheck, ShieldOff } from "lucide-react";
import { toast } from "sonner";
import { listManagedSpecialists, setSpecialistVisibility } from "@/lib/admin-fns";
import { useI18n, formatDate } from "@/lib/i18n";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { RequestDetails } from "@/components/admin/RequestDetails";
import { DecisionDialog } from "@/components/admin/DecisionDialog";
import { SpecialistEditDialog } from "@/components/admin/SpecialistEditDialog";
import { AuditDialog } from "@/components/admin/AuditDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_authed/admin/specialists")({
  ssr: false,
  component: ManagedSpecialists,
});

function ManagedSpecialists() {
  const { lang } = useI18n();
  const fetchRows = useServerFn(listManagedSpecialists);
  const toggleVisibility = useServerFn(setSpecialistVisibility);
  const [rows, setRows] = useState(null);
  const [search, setSearch] = useState("");
  const [specialty, setSpecialty] = useState("all");
  const [detail, setDetail] = useState(null);
  const [editing, setEditing] = useState(null);
  const [audit, setAudit] = useState(null);
  const [decision, setDecision] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const L = (ar, en) => (lang === "ar" ? ar : en);

  const load = useCallback(async () => {
    setRows(null);
    try {
      setRows(await fetchRows({ data: {} }));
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
      if (specialty !== "all" && row.specialty !== specialty) return false;
      if (!q) return true;
      return `${row.full_name || ""} ${row.email || ""}`.toLowerCase().includes(q);
    });
  }, [rows, search, specialty]);

  async function changeVisibility(row) {
    setBusyId(row.id);
    try {
      const res = await toggleVisibility({ data: { id: row.id, visible: row.visible === false } });
      if (!res?.ok) throw new Error("failed");
      toast.success(
        row.visible === false
          ? L("أصبح الملف ظاهرًا في الدليل", "Profile is now listed")
          : L("تم إخفاء الملف من الدليل", "Profile hidden from the directory"),
      );
      await load();
    } catch {
      toast.error(L("تعذّر تحديث الظهور", "Could not update visibility"));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="lq-card flex flex-wrap items-center gap-2 p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto h-4 w-4 text-ink/35" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={L("ابحث بالاسم أو البريد الإلكتروني", "Search by name or email")}
            className="lq-input ps-9"
          />
        </div>
        <Select value={specialty} onValueChange={setSpecialty}>
          <SelectTrigger className="lq-input sm:w-56">
            <SelectValue />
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
        <Button variant="outline" onClick={() => load()} className="h-12 rounded-full font-black">
          <RefreshCw className="me-2 h-4 w-4" />
          {L("تحديث", "Refresh")}
        </Button>
      </div>

      {rows === null ? (
        <p className="flex items-center justify-center gap-2 py-10 text-sm font-bold text-ink/50">
          <Loader2 className="h-4 w-4 animate-spin" />
          {L("جارٍ التحميل", "Loading")}
        </p>
      ) : filtered.length === 0 ? (
        <div className="lq-card p-8 text-center">
          <p className="text-sm font-bold text-ink/55">
            {L("لا يوجد مختصون معتمدون بعد. سيظهرون هنا فور اعتماد طلباتهم.", "No approved specialists yet. They appear here once approved.")}
          </p>
        </div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {filtered.map((row) => (
            <article key={row.id} className="lq-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-base font-black text-ink">{row.full_name}</p>
                  <p dir="ltr" className="truncate text-xs font-bold text-ink/55">{row.email}</p>
                  <p className="mt-1 text-[11px] font-bold text-ink/50">
                    {row.specialty || "—"} · {formatDate(row.created_date, lang)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={row.status} />
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                      row.visible === false ? "bg-muted text-ink/50" : "bg-mint/15 text-[#0d7a5c]"
                    }`}
                  >
                    {row.visible === false ? L("مخفي من الدليل", "Hidden") : L("ظاهر في الدليل", "Listed")}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => setDetail(row)} className="h-9 rounded-full font-black">
                  <Eye className="me-1 h-3.5 w-3.5" />
                  {L("الملف", "Profile")}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setEditing(row)} className="h-9 rounded-full font-black">
                  <Pencil className="me-1 h-3.5 w-3.5" />
                  {L("تعديل", "Edit")}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setAudit(row)} className="h-9 rounded-full font-black">
                  <History className="me-1 h-3.5 w-3.5" />
                  {L("السجل", "Log")}
                </Button>

                {row.status === "approved" && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busyId === row.id}
                    onClick={() => changeVisibility(row)}
                    className="h-9 rounded-full font-black"
                  >
                    {row.visible === false ? <Eye className="me-1 h-3.5 w-3.5" /> : <EyeOff className="me-1 h-3.5 w-3.5" />}
                    {row.visible === false ? L("إظهار", "Show") : L("إخفاء", "Hide")}
                  </Button>
                )}

                {row.status === "approved" ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setDecision({ profile: row, mode: "suspend" })}
                    className="h-9 rounded-full border-destructive/30 font-black text-destructive"
                  >
                    <ShieldOff className="me-1 h-3.5 w-3.5" />
                    {L("إيقاف", "Suspend")}
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => setDecision({ profile: row, mode: "reactivate" })}
                    className="h-9 rounded-full font-black"
                  >
                    <ShieldCheck className="me-1 h-3.5 w-3.5" />
                    {L("إعادة تفعيل", "Reactivate")}
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {detail && <RequestDetails profile={detail} onClose={() => setDetail(null)} />}
      {editing && <SpecialistEditDialog profile={editing} onClose={() => setEditing(null)} onDone={load} />}
      {audit && <AuditDialog profile={audit} onClose={() => setAudit(null)} />}
      <DecisionDialog target={decision} onClose={() => setDecision(null)} onDone={load} />
    </div>
  );
}