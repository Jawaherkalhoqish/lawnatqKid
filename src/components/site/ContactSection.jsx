import { ArrowLeft, ArrowRight, Mail } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useSiteSetting } from "@/hooks/useSiteSetting";
import { ContactForm } from "@/components/site/ContactForm";

const FALLBACK_EMAIL = "lonotq@gmail.com";

export function ContactSection({ showForm = true, titleAs = "h2" }) {
  const { t, isRTL } = useI18n();
  const settings = useSiteSetting();
  const email = settings?.support_email || FALLBACK_EMAIL;
  const Arrow = isRTL ? ArrowLeft : ArrowRight;
  const Tag = titleAs;

  return (
    <section id="contact" className="relative overflow-hidden py-14">
      <div className="lq-aura opacity-25" aria-hidden="true" />
      <div className="lq-section relative">
        <div className="mx-auto max-w-2xl rounded-[30px] border border-border bg-white p-8 text-center shadow-[0_30px_64px_-44px_rgba(138,79,255,0.6)] sm:p-10">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-grape/10 text-grape">
            <Mail className="h-8 w-8" strokeWidth={1.7} />
          </span>

          <Tag className="mt-5 block text-3xl font-black leading-tight text-ink sm:text-4xl">
            {t("sec.contactTitle")}
          </Tag>
          <p className="mt-2 text-lg font-black text-grape">{t("sec.contactText")}</p>
          <p className="mx-auto mt-3 max-w-md text-base font-medium leading-loose text-ink/65">
            {t("contact.intro")}
          </p>

          <p className="mt-7 text-sm font-black text-ink/70">{t("contact.cardTitle")}</p>
          <a
            href={`mailto:${email}`}
            dir="ltr"
            className="mt-1.5 inline-block font-display text-xl font-black text-grape underline decoration-grape/25 decoration-2 underline-offset-8 transition hover:decoration-grape/60 sm:text-2xl"
          >
            {email}
          </a>

          <div className="mt-6">
            <a
              href={`mailto:${email}`}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-grape px-7 text-base font-black text-white shadow-[0_18px_34px_-16px_rgba(138,79,255,0.95)] transition hover:bg-[#7a3ef0]"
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