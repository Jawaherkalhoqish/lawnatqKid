import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";
import { WorldCards } from "@/components/site/WorldCards";

export const Route = createFileRoute("/_site/activities/")({
  head: () => ({ meta: [{ title: "الأنشطة | لونُطق" }] }),
  component: ActivitiesHubPage,
});

function ActivitiesHubPage() {
  const { t } = useI18n();

  return (
    <div className="lq-section py-12">
      <SectionHeading as="h1" eyebrow={t("nav.activities")} title={t("sec.activitiesTitle")} subtitle={t("world.hubSub")} />
      <WorldCards />
    </div>
  );
}