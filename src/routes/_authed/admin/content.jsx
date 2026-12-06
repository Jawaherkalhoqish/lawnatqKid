import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteContent, listContent } from "@/lib/platform-fns";
import { useI18n, formatDate } from "@/lib/i18n";
import { AdminTable, AdminToolbar, LoadingRow } from "@/components/admin/AdminTable";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/admin/content")({
  ssr: false,
  component: AdminContent,
});

const KINDS = [
  { key: "drawings", ar: "الرسومات", en: "Drawings" },
  { key: "stories", ar: "القصص", en: "Stories" },
  { key: "activities", ar: "سجل الأنشطة", en: "Activity log" },
  { key: "moods", ar: "المشاعر", en: "Moods" },
];

function AdminContent() {
  const { lang } = useI18n();
  const fetchRows = useServerFn(listContent);
  const removeRow = useServerFn(deleteContent);
  const [kind, setKind] = useState("drawings");
  const [rows, setRows] = useState(null);
  const [search, setSearch] = useState("");
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const L = (ar, en) => (lang === "ar" ? ar : en);

  const load = useCallback(async () => {
    setRows(null);
    try {
      setRows(await fetchRows({ data: { kind, q: "" } }));
    } catch {
      setRows([]);
    }
  }, [fetchRows, kind]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = (rows || []).filter((row) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${row.title || ""} ${row.child_name || ""} ${row.detail || ""} ${row.activity_type || ""} ${row.mood || ""}`
      .toLowerCase()
      .includes(q);
  });

  async function confirmDelete() {
    if (!target) return;
    setBusy(true);
    try {
      await removeRow({ data: { kind, id: target.id } });
      toast.success(L("تم حذف العنصر", "Item deleted"));
      setTarget(null);
      await load();
    } catch (err) {
      toast.error(err?.message || L("تعذّر الحذف", "Could not delete"));
    } finally {
      setBusy(false);
    }
  }

  const columns = [
    {
      key: "title",
      label: L("العنوان", "Title"),
      render: (row) => (
        <p className="max-w-[240px] truncate text-sm font-black text-ink">
          {row.title || row.detail || row.activity_type || row.mood || "—"}
        </p>
      ),
    },
    { key: "child_name", label: L("الطفل", "Child") },
    {
      key: "detail",
      label: L("التفاصيل", "Details"),
      render: (row) => (
        <p className="max-w-[260px] truncate text-[11px] font-bold text-ink/60">
          {row.detail || row.description || row.activity_type || row.phase || "—"}
        </p>
      ),
    },
    {
      key: "created_date",
      label: L("التاريخ", "Date"),
      render: (row) => <span className="text-[11px] font-bold text-ink/55">{formatDate(row.created_date, lang)}</span>,
    },
    {
      key: "actions",
      label: "",
      render: (row) => (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setTarget(row)}
          className="h-8 rounded-full px-2 text-destructive"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <AdminToolbar
        search={search}
        onSearch={setSearch}
        placeholder={L("ابحث في المحتوى", "Search content")}
        onRefresh={load}
        busy={rows === null}
      >
        <div className="flex flex-wrap gap-2">
          {KINDS.map((option) => (
            <Button
              key={option.key}
              size="sm"
              variant={kind === option.key ? "default" : "outline"}
              onClick={() => setKind(option.key)}
              className="h-9 rounded-full font-black"
            >
              {lang === "ar" ? option.ar : option.en}
            </Button>
          ))}
        </div>
      </AdminToolbar>

      {rows === null ? (
        <LoadingRow text={L("جارٍ تحميل المحتوى", "Loading content")} />
      ) : (
        <AdminTable columns={columns} rows={filtered} empty={L("لا يوجد محتوى بعد.", "No content yet.")} />
      )}

      <ConfirmDialog
        open={Boolean(target)}
        title={L("حذف المحتوى", "Delete content")}
        text={L(
          "سيتم حذف هذا العنصر نهائيًا من المنصة. لا يمكن التراجع.",
          "This item will be permanently removed from the platform. This cannot be undone.",
        )}
        confirmLabel={L("حذف", "Delete")}
        busy={busy}
        onConfirm={confirmDelete}
        onClose={() => setTarget(null)}
      />
    </div>
  );
}