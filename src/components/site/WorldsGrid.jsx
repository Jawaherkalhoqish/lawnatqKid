import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";
import { WorldCards } from "@/components/site/WorldCards";

export function WorldsGrid() {
  const { t } = useI18n();

  return (
    <section className="relative py-14">
      <div className="lq-section">
        <SectionHeading eyebrow={t("nav.activities")} title={t("sec.activitiesTitle")} subtitle={t("sec.activitiesSub")} />
        <WorldCards />
      </div>
    </section>
  );
}