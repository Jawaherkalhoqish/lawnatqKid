import { Mail } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";

export function ContactSection({ heading = true }) {
  const { t } = useI18n();

  return (
    <section className="relative py-14" id="contact">
      <div className="lq-section">
        {heading && (
          <SectionHeading eyebrow={t("nav.contact")} title={t("sec.contactTitle")} subtitle={t("sec.contactText")} />
        )}

        <div className="lq-card mx-auto max-w-xl bg-gradient-to-br from-white via-[#FBF7FF] to-[#F6F9FF] p-8 text-center">
          <p className="text-[15px] leading-relaxed text-ink/65">{t("contact.lead")}</p>
          <a
            href="mailto:lonotq@gmail.com"
            className="mt-5 inline-flex items-center gap-3 rounded-full bg-white px-6 py-3 text-base font-black text-grape ring-1 ring-grape/20 transition hover:ring-grape/50"
          >
            <Mail className="h-5 w-5" />
            <span dir="ltr">lonotq@gmail.com</span>
          </a>
        </div>

        <div className="mx-auto mt-10 max-w-xl border-t border-border/70 pt-6 text-center">
          <p className="text-xs font-black text-ink/45">{t("contact.follow")}</p>
          <a
            href="https://x.com/lonotqkid?s=11&t=WaOpSAeWu5oeQi45kse21w"
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-2 text-sm font-black text-ink/70 transition hover:text-grape"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-[13px] font-black text-white">
              𝕏
            </span>
            <span dir="ltr">@lonotqkid</span>
          </a>
        </div>
      </div>
    </section>
  );
}