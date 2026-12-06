import { ArrowLeft, ArrowRight, Mail } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { ContactForm } from "@/components/site/ContactForm";

const EMAIL = "lonotq@gmail.com";

export function ContactSection({ heading = true, showForm = true }) {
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

        <div className="mx-auto mt-7 max-w-xl rounded-[28px] border border-border bg-white p-7 text-center shadow-[0_26px_60px_-42px_rgba(138,79,255,0.6)] sm:p-9">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-grape/10 text-grape">
            <Mail className="h-7 w-7" strokeWidth={1.8} />
          </span>
          <h3 className="mt-4 text-xl font-black text-ink">{t("contact.cardTitle")}</h3>
          <p className="mt-1.5 text-sm font-bold text-ink/55">{t("contact.cardText")}</p>
          <a
            href={`mailto:${EMAIL}`}
            dir="ltr"
            className="mt-4 inline-block font-display text-lg font-black text-grape underline decoration-grape/25 decoration-2 underline-offset-8 transition hover:decoration-grape/60 sm:text-xl"
          >
            {EMAIL}
          </a>
          <div className="mt-6">
            <a
              href={`mailto:${EMAIL}`}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-grape px-7 text-sm font-black text-white shadow-[0_18px_34px_-16px_rgba(138,79,255,0.95)] transition hover:bg-[#7a3ef0]"
            >
              {t("contact.cta")}
              <Arrow className="h-4 w-4" />
            </a>
          </div>
        </div>

        {showForm && <ContactForm />}
      </div>
    </section>
  );
}