import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useI18n } from "@/lib/i18n";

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
      const [specialists, parents] = await Promise.all([
        base44.entities.SpecialistProfile.list(),
        base44.entities.ParentProfile.list(),
      ]);
      if (!alive) return;
      if (specialists.length > 0) {
        navigate({ to: "/specialist", replace: true });
        return;
      }
      if (parents.length > 0) {
        navigate({ to: "/parent", replace: true });
        return;
      }
      setMessage(t("common.loading"));
      navigate({ to: "/parent", replace: true });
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