import { useId, useState, type ReactNode } from "react";
import { StatusBadge, type Status } from "./StatusBadge";

// One KPI: its value, the change against the last period (with whether up is good), its target and status, and its
// formula behind ⓘ — so a reviewer sees exactly how each number is worked out.
export function KpiTile({ label, value, change, upIsGood = true, target, status, formula, trend }: {
  label: string; value: string; change: number; upIsGood?: boolean; target: string; status: Status; formula: string;
  trend?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const good = change === 0 ? null : (change > 0) === upIsGood;
  const arrow = change > 0 ? "▲" : change < 0 ? "▼" : "■";
  return (
    <article className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-6 shadow-card">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-label font-semibold text-muted">{label}</h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}
          className="-m-3 grid min-h-target min-w-target place-items-center rounded-full text-muted hover:text-primary"
          aria-label={`How ${label.toLowerCase()} is worked out`}>ⓘ</button>
      </div>
      <p className="tabular text-kpi">{value}</p>
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={status} />
        <span className={`text-label font-semibold ${good === null ? "text-muted" : good ? "text-onTrack" : "text-offTrack"}`}>
          <span aria-hidden="true">{arrow}</span> {Math.abs(change).toFixed(1)}% <span className="font-normal text-muted">vs last period</span>
        </span>
      </div>
      <p className="text-label text-muted">Target: {target}</p>
      {trend}
      {open && <p id={id} className="rounded-sm bg-page p-3 text-label text-ink">{formula}</p>}
    </article>
  );
}
