import { useRecords } from "@/hooks/useRecords";
import { useI18n } from "@/lib/i18n";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function ChildSelect({ value, onChange, allowAll = false, className }) {
  const { t } = useI18n();
  const { items } = useRecords("Child", {}, { sort: "-created_date" });

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className={className || "h-11 w-full rounded-full sm:w-56"}>
        <SelectValue placeholder={t("common.selectChild")} />
      </SelectTrigger>
      <SelectContent>
        {allowAll && <SelectItem value="all">{t("common.all")}</SelectItem>}
        {items.map((child) => (
          <SelectItem key={child.id} value={child.id}>
            {child.avatar || "🙂"} {child.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}