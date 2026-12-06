import { useEffect } from "react";
import { toast } from "sonner";
import { BellRing } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

// Every new notification pops up at the top of the screen, glowing, so it is noticed.
export default function NotificationToaster() {
  const { user } = useAuth();

  useEffect(() => {
    if (!user?.id) return undefined;
    const unsubscribe = base44.entities.Notification.subscribe((event) => {
      if (event?.type !== "create") return;
      const record = event.data;
      if (!record || record.user_id !== user.id) return;
      toast(record.title || "", {
        description: record.body || "",
        icon: <BellRing className="h-5 w-5 text-grape" />,
        duration: 8000,
      });
    });
    return unsubscribe;
  }, [user?.id]);

  return null;
}