import { useEffect } from "react";
import confetti from "canvas-confetti";
import { Image } from "@/components/ui/image";
import { ASSETS } from "@/lib/assets";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

export function Celebration({ open, onClose, message }) {
  const { t } = useI18n();

  useEffect(() => {
    if (!open) return;
    confetti({ particleCount: 90, spread: 70, origin: { y: 0.65 }, colors: ["#8A4FFF", "#FF6B8B", "#FFB800", "#00C896", "#38BDF8"] });
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-grape/25 p-4 backdrop-blur-sm">
      <div className="lq-card lq-pop w-full max-w-sm bg-white p-6 text-center">
        <Image src={ASSETS.celebrate} alt="لونُطق يحتفل" fittingType="fit" className="mx-auto h-40 w-40" />
        <h2 className="mt-2 text-xl font-black text-ink">{message || t("kid.saved")}</h2>
        <Button className="mt-4 h-12 w-full rounded-full text-base font-black" onClick={onClose}>
          {t("kid.next")}
        </Button>
      </div>
    </div>
  );
}