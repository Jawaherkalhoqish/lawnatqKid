import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { listSubscriptions, updateSubscription } from "@/lib/platform-fns";
import { useI18n, formatDate } from "@/lib/i18n";
import { AdminTable, AdminToolbar, LoadingRow } from "@/components/admin/AdminTable";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_authed/admin/subscriptions")({
  ssr: false,
  component: AdminSubscriptions,
});

const PLANS = [
  { value: "trial", ar: "تجريبية", en: "Trial" },
  { value: "monthly", ar: "شهرية", en: "Monthly" },
  { value: "yearly", ar: "سنوية", en: "Yearly" },
];
const STATUSES = [
  { value: "active", ar: "نشط", en: "Active" },
  { value: "expired", ar: "منتهي", en: "Expired" },
];

function AdminSubscriptions() {
  const { lang } = useI18n();
  const fetchRows = useServerFn(listSubscriptions);
  const save = useServerFn(updateSubscription);
  const [rows, setRows] = useState(null);
  const [search, setSearch] = useState("");
  const [drafts, setDrafts] = useState({});
  const [busyId, setBusyId] = useState("");
  const L = (ar, en) => (lang === "ar" ? ar : en);

  const load = useCallback(async () => {
    setRows(null);
    try {
      const data = await fetchRows();
      setRows(data);
      setDrafts(Object.fromEntries(data.map((row) => [row.id, { plan: row.plan, status: row.status }])));
    } catch {
      setRows([]);
    }
  }, [fetchRows]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = (rows || []).filter((row) => {
    const q = search.trim().toLowerCase();
    return !q || `${row.parent_name} ${row.parent_email}`.toLowerCase().includes(q);
  });

  async function persist(row) {
    const draft = drafts[row.id];
    if (!draft) return;
    setBusyId(row.id);
    try {
      const result = await save({ data: { id: row.id, plan: draft.plan, status: draft.status } });
      if (!result?.ok) {
        toast.error(L("تعذّر تحديث الاشتراك", "Could not update the subscription"));
        return;
      }
      toast.success(L("تم تحديث الاشتراك", "Subscription updated"));
      await load();
    } catch (err) {
      toast.error(err?.message || L("تعذّر تحديث الاشتراك", "Could not update the subscription"));
    } finally {
      setBusyId("");
    }
  }

  const columns = [
    {
      key: "parent",
      label: L("ولي الأمر", "Parent"),
      render: (row) => (
        <div>
          <p className="text-sm font-black text-ink">{row.parent_name}</p>
          <p dir="ltr" className="text-[11px] font-bold text-ink/50">{row.parent_email}</p>
        </div>
      ),
    },
    {
      key: "plan",
      label: L("الباقة", "Plan"),
      render: (row) => (
        <Select
          value={drafts[row.id]?.plan || row.plan}
          onValueChange={(value) => setDrafts((prev) => ({ ...prev, [row.id]: { ...prev[row.id], plan: value } }))}
        >
          <SelectTrigger className="h-9 w-[130px] rounded-xl text-xs font-black">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PLANS.map((plan) => (
              <SelectItem key={plan.value} value={plan.value}>
                {lang === "ar" ? plan.ar : plan.en}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    {
      key: "status",
      label: L("الحالة", "Status"),
      render: (row) => (
        <Select
          value={drafts[row.id]?.status || row.status}
          onValueChange={(value) => setDrafts((prev) => ({ ...prev, [row.id]: { ...prev[row.id], status: value } }))}
        >
          <SelectTrigger className="h-9 w-[120px] rounded-xl text-xs font-black">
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
      key: "end_date",
      label: L("ينتهي في", "Ends"),
      render: (row) => <span className="text-[11px] font-bold text-ink/55">{formatDate(row.end_date, lang)}</span>,
    },
    {
      key: "actions",
      label: "",
      render: (row) => (
        <Button
          size="sm"
          onClick={() => persist(row)}
          disabled={busyId === row.id}
          className="h-8 rounded-full px-3 text-[11px] font-black"
        >
          {busyId === row.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="me-1 h-3.5 w-3.5" />}
          {L("حفظ", "Save")}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <AdminToolbar
        search={search}
        onSearch={setSearch}
        placeholder={L("ابحث باسم ولي الأمر", "Search by parent name")}
        onRefresh={load}
        busy={rows === null}
      />
      {rows === null ? (
        <LoadingRow text={L("جارٍ تحميل الاشتراكات", "Loading subscriptions")} />
      ) : (
        <AdminTable columns={columns} rows={filtered} empty={L("لا توجد اشتراكات.", "No subscriptions.")} />
      )}
    </div>
  );
}