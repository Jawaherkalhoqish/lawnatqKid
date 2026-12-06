import { CalendarCheck, UserRound } from "lucide-react";
import { Image } from "@/components/ui/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export function SpecialistCard({ specialist, onBook }) {
  const { t } = useI18n();

  return (
    <article className="lq-card lq-card-hover p-6">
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

      {specialist.bio && <p className="text-sm leading-relaxed text-ink/65">{specialist.bio}</p>}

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
        <div>
          <dt className="inline text-ink/40">{t("spec.price")}: </dt>
          <dd className="inline">
            {specialist.price > 0 ? `${specialist.price} ${t("common.sar")}` : t("spec.free")}
          </dd>
        </div>
        <div>
          <dt className="inline text-ink/40">{t("spec.mode")}: </dt>
          <dd className="inline">
            {specialist.session_mode === "online"
              ? t("spec.online")
              : specialist.session_mode === "both"
                ? t("spec.both")
                : t("spec.inPerson")}
          </dd>
        </div>
        {specialist.location && (
          <div>
            <dt className="inline text-ink/40">{t("spec.location")}: </dt>
            <dd className="inline">{specialist.location}</dd>
          </div>
        )}
      </dl>

      <Button type="button" className="mt-5 h-11 w-full rounded-full font-black" onClick={() => onBook(specialist)}>
        <CalendarCheck className="me-2 h-4 w-4" />
        {t("spec.book")}
      </Button>
    </article>
  );
}