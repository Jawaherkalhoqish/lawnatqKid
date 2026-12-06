import { Mail, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SectionHeading } from "@/components/site/SectionHeading";

export function ContactSection({ heading = true }) {
  const { t } = useI18n();

  return (
    <section className="relative py-10" id="contact">
      <div className="lq-section">
        {heading && (
          <SectionHeading eyebrow={t("nav.contact")} title={t("sec.contactTitle")} subtitle={t("sec.contactText")} />
        )}

        <div className="mx-auto max-w-2xl">
          <a
            href="mailto:lonotq@gmail.com"
            className="lq-card lq-card-hover flex flex-col items-center gap-4 bg-[#FBF1EF] p-8 text-center sm:flex-row sm:text-start"
          >
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-3xl bg-coral text-white">
              <Mail className="h-7 w-7" />
            </span>
            <span className="flex-1">
              <span className="block text-sm font-bold leading-relaxed text-ink/60">{t("contact.body")}</span>
              <span className="mt-1 block font-display text-xl font-black text-ink" dir="ltr">
                lonotq@gmail.com
              </span>
            </span>
          </a>

          <div className="mt-6 flex flex-col items-center gap-2 border-t border-border pt-6">
            <span className="text-xs font-bold text-ink/45">{t("contact.followX")}</span>
            <a
              href="https://x.com/lonotqkid?s=11&t=WaOpSAeWu5oeQi45kse21w"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-5 py-2.5 text-sm font-black text-ink/70 transition hover:border-grape/30 hover:text-grape"
            >
              <Sparkles className="h-4 w-4 text-grape" />
              <span dir="ltr">@lonotqkid</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}