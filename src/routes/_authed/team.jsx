import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { getMyTeamApplication } from "@/lib/team-fns";
import { TeamStatus } from "@/components/team/TeamStatus";
import { TeamSpace } from "@/components/team/TeamSpace";

export const Route = createFileRoute("/_authed/team")({
  ssr: false,
  component: TeamPage,
});

function TeamPage() {
  const fetchMine = useServerFn(getMyTeamApplication);
  const [application, setApplication] = useState(undefined);

  useEffect(() => {
    let alive = true;
    fetchMine()
      .then((value) => alive && setApplication(value))
      .catch(() => alive && setApplication(null));
    return () => {
      alive = false;
    };
  }, [fetchMine]);

  if (application === undefined) {
    return (
      <div className="grid min-h-screen place-items-center bg-cream">
        <Loader2 className="h-6 w-6 animate-spin text-grape" />
      </div>
    );
  }

  if (application?.status !== "approved") {
    return <TeamStatus application={application} />;
  }

  return <TeamSpace application={application} />;
}