import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, HeartHandshake } from "lucide-react";
import { Image } from "@/components/ui/image";
import { ASSETS } from "@/lib/assets";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

export function ParentsStatement() {
  const { t, isRTL } = useI18n();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  return (
    <section className="relative py-10" id="parents">
      <div className="lq-section">
        <div className="lq-card relative overflow-hidden bg-gradient-to-b from-[#FBF1EF] via-white to-[#F7F1F8] px-6 py-12 text-center sm:px-12 sm:py-16">
          <div className="lq-blob -right-12 -top-12 h-48 w-48 bg-grape/20" aria-hidden="true" />
          <div className="lq-blob -bottom-14 -left-10 h-44 w-44 bg-coral/20" aria-hidden="true" />
          <div className="relative mx-auto max-w-2xl">
            <Image
              src={ASSETS.welcome}
              alt="شخصية لونُطق"
              fittingType="fit"
              className="lq-float mx-auto mb-6 h-24 w-24"
            />
            <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-xs font-black text-coral">
              <HeartHandshake className="h-4 w-4" />
              {t("sec.parentsTitle")}
            </span>
            <p className="font-display text-[clamp(1.4rem,3.4vw,2.1rem)] font-black leading-snug text-ink">
              {t("parent.statement")}
            </p>
            <p className="mt-4 text-lg font-bold leading-relaxed text-grape">{t("parent.statementSub")}</p>
            <p className="mt-4 text-sm font-bold text-ink/50">{t("parent.enterHint")}</p>
            <Button asChild className="mt-6 h-12 rounded-full px-8 text-base font-black">
              <Link to="/login">
                {t("parent.enter")}
                <Arrow className="ms-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}