import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { History, Lock, ShieldCheck, UserCog } from "lucide-react";
import { listAccessUsers } from "@/lib/platform-fns";
import { recentAdminAudit } from "@/lib/admin-fns";
import { useAuth } from "@/lib/AuthContext";
import { useI18n, formatDate } from "@/lib/i18n";
import { AdminTable, AdminToolbar, LoadingRow } from "@/components/admin/AdminTable";

export const Route = createFileRoute("/_authed/admin/access")({
  ssr: false,
  component: AdminSecurity,
});

const KIND_LABEL = {
  admin: ["الإدارة", "Admin"],
  specialist: ["مختص", "Specialist"],
  parent: ["ولي أمر", "Parent"],
  other: ["حساب جديد", "New account"],
};

const ACTION_LABEL = {
  approve: ["قبول طلب", "Approved a request", "bg-mint/15 text-[#0d7a5c]"],
  reject: ["رفض طلب", "Rejected a request", "bg-destructive/10 text-destructive"],
  request_information: ["طلب معلومات", "Requested information", "bg-grape/10 text-grape"],
  suspend: ["إيقاف حساب", "Suspended an account", "bg-destructive/10 text-destructive"],
  reactivate: ["إعادة تفعيل", "Reactivated an account", "bg-mint/15 text-[#0d7a5c]"],
  visibility: ["تغيير الظهور", "Changed visibility", "bg-sky/15 text-sky"],
  update: ["تحديث بيانات", "Updated data", "bg-muted text-ink/60"],
  resubmit: ["إعادة إرسال", "Resubmitted", "bg-muted text-ink/60"],
};

function AdminSecurity() {
  const { user } = useAuth();
  const { lang } = useI18n();
  const fetchUsers = useServerFn(listAccessUsers);
  const fetchAudit = useServerFn(recentAdminAudit);
  const [users, setUsers] = useState(null);
  const [audit, setAudit] = useState([]);
  const [search, setSearch] = useState("");
  const L = (ar, en) => (lang === "ar" ? ar : en);

  const load = useCallback(async () => {
    setUsers(null);
    try {
      const [accounts, log] = await Promise.all([fetchUsers(), fetchAudit()]);
      setUsers(accounts);
      setAudit(log);
    } catch {
      setUsers([]);
      setAudit([]);
    }
  }, [fetchUsers, fetchAudit]);

  useEffect(() => {
    load().catch(() => null);
  }, [load]);

  const filtered = (users || []).filter((row) => {
    const q = search.trim().toLowerCase();
    return !q || `${row.email} ${row.full_name}`.toLowerCase().includes(q);
  });

  const admins = (users || []).filter((row) => row.role === "admin");

  const columns = [
    {
      key: "email",
      label: L("الحساب", "Account"),
      render: (row) => (
        <div>
          <p className="text-sm font-black text-ink">{row.full_name || "—"}</p>
          <p dir="ltr" className="text-[11px] font-bold text-ink/50">{row.email}</p>
        </div>
      ),
    },
    {
      key: "kind",
      label: L("النوع", "Type"),
      render: (row) => (
        <span className="rounded-full bg-grape/10 px-2.5 py-1 text-[11px] font-black text-grape">
          {L(KIND_LABEL[row.kind][0], KIND_LABEL[row.kind][1])}
        </span>
      ),
    },
    {
      key: "role",
      label: L("الدور", "Role"),
      render: (row) => (
        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-black ${
            row.role === "admin" ? "bg-mint/15 text-[#0d7a5c]" : "bg-muted text-ink/60"
          }`}
        >
          {row.role === "admin" ? L("مسؤول", "Admin") : L("مستخدم", "User")}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="lq-card flex items-center gap-3 p-4">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-grape/10 text-grape">
            <UserCog className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-black text-ink/45">{L("حسابك الإداري", "Your admin account")}</p>
            <p dir="ltr" className="truncate text-xs font-black text-ink">{user?.email || "—"}</p>
          </div>
        </div>
        <div className="lq-card flex items-center gap-3 p-4">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-mint/15 text-[#0d7a5c]">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[10px] font-black text-ink/45">{L("حسابات الإدارة", "Admin accounts")}</p>
            <p className="text-lg font-black text-ink">{admins.length}</p>
          </div>
        </div>
        <div className="lq-card flex items-center gap-3 p-4">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-sky/15 text-sky">
            <Lock className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[10px] font-black text-ink/45">{L("حماية الخادم", "Server-side protection")}</p>
            <p className="text-sm font-black text-[#0d7a5c]">{L("مفعّلة", "Active")}</p>
          </div>
        </div>
      </div>

      <div className="lq-card p-4">
        <p className="text-sm font-black text-ink">{L("كيف تُحمى لوحة الإدارة", "How the admin dashboard is protected")}</p>
        <ul className="mt-2 space-y-1.5 text-xs font-bold leading-relaxed text-ink/60">
          <li>
            •{" "}
            {L(
              "كل عملية إدارية تتحقق من دور الحساب (Admin) في الخادم قبل تنفيذها، ولا يكفي إخفاء الأزرار في الواجهة.",
              "Every admin operation verifies the account role (Admin) on the server before running; hiding buttons is never the protection.",
            )}
          </li>
          <li>
            •{" "}
            {L(
              "الحسابات العادية لا تستطيع فتح أي قسم من أقسام لوحة الإدارة أو قراءة بيانات أولياء الأمور والأطفال.",
              "Regular accounts cannot open any admin section or read parents' and children's data.",
            )}
          </li>
          <li>
            •{" "}
            {L(
              "لا يوجد نظام لفريق إداري أو دعوة مساعدين: الإدارة مسؤولية الحساب المسجّل بدور Admin فقط.",
              "There is no team or assistant-invite system: administration belongs only to the account registered with the Admin role.",
            )}
          </li>
        </ul>
      </div>

      <AdminToolbar
        search={search}
        onSearch={setSearch}
        placeholder={L("ابحث بالبريد الإلكتروني", "Search by email")}
        onRefresh={load}
        busy={users === null}
      />

      {users === null ? (
        <LoadingRow text={L("جارٍ تحميل الحسابات", "Loading accounts")} />
      ) : (
        <AdminTable columns={columns} rows={filtered} empty={L("لا توجد حسابات.", "No accounts.")} />
      )}

      <div className="lq-card p-4">
        <div className="mb-3 flex items-center gap-2">
          <History className="h-4 w-4 text-grape" />
          <p className="text-sm font-black text-ink">{L("آخر القرارات الإدارية", "Recent admin decisions")}</p>
        </div>
        {audit.length === 0 ? (
          <p className="rounded-2xl bg-muted/60 px-3 py-6 text-center text-xs font-bold text-ink/50">
            {L("لا توجد قرارات مسجلة بعد.", "No decisions recorded yet.")}
          </p>
        ) : (
          <ul className="divide-y divide-border/70">
            {audit.map((row) => {
              const meta = ACTION_LABEL[row.action] || ["إجراء", "Action", "bg-muted text-ink/60"];
              return (
                <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <p className="text-xs font-black text-ink">{row.target_name || row.target_id}</p>
                    <p className="text-[10px] font-bold text-ink/45">
                      {row.admin_name || "—"} · {formatDate(row.created_date, lang)}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-black ${meta[2]}`}>
                    {lang === "ar" ? meta[0] : meta[1]}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}