import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Loader2, Stethoscope, UserRound } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";
import { SpecialistFields } from "@/components/site/SpecialistFields";
import { SpecialistCard } from "@/components/specialists/SpecialistCard";
import { SpecialistCalendar } from "@/components/specialists/SpecialistCalendar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/lib/AuthContext";
import { SPECIALIST_FIELDS } from "@/lib/specialistFields";

export const Route = createFileRoute("/_site/specialists")({
  head: () => ({
    meta: [
      { title: "المختصون | لونُطق" },
      {
        name: "description",
        content:
          "دليل مختصي لونُطق المعتمدين: العلاج بالفن، العلاج الوظيفي، التخاطب والنطق واللغة، والإرشاد الأسري.",
      },
    ],
  }),
  component: SpecialistsPage,
});

function SpecialistsPage() {
  const { t } = useI18n();
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const [items, setItems] = useState(null);
  const [booking, setBooking] = useState(null);

  function openBooking(specialist) {
    if (isLoadingAuth) return;
    if (!isAuthenticated) {
      navigateToLogin();
      return;
    }
    setBooking(specialist);
  }

  function fieldRank(name) {
    const index = SPECIALIST_FIELDS.findIndex(
      (field) => field.ar === name || field.en === name || field.key === name,
    );
    return index === -1 ? SPECIALIST_FIELDS.length : index;
  }

  useEffect(() => {
    let active = true;
    base44.entities.SpecialistProfile
      .filter({ status: "approved" }, { sort: "-created_date", limit: 60 })
      .then((page) => {
        if (active) setItems(page?.items ?? []);
      })
      .catch(() => {
        if (active) setItems([]);
      });
    return () => {
      active = false;
    };
  }, []);

  // Only approved accounts the admin left visible ever reach this page.
  const listed = useMemo(
    () => (items ?? []).filter((item) => item.status === "approved" && item.visible !== false),
    [items],
  );

  // Approved specialists grouped under their field of expertise.
  const groups = useMemo(() => {
    const map = new Map();
    listed.forEach((item) => {
      const key = item.specialty || t("spec.otherField");
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(item);
    });
    return Array.from(map.entries()).sort((a, b) => fieldRank(a[0]) - fieldRank(b[0]));
  }, [listed, t]);

  return (
    <section className="lq-section py-12">
      <SectionHeading
        as="h1"
        eyebrow={t("nav.specialists")}
        title={t("spec.directoryTitle")}
        subtitle={t("spec.directorySub")}
      />
      <p className="mx-auto -mt-4 mb-8 max-w-2xl text-center text-base leading-relaxed text-ink/60">
        {t("spec.directoryIntro")}
      </p>

      <SpecialistFields />

      <div className="mt-12">
        {items === null ? (
          <p className="flex items-center justify-center gap-2 py-10 text-sm font-bold text-ink/50">
            <Loader2 className="h-4 w-4 animate-spin" />
            {t("spec.loading")}
          </p>
        ) : listed.length === 0 ? (
          <div className="lq-card mx-auto max-w-xl p-8 text-center">
            <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-grape/10 text-grape">
              <Stethoscope className="h-7 w-7" />
            </span>
            <h3 className="text-xl font-black text-ink">{t("spec.emptyTitle")}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink/60">
              {t("spec.emptyText")} {t("spec.emptySoon")}
            </p>
            <Button asChild className="mt-6 h-12 rounded-full px-6 font-black">
              <Link to="/register" search={{ type: "specialist" }}>
                <UserRound className="me-2 h-4 w-4" />
                {t("spec.join")}
              </Link>
            </Button>
          </div>
        ) : (
          groups.map(([fieldName, people]) => (
            <section key={fieldName} className="mt-10 first:mt-0">
              <div className="mb-4 flex items-center justify-center gap-3">
                <h3 className="text-xl font-black text-ink sm:text-2xl">{fieldName}</h3>
                <span className="rounded-full bg-grape/10 px-3 py-1 text-xs font-black text-grape">
                  {people.length}
                </span>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {people.map((specialist) => (
                  <SpecialistCard key={specialist.id} specialist={specialist} onBook={openBooking} />
                ))}
              </div>
            </section>
          ))
        )}
      </div>

      <Dialog open={!!booking} onOpenChange={(value) => !value && setBooking(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {t("spec.book")} · {booking?.full_name}
            </DialogTitle>
          </DialogHeader>
          {booking && <SpecialistCalendar specialist={booking} onBooked={() => setBooking(null)} />}
        </DialogContent>
      </Dialog>
    </section>
  );
}