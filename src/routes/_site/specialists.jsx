import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { CalendarCheck, Loader2, Stethoscope, UserRound } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";
import { SpecialistFields } from "@/components/site/SpecialistFields";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SpecialistCalendar } from "@/components/specialists/SpecialistCalendar";
import { Image } from "@/components/ui/image";
import { useAuth } from "@/lib/AuthContext";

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
  const [field, setField] = useState("all");
  const [booking, setBooking] = useState(null);

  function openBooking(specialist) {
    if (isLoadingAuth) return;
    if (!isAuthenticated) {
      navigateToLogin();
      return;
    }
    setBooking(specialist);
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
  const listed = useMemo(() => (items ?? []).filter((item) => item.status === "approved" && item.visible !== false), [items]);

  const fields = useMemo(() => {
    const values = listed.map((item) => item.specialty).filter(Boolean);
    return Array.from(new Set(values));
  }, [listed]);

  const shown = field === "all" ? listed : listed.filter((item) => item.specialty === field);

  return (
    <section className="lq-section py-12">
      <SectionHeading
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
        <>
          <div className="mb-6 flex flex-wrap justify-center gap-2">
            {[{ key: "all", label: t("common.all") }, ...fields.map((value) => ({ key: value, label: value }))].map(
              (chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => setField(chip.key)}
                  className={`rounded-full border px-4 py-2 text-xs font-black transition ${
                    field === chip.key
                      ? "border-grape bg-grape text-white"
                      : "border-border bg-white text-ink/60 hover:border-grape/40"
                  }`}
                >
                  {chip.label}
                </button>
              ),
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((specialist) => (
              <article key={specialist.id} className="lq-card lq-card-hover p-6">
                <div className="mb-3 flex items-center gap-3">
                  {specialist.avatar ? (
                    <Image
                      src={specialist.avatar}
                      alt={specialist.full_name}
                      className="h-12 w-12 shrink-0 rounded-2xl object-cover"
                    />
                  ) : (
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-grape/10 text-grape">
                      <UserRound className="h-5 w-5" />
                    </span>
                  )}
                  <div>
                    <h3 className="text-lg font-black text-ink">{specialist.full_name}</h3>
                    {specialist.specialty && (
                      <Badge className="mt-1 rounded-full bg-mint/15 text-[11px] font-bold text-[#0d7a5c]">
                        {specialist.specialty}
                      </Badge>
                    )}
                  </div>
                </div>
                {specialist.bio && (
                  <p className="text-sm leading-relaxed text-ink/65">{specialist.bio}</p>
                )}
                <dl className="mt-4 space-y-1.5 text-xs font-bold text-ink/55">
                  {specialist.qualification && (
                    <div>
                      <dt className="inline text-ink/40">{t("auth.qualification")}: </dt>
                      <dd className="inline">{specialist.qualification}</dd>
                    </div>
                  )}
                  {specialist.workplace && (
                    <div>
                      <dt className="inline text-ink/40">{t("auth.workplace")}: </dt>
                      <dd className="inline">{specialist.workplace}</dd>
                    </div>
                  )}
                  {specialist.years_experience > 0 && (
                    <div>
                      <dt className="inline text-ink/40">{t("spec.experience")}: </dt>
                      <dd className="inline">{specialist.years_experience}</dd>
                    </div>
                  )}
                </dl>
                <Button
                  type="button"
                  className="mt-5 h-11 w-full rounded-full font-black"
                  onClick={() => openBooking(specialist)}
                >
                  <CalendarCheck className="me-2 h-4 w-4" />
                  {t("spec.book")}
                </Button>
              </article>
            ))}
          </div>
        </>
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