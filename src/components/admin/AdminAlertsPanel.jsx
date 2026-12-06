import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Bell, ClipboardList, Inbox, Mail, RefreshCw } from "lucide-react";
import { adminAlerts } from "@/lib/platform-fns";
import { useI18n, formatDate } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

export default function AdminAlertsPanel() {
  const { lang } = useI18n();
  const fetchAlerts = useServerFn(adminAlerts);
  const [alerts, setAlerts] = useState(null);
  const [busy, setBusy] = useState(false);
  const L = (ar, en) => (lang === "ar" ? ar : en);

  const load = useCallback(async () => {
    setBusy(true);
    try {
      setAlerts(await fetchAlerts());
    } catch {
      setAlerts({ pending: 0, needs_information: 0, newMessages: 0, items: [] });
    } finally {
      setBusy(false);
    }
  }, [fetchAlerts]);

  useEffect(() => {
    load().catch(() => null);
  }, [load]);

  const counters = alerts
    ? [
        { label: L("طلبات جديدة", "New requests"), value: alerts.pending, to: "/admin/requests", icon: ClipboardList },
        { label: L("بانتظار معلومات", "Awaiting information"), value: alerts.needs_information, to: "/admin/requests", icon: Inbox },
        { label: L("رسائل جديدة", "New messages"), value: alerts.newMessages, to: "/admin/messages", icon: Mail },
      ]
    : [];

  return (
    <div className="lq-card p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-grape" />
          <p className="text-sm font-black text-ink">{L("تنبيهات تحتاج انتباهك", "Alerts that need your attention")}</p>
        </div>
        <Button variant="ghost" onClick={load} disabled={busy} className="h-8 rounded-full px-3 text-xs font-black">
          <RefreshCw className={`me-1 h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} />
          {L("تحديث", "Refresh")}
        </Button>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        {counters.map((counter) => (
          <Link key={counter.label} to={counter.to} className="rounded-2xl border border-border/70 bg-muted/40 p-3 transition hover:border-grape/40">
            <div className="flex items-center gap-2 text-[10px] font-black text-ink/45">
              <counter.icon className="h-3.5 w-3.5" />
              {counter.label}
            </div>
            <p className="mt-1 text-xl font-black text-ink">{counter.value ?? 0}</p>
          </Link>
        ))}
      </div>

      {alerts && alerts.items.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {alerts.items.map((item) => (
            <li key={item.id}>
              <Link to={item.link} className="flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-xs font-bold text-ink/70 hover:bg-muted/60">
                <span className="flex min-w-0 items-center gap-2">
                  {item.kind === "request" ? (
                    <ClipboardList className="h-3.5 w-3.5 shrink-0 text-grape" />
                  ) : (
                    <Mail className="h-3.5 w-3.5 shrink-0 text-sky" />
                  )}
                  <span className="truncate">
                    {item.title}
                    {item.subtitle ? ` · ${item.subtitle}` : ""}
                  </span>
                </span>
                <span className="shrink-0 text-[10px] font-bold text-ink/40">{formatDate(item.date, lang)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}