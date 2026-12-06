import { useI18n } from "@/lib/i18n";
import { SPECIALIST_FIELDS } from "@/lib/specialistFields";

export function SpecialistFields() {
  const { t, lang } = useI18n();

  return (
    <div className="mt-8">
      <div className="mb-5 text-center">
        <h3 className="text-xl font-black text-ink">{t("spec.fieldsTitle")}</h3>
        <p className="mt-1 text-sm font-bold text-ink/55">{t("spec.fieldsSub")}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SPECIALIST_FIELDS.map((field) => (
          <div key={field.key} className="lq-card lq-card-hover flex items-start gap-3 p-5">
            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${field.tone}`}>
              <field.icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-base font-black text-ink">{lang === "ar" ? field.ar : field.en}</p>
              <p className="mt-1 text-xs font-bold leading-relaxed text-ink/55">
                {lang === "ar" ? field.descAr : field.descEn}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}