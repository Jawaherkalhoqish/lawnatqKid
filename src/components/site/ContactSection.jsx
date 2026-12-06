import { Mail, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";

export function ContactSection({ heading = true }) {
  const { t } = useI18n();
  return (
    <section className="relative py-10" id="contact">
      <div className="lq-section">
        {heading && <SectionHeading eyebrow={t("nav.contact")} title={t("sec.contactTitle")} subtitle={t("sec.contactText")} />}
        <div className="grid gap-4 sm:grid-cols-2">
          <a
            href="mailto:lonotq@gmail.com"
            className="lq-card lq-card-hover flex items-center gap-4 bg-gradient-to-br from-[#F3E9FF] to-white p-6"
          >
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-grape text-white">
              <Mail className="h-6 w-6" />
            </span>
            <span>
              <span className="block text-xs font-bold text-ink/50">{t("contact.email")}</span>
              <span className="block text-lg font-black text-ink" dir="ltr">
                lonotq@gmail.com
              </span>
            </span>
          </a>
          <a
            href="https://x.com/lonotqkid?s=11&t=WaOpSAeWu5oeQi45kse21w"
            target="_blank"
            rel="noreferrer"
            className="lq-card lq-card-hover flex items-center gap-4 bg-gradient-to-br from-[#EAF6FF] to-white p-6"
          >
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sky text-white">
              <Sparkles className="h-6 w-6" />
            </span>
            <span>
              <span className="block text-xs font-bold text-ink/50">{t("contact.x")}</span>
              <span className="block text-lg font-black text-ink" dir="ltr">
                @lonotqkid
              </span>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}