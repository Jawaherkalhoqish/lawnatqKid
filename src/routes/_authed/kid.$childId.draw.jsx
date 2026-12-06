import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { ASSETS } from "@/lib/assets";
import { Image } from "@/components/ui/image";

export const Route = createFileRoute("/_authed/kid/$childId/draw")({
  component: DrawWorld,
});

function DrawWorld() {
  const { childId } = useParams({ from: "/_authed/kid/$childId/draw" });
  const { t } = useI18n();

  const options = [
    { to: "/kid/$childId/free", label: t("kid.drawFree"), desc: t("kid.drawFreeDesc"), img: ASSETS.freeDrawing, tone: "from-[#F3E9FF] to-[#FFF0F4]" },
    { to: "/kid/$childId/complete", label: t("kid.drawComplete"), desc: t("kid.drawCompleteDesc"), img: ASSETS.completeDrawing, tone: "from-[#EAF6FF] to-[#EAFBF6]" },
  ];

  return (
    <div className="space-y-5">
      <div className="text-center">
        <h1 className="text-2xl font-black text-ink">{t("act.draw")}</h1>
        <p className="mt-1 text-sm font-bold text-ink/55">{t("act.drawDesc")}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {options.map((option) => (
          <Link
            key={option.to}
            to={option.to}
            params={{ childId }}
            className={`lq-card lq-card-hover bg-gradient-to-br ${option.tone} p-5 text-center`}
          >
            <Image src={option.img} alt={option.label} fittingType="fit" className="mx-auto h-40" />
            <p className="mt-2 text-lg font-black text-ink">{option.label}</p>
            <p className="mt-1 text-xs font-bold leading-relaxed text-ink/55">{option.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}