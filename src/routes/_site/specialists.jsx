import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CalendarPlus, Loader2, ShieldCheck, UserRoundPlus, UserRoundSearch } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/_site/specialists")({
  head: () => ({ meta: [{ title: "المختصون | لونُطق" }] }),
  component: SpecialistsPage,
});

const GROUPS = [
  { key: "spec.art", match: ["art", "فن"] },
  { key: "spec.occupational", match: ["occupational", "وظيفي"] },
  { key: "spec.speech", match: ["speech", "تخاطب", "نطق", "لغة", "language"] },
  { key: "spec.family", match: ["family", "أسري", "اسري", "إرشاد"] },
];

function groupOf(specialty = "") {
  const value = specialty.toLowerCase();
  const found = GROUPS.find((group) => group.match.some((word) => value.includes(word)));
  return found ? found.key : "spec.other";
}

function initials(name = "") {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]).join("") || "؟";
}

function SpecialistsPage() {
  const { t, lang } = useI18n();
  const [loading, setLoading] = useState(true);
  const [specialists, setSpecialists] = useState([]);

  useEffect(() => {
    let alive = true;
    base44.entities.SpecialistProfile.filter({ status: "approved" }, { sort: "-created_date", limit: 100 })
      .then((page) => {
        if (alive) setSpecialists(page?.items || []);
      })
      .catch(() => {
        if (alive) setSpecialists([]);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const grouped = GROUPS.concat({ key: "spec.other" }).map((group) => ({
    key: group.key,
    items: specialists.filter((item) => groupOf(item.specialty) === group.key),
  }));

  return (
    <div className="lq-section py-10">
      <SectionHeading eyebrow={t("sec.specTitle")} title={t("spec.dirTitle")} subtitle={t("spec.dirSub")} />

      <div className="lq-card mb-8 flex flex-col items-center gap-3 bg-[#F0F5F1] p-6 text-center">
        <p className="font-display text-lg font-black text-ink">{t("spec.tagline")}</p>
        <p className="max-w-2xl text-sm leading-relaxed text-ink/60">{t("sec.specText")}</p>
      </div>

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <div key={index} className="lq-card flex items-center gap-3 p-6">
              <Loader2 className="h-5 w-5 animate-spin text-grape" />
              <span className="text-sm font-bold text-ink/50">{t("common.loading")}</span>
            </div>
          ))}
        </div>
      ) : specialists.length === 0 ? (
        <div className="lq-card mx-auto max-w-xl p-10 text-center">
          <span className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-3xl bg-[#F7F1F8] text-grape">
            <UserRoundSearch className="h-8 w-8" />
          </span>
          <h3 className="text-xl font-black text-ink">{t("spec.dirEmptyTitle")}</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink/60">{t("spec.dirEmptyText")}</p>
          <Button asChild className="mt-6 h-11 rounded-full px-6 font-black">
            <Link to="/register" search={{ type: "specialist" }}>
              <UserRoundPlus className="me-2 h-4 w-4" />
              {t("spec.joinCta")}
            </Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-10">
          {grouped
            .filter((group) => group.items.length > 0)
            .map((group) => (
              <section key={group.key}>
                <h2 className="mb-4 flex items-center gap-2 text-lg font-black text-ink">
                  <span className="h-1.5 w-6 rounded-full bg-grape" aria-hidden="true" />
                  {t(group.key)}
                  <span className="text-xs font-bold text-ink/40">({group.items.length})</span>
                </h2>
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {group.items.map((specialist) => (
                    <SpecialistCard key={specialist.id} specialist={specialist} />
                  ))}
                </div>
              </section>
            ))}
        </div>
      )}

      <div className="lq-card mt-10 flex flex-col items-center justify-between gap-4 bg-[#F7F1F8] p-6 sm:flex-row">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-grape text-white">
            <UserRoundPlus className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-lg font-black text-ink">{t("spec.pathJoin")}</h3>
            <p className="text-sm text-ink/60">{t("spec.pathJoinText")}</p>
          </div>
        </div>
        <Button asChild className="h-11 rounded-full px-6 font-black">
          <Link to="/register" search={{ type: "specialist" }}>
            {t("spec.joinCta")}
          </Link>
        </Button>
      </div>

      <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs font-bold text-ink/45">
        <ShieldCheck className="h-4 w-4" />
        {lang === "ar"
          ? "لا يطّلع المختص على أي بيانات طفل إلا بموافقة ولي الأمر، ويمكن إلغاء المشاركة في أي وقت."
          : "A specialist sees no child data without the parent's consent, and sharing can be revoked at any time."}
      </p>
    </div>
  );
}

function SpecialistCard({ specialist }) {
  const { t } = useI18n();
  const years = Number(specialist.years_experience) || 0;

  return (
    <article className="lq-card lq-card-hover flex h-full flex-col p-6">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#F7F1F8] font-display text-lg font-black text-grape">
          {initials(specialist.full_name)}
        </span>
        <div>
          <h3 className="text-base font-black text-ink">{specialist.full_name}</h3>
          <p className="text-xs font-bold text-coral">{specialist.specialty}</p>
        </div>
      </div>

      {specialist.bio && (
        <p className="max-h-[4.2rem] overflow-hidden text-sm leading-relaxed text-ink/65">{specialist.bio}</p>
      )}
      {specialist.qualification && (
        <p className="mt-2 text-xs font-bold leading-relaxed text-ink/45">{specialist.qualification}</p>
      )}
      {years > 0 && (
        <p className="mt-2 text-xs font-bold text-ink/45">
          {t("spec.experience")}: {years}
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" className="h-10 rounded-full px-4 text-xs font-black">
              {t("spec.viewProfile")}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-start">{specialist.full_name}</DialogTitle>
              <DialogDescription className="text-start">{specialist.specialty}</DialogDescription>
            </DialogHeader>
            <div className="space-y-3 text-sm leading-relaxed text-ink/70">
              {specialist.bio && <p>{specialist.bio}</p>}
              {specialist.qualification && (
                <p>
                  <span className="font-black text-ink">{t("auth.qualification")}: </span>
                  {specialist.qualification}
                </p>
              )}
              {specialist.workplace && (
                <p>
                  <span className="font-black text-ink">{t("auth.workplace")}: </span>
                  {specialist.workplace}
                </p>
              )}
              {years > 0 && (
                <p>
                  <span className="font-black text-ink">{t("spec.experience")}: </span>
                  {years}
                </p>
              )}
            </div>
          </DialogContent>
        </Dialog>

        <Button asChild className="h-10 rounded-full px-4 text-xs font-black">
          <Link to="/login">
            <CalendarPlus className="me-1.5 h-3.5 w-3.5" />
            {t("spec.book")}
          </Link>
        </Button>
      </div>
    </article>
  );
}