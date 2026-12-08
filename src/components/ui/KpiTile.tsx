import { useId, useState, type ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, Info, Minus } from "lucide-react";
import { StatusBadge, type Status } from "./StatusBadge";

// One KPI (rules 7, 8, 17): the figure in Plex Mono with its unit, the change against the last period (and whether up is
// good — for delivery time, down is good), the target and status, and the formula behind the ⓘ button.
export function KpiTile({ label, value, unit, change, changeUnit = "%", upIsGood = true, target, status, formula, trend }: {
  label: string; value: string; unit?: string; change: number; changeUnit?: string; upIsGood?: boolean; target: string;
  status: Status; formula: string; trend?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const good = change === 0 ? null : (change > 0) === upIsGood;
  const Arrow = change > 0 ? ArrowUpRight : change < 0 ? ArrowDownRight : Minus;
  return (
    <article className="flex flex-col gap-3 rounded-md border border-line bg-surface p-6 shadow-card">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-label font-semibold text-text-muted">{label}</h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}
          className="-m-3 grid grid-cols-1 min-h-target min-w-target place-items-center rounded-full text-text-muted hover:text-primary"
          aria-label={`How ${label.toLowerCase()} is worked out`}><Info aria-hidden="true" size={20} strokeWidth={2} /></button>
      </div>
      <p className="font-mono text-kpi tabular">{value}{unit && <span className="ml-1 font-sans text-h3 text-text-muted">{unit}</span>}</p>
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={status} />
        <span className={`inline-flex items-center gap-1 text-label font-semibold ${good === null ? "text-text-muted" : good ? "text-onTrack" : "text-offTrack"}`}>
          <Arrow aria-hidden="true" size={16} strokeWidth={2.5} />
          <span>{Math.abs(change).toFixed(1)}{changeUnit}</span>
          <span className="font-normal text-text-muted">vs last period</span>
        </span>
      </div>
      <p className="text-label text-text-muted">Target {target}</p>
      {trend}
      {open && <p id={id} className="rounded-sm bg-page p-3 text-label text-text">{formula}</p>}
    </article>
  );
}
