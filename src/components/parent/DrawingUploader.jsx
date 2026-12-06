import { useRef, useState } from "react";
import { Crop, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { useI18n } from "@/lib/i18n";
import { uploadPrivateImage } from "@/lib/upload";

// Upload a paper drawing, adjust the frame (zoom + focal point), then store it privately.
export function DrawingUploader({ onUploaded }) {
  const { t } = useI18n();
  const inputRef = useRef(null);
  const [source, setSource] = useState("");
  const [zoom, setZoom] = useState(1);
  const [offsetY, setOffsetY] = useState(0);
  const [busy, setBusy] = useState(false);

  function pick(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setSource(String(reader.result));
      setZoom(1);
      setOffsetY(0);
    };
    reader.readAsDataURL(file);
  }

  async function save() {
    setBusy(true);
    try {
      const image = new window.Image();
      image.src = source;
      await new Promise((resolve) => {
        image.onload = resolve;
      });
      const size = 900;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, size, size);
      const scale = Math.max(size / image.width, size / image.height) * zoom;
      const drawW = image.width * scale;
      const drawH = image.height * scale;
      const x = (size - drawW) / 2;
      const y = (size - drawH) / 2 + (offsetY / 100) * size;
      ctx.drawImage(image, x, y, drawW, drawH);
      const fileUri = await uploadPrivateImage(canvas.toDataURL("image/png"), "paper-drawing.png");
      await onUploaded(fileUri);
      setSource("");
    } catch (err) {
      toast.error(err?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <input ref={inputRef} type="file" accept="image/*" onChange={pick} className="hidden" />
      {!source ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex w-full flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-grape/30 bg-grape/5 px-4 py-8 text-center transition hover:border-grape/60"
        >
          <Upload className="h-6 w-6 text-grape" />
          <span className="text-sm font-black text-ink">{t("parent.uploadDrawing")}</span>
          <span className="text-xs font-bold text-ink/45">{t("parent.uploadHint")}</span>
        </button>
      ) : (
        <div className="space-y-3">
          <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-3xl border border-border bg-white">
            <img
              src={source}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              style={{ transform: `scale(${zoom}) translateY(${offsetY}%)` }}
            />
            <span className="absolute bottom-2 end-2 rounded-full bg-white/90 px-2 py-1 text-[10px] font-black text-ink/60">
              <Crop className="inline h-3 w-3" /> 1:1
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-ink/55">Zoom</span>
            <Slider value={[zoom]} min={1} max={2.5} step={0.05} onValueChange={([v]) => setZoom(v)} className="flex-1" />
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-ink/55">Frame</span>
            <Slider value={[offsetY]} min={-20} max={20} step={1} onValueChange={([v]) => setOffsetY(v)} className="flex-1" />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="h-11 flex-1 rounded-full font-bold" onClick={() => setSource("")}>
              {t("common.cancel")}
            </Button>
            <Button className="h-11 flex-1 rounded-full font-black" onClick={save} disabled={busy}>
              {busy && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
              {t("common.save")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}