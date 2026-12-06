import { cn } from "@/lib/utils";

export function StatCard({ icon: Icon, label, value, tone = "bg-grape/10 text-grape" }) {
  return (
    <div className="lq-card flex items-center gap-3 p-4">
      <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-2xl", tone)}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-bold text-ink/50">{label}</p>
        <p className="font-display text-2xl font-black leading-tight text-ink">{value}</p>
      </div>
    </div>
  );
}

export function EmptyState({ text }) {
  return (
    <div className="lq-card grid place-items-center p-10 text-center">
      <p className="text-sm font-bold text-ink/45">{text}</p>
    </div>
  );
}

export function Panel({ title, action, children, className }) {
  return (
    <section className={cn("lq-card p-5", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-base font-black text-ink">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}