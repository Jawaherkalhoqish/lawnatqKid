import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AuthGateError, requireSignedIn } from "@/components/auth/AuthGate";
import NotificationToaster from "@/components/notifications/NotificationToaster";
import { DEV_ADMIN_USER, isDevAdmin } from "@/lib/devAdmin";

// The real gate first: a signed-in visitor (any role) passes exactly as before.
// Only in preview/development, and only for the admin section, an unsignable
// session falls back to the UI-only dev admin, which production never has.
async function gate(args) {
  try {
    return await requireSignedIn(args);
  } catch (error) {
    if (isDevAdmin() && args.location.pathname.startsWith("/admin")) {
      return { user: DEV_ADMIN_USER };
    }
    throw error;
  }
}

export const Route = createFileRoute("/_authed")({
  ssr: false,
  beforeLoad: gate,
  errorComponent: AuthGateError,
  component: () => (
    <>
      <NotificationToaster />
      <Outlet />
    </>
  ),
});