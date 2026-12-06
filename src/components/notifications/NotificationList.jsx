import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useRecords } from "@/hooks/useRecords";
import { useI18n, formatDateTime } from "@/lib/i18n";
import { EmptyState } from "@/components/dashboard/Panels";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// Every dashboard shows only the notifications addressed to the signed-in user.
export default function NotificationList() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const { items, reload } = useRecords(
    "Notification",
    { user_id: user?.id || "none" },
    { sort: "-created_date", limit: 50 },
  );

  async function markAll() {
    const unread = items.filter((item) => !item.is_read);
    await Promise.all(unread.map((item) => base44.entities.Notification.update(item.id, { is_read: true })));
    reload();
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button variant="outline" className="h-10 rounded-full text-xs font-black" onClick={markAll}>
          {t("parent.markRead")}
        </Button>
      </div>
      {items.length === 0 ? (
        <EmptyState text={t("parent.empty")} />
      ) : (
        <ul className="space-y-2">
          {items.map((notification) => (
            <li key={notification.id} className={`lq-card p-4 ${notification.is_read ? "" : "border-grape/30 bg-grape/5"}`}>
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-black text-ink">{notification.title}</p>
                {!notification.is_read && (
                  <Badge className="rounded-full bg-grape text-[10px] font-black text-white">{t("common.notifications")}</Badge>
                )}
              </div>
              <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-ink/65">{notification.body}</p>
              <p className="mt-1 text-[10px] font-bold text-ink/40">{formatDateTime(notification.created_date, lang)}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}