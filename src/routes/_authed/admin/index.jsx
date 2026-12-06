import { createFileRoute, redirect } from "@tanstack/react-router";

// The admin dashboard opens on its reports section: the sidebar has no separate overview.
export const Route = createFileRoute("/_authed/admin/")({
  ssr: false,
  beforeLoad: () => {
    throw redirect({ to: "/admin/reports" });
  },
});