import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { listAccessUsers, listTeamMembers, setTeamPermissions, setUserRole } from "@/lib/platform-fns";
import { useI18n } from "@/lib/i18n";
import { TEAM_PERMISSIONS } from "@/lib/teamFields";
import { AdminTable, AdminToolbar, LoadingRow } from "@/components/admin/AdminTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_authed/admin/access")({
  ssr: false,
  component: AdminAccess,
});

const KIND_LABEL = {
  admin: ["الإدارة", "Admin"],
  specialist: ["مختص", "Specialist"],
  team: ["عضو فريق", "Team member"],
  parent: ["ولي أمر", "Parent"],
  other: ["حساب جديد", "New account"],
};

function AdminAccess() {
  const { lang } = useI18n();
  const fetchUsers = useServerFn(listAccessUsers);
  const fetchTeam = useServerFn(listTeamMembers);
  const changeRole = useServerFn(setUserRole);
  const savePermissions = useServerFn(setTeamPermissions);
  const [users, setUsers] = useState(null);
  const [team, setTeam] = useState([]);
  const [search, setSearch] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("user");
  const [busy, setBusy] = useState(false);
  const L = (ar, en) => (lang === "ar" ? ar : en);

  const load = useCallback(async () => {
    setUsers(null);
    try {
      const [userRows, teamRows] = await Promise.all([fetchUsers(), fetchTeam()]);
      setUsers(userRows);
      setTeam(teamRows);
    } catch {
      setUsers([]);
    }
  }, [fetchUsers, fetchTeam]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = (users || []).filter((row) => {
    const q = search.trim().toLowerCase();
    return !q || `${row.email} ${row.full_name}`.toLowerCase().includes(q);
  });

  async function invite(event) {
    event.preventDefault();
    if (!inviteEmail.trim()) return;
    setBusy(true);
    try {
      await base44.users.inviteUser(inviteEmail.trim(), inviteRole);
      toast.success(L("تم إرسال الدعوة", "Invitation sent"));
      setInviteEmail("");
      await load();
    } catch (err) {
      toast.error(err?.message || L("تعذّر إرسال الدعوة", "Could not send the invitation"));
    } finally {
      setBusy(false);
    }
  }

  async function applyRole(user, role) {
    try {
      const result = await changeRole({ data: { id: user.id, role } });
      if (!result?.ok) {
        toast.error(
          result?.reason === "primary_admin"
            ? L("لا يمكن تغيير دور حساب الإدارة الأساسي", "The primary admin role cannot be changed")
            : L("تعذّر تحديث الدور", "Could not update the role"),
        );
        return;
      }
      toast.success(L("تم تحديث الدور", "Role updated"));
      await load();
    } catch (err) {
      toast.error(err?.message || L("تعذّر تحديث الدور", "Could not update the role"));
    }
  }

  async function togglePermission(member, key) {
    const current = member.permissions || [];
    const next = current.includes(key) ? current.filter((item) => item !== key) : [...current, key];
    setTeam((prev) => prev.map((row) => (row.id === member.id ? { ...row, permissions: next } : row)));
    try {
      await savePermissions({ data: { id: member.id, permissions: next } });
    } catch (err) {
      toast.error(err?.message || L("تعذّر حفظ الصلاحية", "Could not save the permission"));
      await load();
    }
  }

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
        <Select value={row.role} onValueChange={(value) => applyRole(row, value)}>
          <SelectTrigger className="h-9 w-[130px] rounded-xl text-xs font-black">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="user">{L("مستخدم", "User")}</SelectItem>
            <SelectItem value="admin">{L("مسؤول", "Admin")}</SelectItem>
          </SelectContent>
        </Select>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <form onSubmit={invite} className="lq-card flex flex-wrap items-end gap-3 p-4">
        <div className="min-w-[220px] flex-1">
          <Label className="mb-1.5 block text-sm font-bold text-ink/70">{L("دعوة حساب جديد", "Invite a new account")}</Label>
          <Input
            type="email"
            value={inviteEmail}
            onChange={(event) => setInviteEmail(event.target.value)}
            dir="ltr"
            placeholder="name@example.com"
            className="lq-input"
          />
        </div>
        <Select value={inviteRole} onValueChange={setInviteRole}>
          <SelectTrigger className="lq-input w-[150px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="user">{L("مستخدم", "User")}</SelectItem>
            <SelectItem value="admin">{L("مسؤول", "Admin")}</SelectItem>
          </SelectContent>
        </Select>
        <Button type="submit" disabled={busy} className="h-12 rounded-full px-6 font-black">
          {busy ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <UserPlus className="me-2 h-4 w-4" />}
          {L("إرسال الدعوة", "Invite")}
        </Button>
      </form>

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

      <div className="lq-card space-y-3 p-5">
        <div>
          <p className="text-sm font-black text-ink">{L("صلاحيات أعضاء الفريق", "Team member permissions")}</p>
          <p className="text-[11px] font-bold text-ink/50">
            {L(
              "حدّد المجالات التي يعمل عليها كل عضو معتمد في فريق لونُطق.",
              "Choose the areas each approved LAWNATQ team member works on.",
            )}
          </p>
        </div>
        {team.length === 0 ? (
          <p className="rounded-2xl bg-muted/60 px-3 py-3 text-xs font-bold text-ink/50">
            {L("لا يوجد أعضاء فريق معتمدون بعد.", "No approved team members yet.")}
          </p>
        ) : (
          <div className="space-y-3">
            {team.map((member) => (
              <div key={member.id} className="rounded-2xl bg-muted/50 p-3">
                <p className="text-sm font-black text-ink">{member.full_name}</p>
                <p dir="ltr" className="text-[11px] font-bold text-ink/50">{member.email}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {TEAM_PERMISSIONS.map((permission) => {
                    const active = (member.permissions || []).includes(permission.key);
                    return (
                      <button
                        key={permission.key}
                        type="button"
                        onClick={() => togglePermission(member, permission.key)}
                        className={`rounded-full px-3 py-1 text-[11px] font-black transition ${
                          active ? "bg-grape text-white" : "bg-white text-ink/60 hover:text-grape"
                        }`}
                      >
                        {lang === "ar" ? permission.ar : permission.en}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}