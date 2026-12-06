import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { getMySpecialistProfile } from "@/lib/specialist-fns";
import { SpecialistStatusPanel } from "@/components/specialists/SpecialistStatusPanel";

export const Route = createFileRoute("/_authed/specialist/status")({
  ssr: false,
  component: StatusPage,
});

function StatusPage() {
  const fetchMine = useServerFn(getMySpecialistProfile);
  const [profile, setProfile] = useState(undefined);

  useEffect(() => {
    let alive = true;
    fetchMine()
      .then((value) => alive && setProfile(value))
      .catch(() => alive && setProfile(null));
    return () => {
      alive = false;
    };
  }, [fetchMine]);

  if (profile === undefined) {
    return (
      <div className="grid min-h-screen place-items-center bg-cream">
        <Loader2 className="h-6 w-6 animate-spin text-grape" />
      </div>
    );
  }

  return <SpecialistStatusPanel profile={profile} />;
}