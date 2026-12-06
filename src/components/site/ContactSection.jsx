import { ArrowLeft, ArrowRight, Mail } from "lucide-react";
import { Image } from "@/components/ui/image";
import { ASSETS } from "@/lib/assets";
import { useI18n } from "@/lib/i18n";
import { ContactForm } from "@/components/site/ContactForm";

const EMAIL = "lonotq@gmail.com";
const X_URL = "https://x.com/lonotqkid?s=11&t=WaOpSAeWu5oeQi45kse21w";

export function ContactSection({ heading = true }) {
  const { t, isRTL } = useI18n();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  return (
    <section id="contact" className="relative overflow-hidden py-14">
      <div className="lq-aura opacity-25" aria-hidden="true" />
      <div className="lq-section relative">
        {heading && (
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-black text-ink sm:text-4xl">{t("sec.contactTitle")}</h2>
            <p className="mt-2 text-lg font-black text-grape">{t("sec.contactText")}</p>
            <p className="mt-2 text-[15px] leading-relaxed text-ink/60">{t("contact.intro")}</p>
          </div>
        )}

        <div className="relative mx-auto mt-7 max-w-2xl overflow-hidden rounded-[28px] border border-border bg-gradient-to-br from-[#F6EEFF] via-white to-[#EDF7FF] p-7 shadow-[0_28px_60px_-40px_rgba(138,79,255,0.7)] sm:p-9">
          <div className="lq-blob -top-6 end-6 h-20 w-20 bg-coral/40" aria-hidden="true" />
          <div className="lq-blob -bottom-8 start-8 h-24 w-24 bg-sky/40" aria-hidden="true" />
          <Image
            src={ASSETS.celebrate}
            alt=""
            aria-hidden="true"
            fittingType="fit"
            className="pointer-events-none absolute -top-2 start-2 hidden h-24 w-24 object-contain opacity-70 sm:block"
          />

          <div className="relative flex flex-col items-center text-center">
            <span className="grid h-16 w-16 place-items-center rounded-[22px] bg-grape text-white shadow-[0_18px_36px_-18px_rgba(138,79,255,0.95)]">
              <Mail className="h-8 w-8" strokeWidth={1.7} />
            </span>
            <h3 className="mt-4 text-xl font-black text-ink sm:text-2xl">{t("contact.cardTitle")}</h3>
            <p className="mt-1.5 text-sm font-bold text-ink/60">{t("contact.cardText")}</p>
            <a
              href={`mailto:${EMAIL}`}
              dir="ltr"
              className="mt-4 font-display text-xl font-black text-grape underline decoration-grape/25 decoration-2 underline-offset-8 transition hover:decoration-grape/60 sm:text-2xl"
            >
              {EMAIL}
            </a>
            <a
              href={`mailto:${EMAIL}`}
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-grape px-7 text-sm font-black text-white shadow-[0_18px_34px_-16px_rgba(138,79,255,0.95)] transition hover:bg-[#7a3ef0]"
            >
              {t("contact.cta")}
              <Arrow className="h-4 w-4" />
            </a>
          </div>
        </div>

        <ContactForm />

        <div className="mx-auto mt-7 max-w-2xl">
          <div className="flex items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-border" />
            <span className="text-[11px] font-black text-ink/35">{t("contact.or")}</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <div className="mt-6 rounded-[24px] border border-border bg-white/85 p-6 text-center shadow-[0_18px_44px_-34px_rgba(138,79,255,0.5)]">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-ink text-white">
              <span className="text-lg font-black leading-none">𝕏</span>
            </span>
            <h3 className="mt-3 text-lg font-black text-ink">{t("contact.xTitle")}</h3>
            <p className="mt-1 text-sm font-bold text-ink/60">{t("contact.xText")}</p>
            <p className="mt-2 text-sm font-black text-grape" dir="ltr">
              @lonotqkid
            </p>
            <a
              href={X_URL}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink/10 bg-white px-6 text-sm font-black text-ink transition hover:border-grape/40 hover:text-grape"
            >
              {t("contact.xCta")}
              <Arrow className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}