import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { listAppointments, setAppointmentStatus } from "@/lib/platform-fns";
import { useI18n, formatDate } from "@/lib/i18n";
import { AdminTable, AdminToolbar, LoadingRow } from "@/components/admin/AdminTable";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_authed/admin/appointments")({
  ssr: false,
  component: AdminAppointments,
});

const STATUSES = [
  { value: "pending", ar: "بانتظار التأكيد", en: "Pending" },
  { value: "confirmed", ar: "مؤكد", en: "Confirmed" },
  { value: "completed", ar: "مكتمل", en: "Completed" },
  { value: "cancelled", ar: "ملغي", en: "Cancelled" },
];

function AdminAppointments() {
  const { lang } = useI18n();
  const fetchRows = useServerFn(listAppointments);
  const changeStatus = useServerFn(setAppointmentStatus);
  const [rows, setRows] = useState(null);
  const [search, setSearch] = useState("");
  const L = (ar, en) => (lang === "ar" ? ar : en);

  const load = useCallback(async () => {
    setRows(null);
    try {
      setRows(await fetchRows());
    } catch {
      setRows([]);
    }
  }, [fetchRows]);

  useEffect(() => {
    load();
  }, [load]);

  async function update(row, status) {
    try {
      const result = await changeStatus({ data: { id: row.id, status } });
      if (!result?.ok) {
        toast.error(L("تعذّر تحديث الموعد", "Could not update the appointment"));
        return;
      }
      toast.success(L("تم تحديث حالة الموعد", "Appointment status updated"));
      await load();
    } catch (err) {
      toast.error(err?.message || L("تعذّر تحديث الموعد", "Could not update the appointment"));
    }
  }

  const filtered = (rows || []).filter((row) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      `${row.child_name || ""} ${row.parent_name || ""} ${row.specialist_name || ""} ${row.date || ""}`
        .toLowerCase()
        .includes(q)
    );
  });

  const columns = [
    {
      key: "child",
      label: L("الطفل", "Child"),
      render: (row) => (
        <div>
          <p className="text-sm font-black text-ink">{row.child_name || "—"}</p>
          <p className="text-[11px] font-bold text-ink/50">{row.parent_name || ""}</p>
        </div>
      ),
    },
    { key: "specialist_name", label: L("المختص", "Specialist") },
    {
      key: "date",
      label: L("الموعد", "When"),
      render: (row) => (
        <span className="text-[11px] font-bold text-ink/65" dir="ltr">
          {row.date} · {row.time}
        </span>
      ),
    },
    {
      key: "status",
      label: L("الحالة", "Status"),
      render: (row) => (
        <Select value={row.status} onValueChange={(value) => update(row, value)}>
          <SelectTrigger className="h-9 w-[150px] rounded-xl text-xs font-black">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUSES.map((status) => (
              <SelectItem key={status.value} value={status.value}>
                {lang === "ar" ? status.ar : status.en}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    {
      key: "created_date",
      label: L("تاريخ الطلب", "Requested"),
      render: (row) => <span className="text-[11px] font-bold text-ink/55">{formatDate(row.created_date, lang)}</span>,
    },
  ];

  return (
    <div className="space-y-4">
      <AdminToolbar
        search={search}
        onSearch={setSearch}
        placeholder={L("ابحث بالطفل أو المختص أو التاريخ", "Search by child, specialist or date")}
        onRefresh={load}
        busy={rows === null}
      />
      {rows === null ? (
        <LoadingRow text={L("جارٍ تحميل المواعيد", "Loading appointments")} />
      ) : (
        <AdminTable columns={columns} rows={filtered} empty={L("لا توجد مواعيد.", "No appointments.")} />
      )}
    </div>
  );
}