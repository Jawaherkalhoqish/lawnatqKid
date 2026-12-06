import { createFileRoute } from "@tanstack/react-router";
import { GraduationCap, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";
import { HowItWorks } from "@/components/site/HowItWorks";

export const Route = createFileRoute("/_site/about")({
  head: () => ({ meta: [{ title: "من نحن | لونُطق" }] }),
  component: AboutPage,
});

function AboutPage() {
  const { t, lang } = useI18n();
  return (
    <>
      <div className="lq-section py-10">
        <SectionHeading as="h1" eyebrow="LAWNATQ" title={t("sec.aboutTitle")} subtitle={t("sec.aboutText")} />
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: Sparkles, title: t("sec.visionTitle"), text: t("sec.visionText"), tone: "bg-grape" },
            { icon: HeartHandshake, title: t("sec.missionTitle"), text: t("sec.missionText"), tone: "bg-coral" },
            {
              icon: GraduationCap,
              title: lang === "ar" ? "مشروع تخرج" : "Graduation project",
              text:
                lang === "ar"
                  ? "لونُطق مشروع تخرج في مجال الحاسب وتقنية المعلومات، بُني كمنصة ويب متكاملة تجمع التصميم وقاعدة البيانات والذكاء الاصطناعي."
                  : "LAWNATQ is a graduation project in the Computer and Information Technology field, built as a full web platform combining design, databases and AI.",
              tone: "bg-sky",
            },
          ].map((card) => (
            <article key={card.title} className="lq-card p-6">
              <span className={`mb-4 grid h-11 w-11 place-items-center rounded-2xl text-white ${card.tone}`}>
                <card.icon className="h-5 w-5" />
              </span>
              <h3 className="mb-2 text-lg font-black text-ink">{card.title}</h3>
              <p className="text-sm leading-loose text-ink/65">{card.text}</p>
            </article>
          ))}
        </div>
        <div className="lq-card mt-5 flex items-start gap-3 border-sun/40 bg-sun/10 p-6">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#b07d00]" />
          <p className="text-sm font-bold leading-relaxed text-ink/75">{t("hero.disclaimer")}</p>
        </div>
      </div>
      <HowItWorks />
    </>
  );
}