import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteChildAccount, listAccounts } from "@/lib/platform-fns";
import { useI18n, formatDate } from "@/lib/i18n";
import { AdminTable, AdminToolbar, LoadingRow } from "@/components/admin/AdminTable";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

export const Route = createFileRoute("/_authed/admin/parents")({
  ssr: false,
  component: AdminParents,
});

function AdminParents() {
  const { lang } = useI18n();
  const fetchAccounts = useServerFn(listAccounts);
  const removeChild = useServerFn(deleteChildAccount);
  const [rows, setRows] = useState(null);
  const [search, setSearch] = useState("");
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const L = (ar, en) => (lang === "ar" ? ar : en);

  const load = useCallback(async () => {
    setRows(null);
    try {
      setRows(await fetchAccounts());
    } catch {
      setRows([]);
    }
  }, [fetchAccounts]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows || [];
    return (rows || []).filter((row) =>
      `${row.full_name || ""} ${row.email || ""} ${(row.children || []).map((child) => child.name).join(" ")}`
        .toLowerCase()
        .includes(q),
    );
  }, [rows, search]);

  async function confirmDelete() {
    if (!target) return;
    setBusy(true);
    try {
      const result = await removeChild({ data: { child_id: target.id } });
      if (!result?.ok) {
        toast.error(L("تعذّر حذف ملف الطفل", "Could not delete the child profile"));
        return;
      }
      toast.success(L("تم حذف ملف الطفل وبياناته", "The child profile and its data were deleted"));
      setTarget(null);
      await load();
    } catch (err) {
      toast.error(err?.message || L("تعذّر حذف ملف الطفل", "Could not delete the child profile"));
    } finally {
      setBusy(false);
    }
  }

  const columns = [
    {
      key: "parent",
      label: L("ولي الأمر", "Parent"),
      render: (row) => (
        <div>
          <p className="text-sm font-black text-ink">{row.full_name}</p>
          <p dir="ltr" className="text-[11px] font-bold text-ink/50">{row.email}</p>
        </div>
      ),
    },
    {
      key: "children",
      label: L("الأطفال", "Children"),
      render: (row) =>
        row.children.length === 0 ? (
          <span className="text-[11px] font-bold text-ink/40">{L("لا يوجد", "None")}</span>
        ) : (
          <div className="flex flex-wrap gap-1">
            {row.children.map((child) => (
              <span
                key={child.id}
                className="inline-flex items-center gap-1 rounded-full bg-grape/10 px-2 py-1 text-[11px] font-black text-grape"
              >
                {child.avatar ? `${child.avatar} ` : ""}
                {child.name} · {child.age}
                <button
                  type="button"
                  onClick={() => setTarget(child)}
                  aria-label={L("حذف", "Delete")}
                  className="text-destructive/70 hover:text-destructive"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        ),
    },
    {
      key: "subscription",
      label: L("الاشتراك", "Subscription"),
      render: (row) =>
        row.subscription ? (
          <span className="text-[11px] font-bold text-ink/70">
            {row.subscription.plan} · {row.subscription.status}
          </span>
        ) : (
          <span className="text-[11px] font-bold text-ink/40">—</span>
        ),
    },
    {
      key: "created_date",
      label: L("تاريخ التسجيل", "Joined"),
      render: (row) => <span className="text-[11px] font-bold text-ink/55">{formatDate(row.created_date, lang)}</span>,
    },
  ];

  return (
    <div className="space-y-4">
      <AdminToolbar
        search={search}
        onSearch={setSearch}
        placeholder={L("ابحث باسم ولي الأمر أو الطفل", "Search by parent or child name")}
        onRefresh={load}
        busy={rows === null}
      />
      {rows === null ? (
        <LoadingRow text={L("جارٍ تحميل الحسابات", "Loading accounts")} />
      ) : (
        <AdminTable columns={columns} rows={filtered} empty={L("لا توجد حسابات مطابقة.", "No matching accounts.")} />
      )}

      <ConfirmDialog
        open={Boolean(target)}
        title={L("حذف ملف الطفل", "Delete child profile")}
        text={L(
          `سيتم حذف ملف ${target?.name || ""} ورسوماته وقصصه وأنشطته نهائيًا. لا يمكن التراجع عن هذا الإجراء.`,
          `The profile of ${target?.name || ""}, with their drawings, stories and activities, will be permanently deleted. This cannot be undone.`,
        )}
        confirmLabel={L("حذف نهائي", "Delete permanently")}
        busy={busy}
        onConfirm={confirmDelete}
        onClose={() => setTarget(null)}
      />
    </div>
  );
}