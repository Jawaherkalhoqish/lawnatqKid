import { createFileRoute } from "@tanstack/react-router";
import NotificationList from "@/components/notifications/NotificationList";

export const Route = createFileRoute("/_authed/parent/notifications")({
  component: ParentNotifications,
});

function ParentNotifications() {
  return <NotificationList />;
}