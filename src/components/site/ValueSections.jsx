import { Eye, Heart, Info } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";

export function ValueSections() {
  const { t } = useI18n();
  return (
    <section className="relative py-10">
      <div className="lq-section">
        <SectionHeading eyebrow="LAWNATQ" title={t("sec.visionMission")} />
        <div className="grid gap-5 lg:grid-cols-2">
          <article className="lq-card lq-card-hover relative overflow-hidden bg-gradient-to-br from-[#F4EBFF] to-[#FFF0F4] p-7">
            <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-grape text-white">
              <Eye className="h-6 w-6" />
            </span>
            <h3 className="mb-2 text-xl font-black text-ink">{t("sec.visionTitle")}</h3>
            <p className="text-[15px] leading-loose text-ink/70">{t("sec.visionText")}</p>
          </article>
          <article className="lq-card lq-card-hover relative overflow-hidden bg-gradient-to-br from-[#E9FBF6] to-[#EAF6FF] p-7">
            <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-mint text-white">
              <Heart className="h-6 w-6" />
            </span>
            <h3 className="mb-2 text-xl font-black text-ink">{t("sec.missionTitle")}</h3>
            <p className="text-[15px] leading-loose text-ink/70">{t("sec.missionText")}</p>
          </article>
        </div>
        <article className="lq-card mt-5 flex flex-col gap-4 bg-gradient-to-l from-[#FFF8E5] via-white to-[#FFF3F6] p-7 sm:flex-row sm:items-center">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sun text-white">
            <Info className="h-6 w-6" />
          </span>
          <div>
            <h3 className="mb-1 text-lg font-black text-ink">{t("sec.aboutTitle")}</h3>
            <p className="text-[15px] leading-loose text-ink/70">{t("sec.aboutText")}</p>
          </div>
        </article>
      </div>
    </section>
  );
}