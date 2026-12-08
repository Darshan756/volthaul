import type { ReactNode } from "react";
import { CITIES, VEHICLES } from "../../data/sample";
import type { Filter } from "../../data/kpis";
import { FilterChip } from "./FilterChip";

// The KPI filters (rules 8, 11, 13): period, city, vehicle. Each group is labelled for screen readers; on phones a group
// scrolls sideways inside its own row (never the page).
export function FilterBar({ value, onChange, vertical = false }: { value: Filter; onChange: (f: Filter) => void; vertical?: boolean }) {
  const group = (label: string, children: ReactNode) => (
    <div role="group" aria-label={label} className={vertical ? "flex flex-col gap-2" : "flex flex-col gap-2 md:flex-row md:items-center"}>
      <span className="text-label font-semibold text-text-muted md:w-auto">{label}</span>
      <div className={`flex gap-2 overflow-x-auto pb-1 ${vertical ? "flex-wrap" : ""}`}>{children}</div>
    </div>
  );
  return (
    <div className={`flex gap-4 ${vertical ? "flex-col" : "flex-col xl:flex-row xl:flex-wrap xl:gap-8"}`}>
      {group("Period", ([7, 30, 90] as const).map((d) => <FilterChip key={d} label={`Last ${d} days`} selected={value.days === d} onClick={() => onChange({ ...value, days: d })} />))}
      {group("City", (["All", ...CITIES] as const).map((c) => <FilterChip key={c} label={c === "All" ? "All cities" : c} selected={value.city === c} onClick={() => onChange({ ...value, city: c })} />))}
      {group("Vehicle", (["All", ...VEHICLES] as const).map((v) => <FilterChip key={v} label={v === "All" ? "All vehicles" : v} selected={value.vehicle === v} onClick={() => onChange({ ...value, vehicle: v })} />))}
    </div>
  );
}
