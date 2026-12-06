import { CalendarCheck, FolderHeart, Languages, MessageCircleHeart, NotebookPen, ShieldCheck, Stethoscope } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SectionHeading, PillLink } from "@/components/site/SectionHeading";

export function ParentsFeatures() {
  const { t } = useI18n();
  const features = [
    { icon: FolderHeart, title: t("parent.f1"), desc: t("parent.f1d"), tone: "bg-grape/10 text-grape" },
    { icon: Languages, title: t("parent.f2"), desc: t("parent.f2d"), tone: "bg-sky/10 text-sky" },
    { icon: NotebookPen, title: t("parent.f3"), desc: t("parent.f3d"), tone: "bg-sun/15 text-[#b07d00]" },
    { icon: MessageCircleHeart, title: t("parent.f4"), desc: t("parent.f4d"), tone: "bg-coral/10 text-coral" },
    { icon: CalendarCheck, title: t("parent.f5"), desc: t("parent.f5d"), tone: "bg-mint/10 text-mint" },
    { icon: ShieldCheck, title: t("parent.f6"), desc: t("parent.f6d"), tone: "bg-[#A052FF]/10 text-[#A052FF]" },
  ];

  return (
    <section className="relative py-10">
      <div className="lq-section">
        <div className="lq-card relative overflow-hidden bg-gradient-to-br from-white via-[#FBF7FF] to-[#FFF7FA] p-7 sm:p-10">
          <div className="lq-blob -right-10 -top-10 h-40 w-40 bg-grape/25" aria-hidden="true" />
          <div className="relative">
            <SectionHeading eyebrow={t("nav.parents")} title={t("sec.parentsTitle")} subtitle={t("sec.parentsText")} align="start" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((f) => (
                <div key={f.title} className="rounded-3xl border border-border bg-white/85 p-5">
                  <span className={`mb-3 grid h-10 w-10 place-items-center rounded-2xl ${f.tone}`}>
                    <f.icon className="h-5 w-5" />
                  </span>
                  <h3 className="text-base font-black text-ink">{f.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink/60">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lq-card mt-5 flex flex-col items-start gap-5 bg-gradient-to-l from-[#EAF6FF] via-white to-[#F3E9FF] p-7 sm:flex-row sm:items-center">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-3xl bg-sky text-white">
            <Stethoscope className="h-7 w-7" />
          </span>
          <div className="flex-1">
            <h3 className="text-xl font-black text-ink">{t("sec.specTitle")}</h3>
            <p className="mt-1 text-[15px] leading-relaxed text-ink/65">{t("sec.specText")}</p>
          </div>
          <PillLink to="/parents" variant="outline" className="shrink-0">
            {t("spec.directory")}
          </PillLink>
        </div>
      </div>
    </section>
  );
}