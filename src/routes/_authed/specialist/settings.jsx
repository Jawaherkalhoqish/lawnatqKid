import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { LogOut } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useI18n } from "@/lib/i18n";
import { useAudio } from "@/lib/audio";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_authed/specialist/settings")({
  component: SpecialistSettings,
});

function SpecialistSettings() {
  const { t, lang, setLang } = useI18n();
  const { logout } = useAuth();
  const { volume, setVolume } = useAudio();
  const [saved, setSaved] = useState(false);

  return (
    <div className="space-y-5">
      <section className="lq-card space-y-4 p-5">
        <h2 className="text-base font-black text-ink">{t("common.language")}</h2>
        <Select value={lang} onValueChange={setLang}>
          <SelectTrigger className="lq-input">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ar">العربية (RTL)</SelectItem>
            <SelectItem value="en">English (LTR)</SelectItem>
          </SelectContent>
        </Select>
      </section>

      <section className="lq-card space-y-3 p-5">
        <h2 className="text-base font-black text-ink">{t("common.audio")}</h2>
        <div className="flex items-center justify-between text-xs font-bold text-ink/55">
          <span>{t("common.volume")}</span>
          <span>{Math.round(volume * 100)}%</span>
        </div>
        <Slider value={[Math.round(volume * 100)]} min={0} max={100} step={1} onValueChange={([value]) => setVolume(value / 100)} />
        <Button variant="outline" className="h-11 w-full rounded-full font-black" onClick={() => setSaved(true)}>
          {saved ? t("parent.settingsSaved") : t("common.save")}
        </Button>
      </section>

      <Button variant="outline" className="h-12 w-full rounded-full border-destructive/30 font-black text-destructive" onClick={() => logout()}>
        <LogOut className="me-2 h-4 w-4" />
        {t("nav.logout")}
      </Button>
    </div>
  );
}