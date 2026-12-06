import { Pause, Play, Square, Volume2, VolumeX } from "lucide-react";
import { useAudio } from "@/lib/audio";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

const TIMERS = [0, 5, 10, 15, 30];

export function MusicPlayer({ className }) {
  const { playing, toggle, stop, volume, setVolume, muted, setMuted, timerMinutes, setTimerMinutes } = useAudio();
  const { t } = useI18n();

  return (
    <Popover>
      <div className={cn("flex items-center gap-1", className)}>
        <Button
          type="button"
          onClick={toggle}
          variant="outline"
          className={cn(
            "h-11 gap-2 rounded-full border-border px-3 font-bold",
            playing && "border-grape/40 bg-grape/10 text-grape",
          )}
          aria-label={playing ? t("common.pause") : t("common.play")}
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          <span className="hidden text-xs sm:inline">{t("common.audio")}</span>
        </Button>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon" className="h-11 w-11 rounded-full" aria-label={t("common.volume")}>
            {muted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </Button>
        </PopoverTrigger>
      </div>
      <PopoverContent align="end" className="w-72 rounded-3xl border-border p-4">
        <p className="mb-3 text-sm font-black text-ink">{t("common.audio")}</p>
        <div className="mb-1 flex items-center justify-between text-xs font-bold text-ink/60">
          <span>{t("common.volume")}</span>
          <span>{Math.round((muted ? 0 : volume) * 100)}%</span>
        </div>
        <Slider
          value={[muted ? 0 : Math.round(volume * 100)]}
          onValueChange={([v]) => {
            setVolume(v / 100);
            setMuted(v === 0);
          }}
          max={100}
          step={1}
          aria-label={t("common.volume")}
        />
        <div className="mt-4 space-y-1">
          <p className="text-xs font-bold text-ink/60">{t("common.timer")}</p>
          <div className="flex flex-wrap gap-1.5">
            {TIMERS.map((minutes) => (
              <button
                key={minutes}
                type="button"
                onClick={() => setTimerMinutes(minutes)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-bold transition",
                  timerMinutes === minutes
                    ? "border-grape bg-grape text-white"
                    : "border-border bg-white text-ink/70 hover:border-grape/40",
                )}
              >
                {minutes === 0 ? t("common.off") : `${minutes} ${t("common.minutes")}`}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2">
          <Button variant="outline" size="sm" className="rounded-full" onClick={() => setMuted(!muted)}>
            {muted ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            <span className="ms-1 text-xs font-bold">{t("common.mute")}</span>
          </Button>
          <Button variant="ghost" size="sm" className="rounded-full text-destructive" onClick={stop}>
            <Square className="h-3.5 w-3.5" />
            <span className="ms-1 text-xs font-bold">{t("common.pause")}</span>
          </Button>
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-ink/40">lawnatiq_background.wav</p>
      </PopoverContent>
    </Popover>
  );
}