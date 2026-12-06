import { Pause, Play, Volume2 } from "lucide-react";
import { MUSIC_FILE_NAME, useAudio } from "@/lib/audio";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

export function AudioControls() {
  const { t } = useI18n();
  const { playing, toggle, volume, setVolume, muted, setMuted } = useAudio();
  const shown = muted ? 0 : Math.round(volume * 100);

  return (
    <div className="rounded-3xl border border-border bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-black text-ink">{t("common.audio")}</span>
        <Button
          type="button"
          onClick={toggle}
          variant="outline"
          className="h-10 rounded-full px-4 font-bold"
          aria-label={playing ? t("common.pause") : t("common.play")}
        >
          {playing ? <Pause className="me-2 h-4 w-4" /> : <Play className="me-2 h-4 w-4" />}
          {playing ? t("common.pause") : t("common.play")}
        </Button>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <Volume2 className="h-4 w-4 shrink-0 text-ink/40" aria-hidden="true" />
        <Slider
          value={[shown]}
          onValueChange={([value]) => {
            setVolume(value / 100);
            setMuted(value === 0);
          }}
          max={100}
          step={1}
          aria-label={t("common.volume")}
          className="flex-1"
        />
        <span className="w-10 text-end text-xs font-bold text-ink/50">{shown}%</span>
      </div>
      <p className="mt-2 text-[11px] text-ink/40">{MUSIC_FILE_NAME}</p>
    </div>
  );
}