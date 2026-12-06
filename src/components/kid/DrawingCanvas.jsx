import { useEffect, useRef, useState } from "react";
import { Eraser, Loader2, Paintbrush, Redo2, Save, Trash2, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { useI18n } from "@/lib/i18n";
import { DRAWING_PALETTE } from "@/lib/kidData";
import { cn } from "@/lib/utils";

const W = 900;
const H = 675;

export function DrawingCanvas({ templateSvg, onSave, saving }) {
  const { t, lang } = useI18n();
  const paintRef = useRef(null);
  const bgRef = useRef(null);
  const drawing = useRef(false);
  const history = useRef([]);
  const [colorKey, setColorKey] = useState(DRAWING_PALETTE[7].key);
  const [color, setColor] = useState(DRAWING_PALETTE[7].shades[1]);
  const [size, setSize] = useState(10);
  const [tool, setTool] = useState("brush");
  const [ready, setReady] = useState(false);
  const activeColor = DRAWING_PALETTE.find((item) => item.key === colorKey);

  useEffect(() => {
    const ctx = paintRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    history.current = [];
    setReady(true);
    const bg = bgRef.current?.getContext("2d");
    if (bg) {
      bg.clearRect(0, 0, W, H);
      bg.fillStyle = "#FFFFFF";
      bg.fillRect(0, 0, W, H);
      if (templateSvg) {
        const img = new window.Image();
        const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(templateSvg)}`;
        img.onload = () => {
          bg.drawImage(img, 0, 0, W, H);
        };
        img.src = url;
      }
    }
  }, [templateSvg]);

  function pos(event) {
    const rect = paintRef.current.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * W,
      y: ((event.clientY - rect.top) / rect.height) * H,
    };
  }

  function pushHistory() {
    const ctx = paintRef.current.getContext("2d");
    history.current.push(ctx.getImageData(0, 0, W, H));
    if (history.current.length > 12) history.current.shift();
  }

  function start(event) {
    event.preventDefault();
    const ctx = paintRef.current.getContext("2d");
    pushHistory();
    drawing.current = true;
    const { x, y } = pos(event);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = tool === "eraser" ? "#000000" : color;
    ctx.lineWidth = tool === "eraser" ? size * 2 : size;
    ctx.globalCompositeOperation = tool === "eraser" ? "destination-out" : "source-over";
    ctx.lineTo(x + 0.1, y + 0.1);
    ctx.stroke();
  }

  function move(event) {
    if (!drawing.current) return;
    event.preventDefault();
    const ctx = paintRef.current.getContext("2d");
    const { x, y } = pos(event);
    ctx.lineTo(x, y);
    ctx.stroke();
  }

  function end() {
    drawing.current = false;
  }

  function undo() {
    const ctx = paintRef.current.getContext("2d");
    const previous = history.current.pop();
    if (previous) ctx.putImageData(previous, 0, 0);
  }

  function clear() {
    const ctx = paintRef.current.getContext("2d");
    pushHistory();
    ctx.clearRect(0, 0, W, H);
  }

  function save() {
    const out = document.createElement("canvas");
    out.width = W;
    out.height = H;
    const ctx = out.getContext("2d");
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(bgRef.current, 0, 0);
    ctx.drawImage(paintRef.current, 0, 0);
    onSave(out.toDataURL("image/png"));
  }

  return (
    <div className="space-y-3">
      <div className="relative mx-auto w-full overflow-hidden rounded-[24px] border-2 border-grape/20 bg-white shadow-inner">
        <canvas ref={bgRef} width={W} height={H} className="block h-auto w-full" />
        <canvas
          ref={paintRef}
          width={W}
          height={H}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerLeave={end}
          className="absolute inset-0 h-full w-full touch-none"
          aria-label={t("kid.drawFree")}
        />
      </div>

      <div className="lq-card space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={tool === "brush" ? "default" : "outline"}
            onClick={() => setTool("brush")}
            className="h-11 rounded-full px-4 font-bold"
          >
            <Paintbrush className="me-1.5 h-4 w-4" />
            {t("kid.brush")}
          </Button>
          <Button
            type="button"
            variant={tool === "eraser" ? "default" : "outline"}
            onClick={() => setTool("eraser")}
            className="h-11 rounded-full px-4 font-bold"
          >
            <Eraser className="me-1.5 h-4 w-4" />
            {t("kid.eraser")}
          </Button>
          <Button type="button" variant="outline" onClick={undo} className="h-11 rounded-full px-4 font-bold">
            <Undo2 className="me-1.5 h-4 w-4" />
            {t("kid.undo")}
          </Button>
          <Button type="button" variant="outline" onClick={clear} className="h-11 rounded-full px-4 font-bold">
            <Trash2 className="me-1.5 h-4 w-4" />
            {t("kid.clear")}
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <span className="shrink-0 text-xs font-bold text-ink/55">{t("kid.size")}</span>
          <Slider value={[size]} min={2} max={40} step={1} onValueChange={([v]) => setSize(v)} className="flex-1" />
          <span className="w-8 text-end text-xs font-black text-grape">{size}</span>
        </div>

        <div>
          <p className="mb-2 text-xs font-bold text-ink/55">{t("kid.colors")}</p>
          <div className="flex flex-wrap gap-1.5">
            {DRAWING_PALETTE.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setColorKey(item.key);
                  setColor(item.shades[1]);
                  setTool("brush");
                }}
                aria-label={item[lang]}
                style={{ backgroundColor: item.shades[1] }}
                className={cn(
                  "h-9 w-9 rounded-full border-2 transition",
                  colorKey === item.key ? "scale-110 border-ink" : "border-white shadow",
                )}
              />
            ))}
          </div>
          {activeColor && (
            <div className="mt-2 flex flex-wrap items-center gap-2 rounded-2xl bg-muted/60 px-3 py-2">
              <span className="text-[11px] font-bold text-ink/55">
                {activeColor[lang]} · {t("kid.shades")}
              </span>
              <div className="flex gap-1.5">
                {activeColor.shades.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => {
                      setColor(hex);
                      setTool("brush");
                    }}
                    aria-label={hex}
                    style={{ backgroundColor: hex }}
                    className={cn(
                      "h-7 w-7 rounded-full border-2 transition",
                      color === hex && tool === "brush" ? "border-ink" : "border-white shadow",
                    )}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <Button type="button" onClick={save} disabled={!ready || saving} className="h-12 w-full rounded-full text-base font-black">
          {saving ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <Save className="me-2 h-4 w-4" />}
          {t("kid.saveDrawing")}
        </Button>
      </div>
    </div>
  );
}