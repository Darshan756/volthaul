import { useState } from "react";
import { KpiTile } from "./ui/KpiTile";
import { FilterBar } from "./ui/FilterBar";
import { DEFAULT_FILTER, kpis, type Filter, type Kpi } from "../data/kpis";

// One KPI as a tile (the shared KpiTile, fed from the KPI maths).
export function Tile({ k }: { k: Kpi }) {
  return <KpiTile label={k.label} value={k.value} unit={k.unit} change={k.change} changeUnit={k.changeUnit} upIsGood={k.upIsGood} target={k.target} status={k.status} formula={k.formula} />;
}

// The filter state shared by a KPI section, with a live note of what's shown (announced to screen readers).
export function useKpiFilter() {
  const [f, setF] = useState<Filter>(DEFAULT_FILTER);
  const all = kpis(f);
  const shown = `Showing the last ${f.days} days · ${f.city === "All" ? "all cities" : f.city} · ${f.vehicle === "All" ? "all vehicles" : f.vehicle} · sample data`;
  return { f, setF, asked: all.filter((k) => k.asked), more: all.filter((k) => !k.asked), all, shown };
}

export function ShownNote({ text }: { text: string }) {
  return <p aria-live="polite" className="text-label text-text-muted">{text}</p>;
}
export { FilterBar };
