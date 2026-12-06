import { createFileRoute } from "@tanstack/react-router";
import NotificationList from "@/components/notifications/NotificationList";

export const Route = createFileRoute("/_authed/specialist/notifications")({
  component: SpecialistNotifications,
});

function SpecialistNotifications() {
  return <NotificationList />;
}