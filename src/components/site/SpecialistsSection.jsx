import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Compass, UserRoundPlus } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Button } from "@/components/ui/button";

export function SpecialistsSection() {
  const { t, isRTL } = useI18n();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  return (
    <section className="relative py-10" id="specialists">
      <div className="lq-section">
        <SectionHeading eyebrow="LAWNATQ" title={t("sec.specTitle")} subtitle={t("spec.tagline")} />
        <p className="mx-auto mb-8 -mt-4 max-w-2xl text-center text-base leading-relaxed text-ink/60">
          {t("sec.specText")}
        </p>

        <div className="grid gap-5 md:grid-cols-2">
          <article className="lq-card lq-card-hover flex h-full flex-col bg-[#F0F5F1] p-7">
            <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-mint text-white">
              <Compass className="h-6 w-6" />
            </span>
            <h3 className="text-xl font-black text-ink">{t("spec.pathDiscover")}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-ink/65">{t("spec.pathDiscoverText")}</p>
            <Button asChild variant="outline" className="mt-6 h-11 w-fit rounded-full border-mint/30 bg-white px-6 font-black text-mint hover:bg-white/70 hover:text-mint">
              <Link to="/specialists">
                {t("spec.exploreCta")}
                <Arrow className="ms-2 h-4 w-4" />
              </Link>
            </Button>
          </article>

          <article className="lq-card lq-card-hover flex h-full flex-col bg-[#F7F1F8] p-7">
            <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-grape text-white">
              <UserRoundPlus className="h-6 w-6" />
            </span>
            <h3 className="text-xl font-black text-ink">{t("spec.pathJoin")}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-ink/65">{t("spec.pathJoinText")}</p>
            <Button asChild className="mt-6 h-11 w-fit rounded-full px-6 font-black">
              <Link to="/register" search={{ type: "specialist" }}>
                {t("spec.joinCta")}
                <Arrow className="ms-2 h-4 w-4" />
              </Link>
            </Button>
          </article>
        </div>
      </div>
    </section>
  );
}