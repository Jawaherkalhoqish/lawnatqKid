import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useRecords } from "@/hooks/useRecords";
import { useI18n } from "@/lib/i18n";
import { AVATARS } from "@/lib/kidData";
import { EmptyState } from "@/components/dashboard/Panels";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/_authed/parent/children")({
  component: ChildrenPage,
});

const EMPTY = { name: "", age: 6, language: "ar", avatar: "🦄", pin_code: "" };

function ChildrenPage() {
  const { t, lang } = useI18n();
  const { items, reload } = useRecords("Child", {}, { sort: "-created_date" });
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);

  function openNew() {
    setEditing(null);
    setForm(EMPTY);
    setOpen(true);
  }

  function openEdit(child) {
    setEditing(child);
    setForm({
      name: child.name || "",
      age: child.age || 6,
      language: child.language || "ar",
      avatar: child.avatar || "🦄",
      pin_code: child.pin_code || "",
    });
    setOpen(true);
  }

  async function save(event) {
    event.preventDefault();
    if (form.pin_code && !/^\d{4}$/.test(form.pin_code)) {
      toast.error(lang === "ar" ? "رمز PIN يجب أن يكون ٤ أرقام." : "PIN must be 4 digits.");
      return;
    }
    setBusy(true);
    const payload = { ...form, age: Number(form.age) || 5 };
    try {
      if (editing) await base44.entities.Child.update(editing.id, payload);
      else {
        const me = await base44.auth.me();
        await base44.entities.Child.create({ ...payload, parent_id: me.id });
      }
      toast.success(t("common.saved"));
      setOpen(false);
      reload();
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  async function remove(child) {
    await base44.entities.Child.delete(child.id);
    toast.success(t("common.saved"));
    reload();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-bold text-ink/55">{t("parent.pinHint")}</p>
        <Button onClick={openNew} className="h-11 shrink-0 rounded-full font-black">
          <Plus className="me-1.5 h-4 w-4" />
          {t("parent.addChild")}
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState text={t("parent.noChildren")} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((child) => (
            <div key={child.id} className="lq-card p-5">
              <div className="mb-3 flex items-start justify-between">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-grape/15 to-coral/15 text-2xl">
                  {child.avatar || "🦄"}
                </span>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl" onClick={() => openEdit(child)} aria-label={t("common.edit")}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-destructive" aria-label={t("common.delete")}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="rounded-3xl">
                      <AlertDialogHeader>
                        <AlertDialogTitle>{t("parent.confirmDelete")}</AlertDialogTitle>
                        <AlertDialogDescription>{child.name}</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="rounded-full">{t("common.cancel")}</AlertDialogCancel>
                        <AlertDialogAction className="rounded-full bg-destructive" onClick={() => remove(child)}>
                          {t("common.delete")}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
              <h3 className="text-lg font-black text-ink">{child.name}</h3>
              <p className="text-xs font-bold text-ink/50">
                {t("parent.age")}: {child.age} · {child.language === "ar" ? "العربية" : "English"}
              </p>
              <p className="mt-1 text-xs font-bold text-ink/40">
                {t("parent.pin")}: {child.pin_code ? "••••" : "—"}
              </p>
              <Link to="/kid/$childId" params={{ childId: child.id }} className="mt-4 block">
                <Button variant="outline" className="h-11 w-full rounded-full font-black">
                  {t("parent.openChild")}
                </Button>
              </Link>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[88vh] overflow-y-auto rounded-3xl sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? t("parent.editChild") : t("parent.addChild")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={save} className="space-y-4">
            <div>
              <Label className="mb-1.5 block text-sm font-bold text-ink/70">{t("parent.childName")}</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="lq-input" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="mb-1.5 block text-sm font-bold text-ink/70">{t("parent.age")}</Label>
                <Input
                  type="number"
                  min="5"
                  max="10"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  className="lq-input"
                  required
                />
              </div>
              <div>
                <Label className="mb-1.5 block text-sm font-bold text-ink/70">{t("parent.language")}</Label>
                <Select value={form.language} onValueChange={(value) => setForm({ ...form, language: value })}>
                  <SelectTrigger className="lq-input">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ar">العربية</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label className="mb-1.5 block text-sm font-bold text-ink/70">{t("parent.avatar")}</Label>
              <div className="flex flex-wrap gap-2">
                {AVATARS.map((avatar) => (
                  <button
                    key={avatar}
                    type="button"
                    onClick={() => setForm({ ...form, avatar })}
                    className={`grid h-11 w-11 place-items-center rounded-2xl border text-xl transition ${
                      form.avatar === avatar ? "border-grape bg-grape/10" : "border-border bg-white"
                    }`}
                  >
                    {avatar}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label className="mb-1.5 block text-sm font-bold text-ink/70">{t("parent.pin")}</Label>
              <Input
                value={form.pin_code}
                onChange={(e) => setForm({ ...form, pin_code: e.target.value.replace(/\D/g, "").slice(0, 4) })}
                inputMode="numeric"
                placeholder="0000"
                dir="ltr"
                className="lq-input text-center tracking-[0.6em]"
              />
              <p className="mt-1 text-[11px] font-bold text-ink/40">{t("parent.pinHint")}</p>
            </div>
            <Button type="submit" disabled={busy} className="h-12 w-full rounded-full font-black">
              {t("parent.saveChild")}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}