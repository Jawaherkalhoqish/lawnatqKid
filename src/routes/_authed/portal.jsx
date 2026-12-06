import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { resolveHomePath } from "@/lib/roleHome";

export const Route = createFileRoute("/_authed/portal")({
  component: PortalRoute,
});

function PortalRoute() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [message, setMessage] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      const home = await resolveHomePath();
      if (!alive) return;
      navigate({ to: home === "/portal" ? "/parent" : home, replace: true });
    })().catch(() => navigate({ to: "/parent", replace: true }));
    return () => {
      alive = false;
    };
  }, [navigate, t]);

  return (
    <div className="grid min-h-screen place-items-center bg-cream">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-ink/40">{message || t("common.loading")}</p>
    </div>
  );
}