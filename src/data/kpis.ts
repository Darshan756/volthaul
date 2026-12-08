import { DATA, FAIL_REASONS, HOURLY, TODAY, type City, type DayRecord, type FailReason, type Vehicle } from "./sample";
import type { Status } from "../components/ui/StatusBadge";

// The KPIs, worked out from the sample data for a filter (rules 7, 17). Each KPI carries its formula, target and status,
// and the change against the previous period of the same length.
export type Filter = { days: 7 | 30 | 90; city: City | "All"; vehicle: Vehicle | "All" };
export const DEFAULT_FILTER: Filter = { days: 30, city: "All", vehicle: "All" };

function pick(f: Filter, offsetDays = 0) {
  const end = TODAY.getTime() - offsetDays * 864e5, start = end - (f.days - 1) * 864e5;
  return DATA.filter((r) => {
    const t = new Date(`${r.date}T00:00:00Z`).getTime();          // calendar dates, one time basis
    return t >= start && t <= end && (f.city === "All" || r.city === f.city) && (f.vehicle === "All" || r.vehicle === f.vehicle);
  });
}
const sum = (rows: DayRecord[], k: keyof Omit<DayRecord, "date" | "city" | "vehicle" | "failed">) => rows.reduce((a, r) => a + r[k], 0);

function measures(rows: DayRecord[]) {
  const delivered = sum(rows, "delivered"), orders = sum(rows, "orders");
  return {
    delivered,
    onTime: delivered ? sum(rows, "onTime") / delivered : 0,
    otif: delivered ? Math.min(sum(rows, "onTime"), sum(rows, "inFull")) / delivered : 0,
    avgMinutes: delivered ? sum(rows, "minutesTotal") / delivered : 0,
    utilisation: sum(rows, "availableHours") ? sum(rows, "activeHours") / sum(rows, "availableHours") : 0,
    firstAttempt: orders ? sum(rows, "firstAttempt") / orders : 0,
    rto: orders ? sum(rows, "rto") / orders : 0,
    costPerDelivery: delivered ? sum(rows, "cost") / delivered : 0,
    evShare: sum(rows, "km") ? sum(rows, "evKm") / sum(rows, "km") : 0,
    co2SavedKg: sum(rows, "evKm") * 0.072,         // vs a petrol two-wheeler at ~72 g CO₂ per km
  };
}

export type Kpi = { key: string; label: string; value: string; unit?: string; change: number; changeUnit: string; upIsGood: boolean;
  target: string; status: Status; formula: string; asked: boolean };

const pct = (x: number) => (x * 100).toFixed(1);
const status = (v: number, good: number, risk: number, higherIsBetter = true): Status =>
  higherIsBetter ? (v >= good ? "onTrack" : v >= risk ? "atRisk" : "offTrack") : (v <= good ? "onTrack" : v <= risk ? "atRisk" : "offTrack");
export const inr = (n: number) => new Intl.NumberFormat("en-IN").format(Math.round(n));       // 1,24,500 (rule 7)
export function duration(min: number) { return min < 120 ? `${Math.round(min)} min` : `${Math.floor(min / 60)} h ${Math.round(min % 60)} min`; }

export function kpis(f: Filter): Kpi[] {
  const now = measures(pick(f)), before = measures(pick(f, f.days));
  const ch = (a: number, b: number) => (b ? ((a - b) / b) * 100 : 0);
  const pts = (a: number, b: number) => (a - b) * 100;     // change in percentage points
  return [
    { key: "delivered", label: "Deliveries completed", value: inr(now.delivered), change: ch(now.delivered, before.delivered), changeUnit: "%", upIsGood: true,
      target: `≥ ${inr(before.delivered * 1.05)} (+5%)`, status: status(now.delivered / (before.delivered || 1), 1.05, 1.0), asked: true,
      formula: "Parcels handed to the customer (proof of delivery captured) in the period. Excludes returns and cancelled orders." },
    { key: "onTime", label: "On-time delivery rate", value: pct(now.onTime), unit: "%", change: pts(now.onTime, before.onTime), changeUnit: " pts", upIsGood: true,
      target: "≥ 95%", status: status(now.onTime, 0.95, 0.9), asked: true,
      formula: "Deliveries completed by the time promised to the customer ÷ all deliveries completed, in the period." },
    { key: "avgTime", label: "Average delivery time", value: duration(now.avgMinutes), change: ch(now.avgMinutes, before.avgMinutes), changeUnit: "%", upIsGood: false,
      target: f.vehicle === "Van" ? "≤ 2 h 30 min" : "≤ 60 min", status: status(now.avgMinutes, f.vehicle === "Van" ? 150 : 60, f.vehicle === "Van" ? 180 : 75, false), asked: true,
      formula: "Average of (delivered time − picked-up time) over completed deliveries. Hyperlocal trips are minutes; van routes are hours." },
    { key: "utilisation", label: "Fleet utilisation", value: pct(now.utilisation), unit: "%", change: pts(now.utilisation, before.utilisation), changeUnit: " pts", upIsGood: true,
      target: "70–85%", status: now.utilisation >= 0.7 && now.utilisation <= 0.85 ? "onTrack" : now.utilisation >= 0.6 ? "atRisk" : "offTrack", asked: true,
      formula: "Hours vehicles were on a trip ÷ hours they were available (shift hours). Above ~85% leaves no slack for peaks; below ~70% means idle cost." },
    { key: "otif", label: "OTIF (on time, in full)", value: pct(now.otif), unit: "%", change: pts(now.otif, before.otif), changeUnit: " pts", upIsGood: true,
      target: "≥ 94%", status: status(now.otif, 0.94, 0.9), asked: false,
      formula: "Deliveries both on time AND with every item, undamaged ÷ all deliveries completed." },
    { key: "firstAttempt", label: "First-attempt delivery", value: pct(now.firstAttempt), unit: "%", change: pts(now.firstAttempt, before.firstAttempt), changeUnit: " pts", upIsGood: true,
      target: "≥ 92%", status: status(now.firstAttempt, 0.92, 0.88), asked: false,
      formula: "Orders delivered on the first try ÷ all orders. Each re-attempt costs another trip." },
    { key: "rto", label: "Return to origin (RTO)", value: pct(now.rto), unit: "%", change: pts(now.rto, before.rto), changeUnit: " pts", upIsGood: false,
      target: "≤ 5%", status: status(now.rto, 0.05, 0.07, false), asked: false,
      formula: "Orders that couldn't be delivered and went back to the seller ÷ all orders. High with cash-on-delivery; each costs two trips and lost sales." },
    { key: "cost", label: "Cost per delivery", value: `₹${Math.round(now.costPerDelivery)}`, change: ch(now.costPerDelivery, before.costPerDelivery), changeUnit: "%", upIsGood: false,
      target: "≤ ₹55", status: status(now.costPerDelivery, 55, 65, false), asked: false,
      formula: "Rider/driver pay + energy or fuel + vehicle and hub costs ÷ deliveries completed." },
    { key: "ev", label: "Distance on electric", value: pct(now.evShare), unit: "%", change: pts(now.evShare, before.evShare), changeUnit: " pts", upIsGood: true,
      target: "≥ 80%", status: status(now.evShare, 0.8, 0.7), asked: false,
      formula: `Kilometres driven by electric vehicles ÷ all kilometres. ≈ ${inr(now.co2SavedKg / 1000)} tonnes of CO₂ saved vs petrol two-wheelers.` },
  ];
}

// charts
export function daily(f: Filter) {
  const rows = pick(f), by = new Map<string, { date: string; delivered: number; onTime: number }>();
  rows.forEach((r) => { const d = by.get(r.date) ?? { date: r.date, delivered: 0, onTime: 0 }; d.delivered += r.delivered; d.onTime += r.onTime; by.set(r.date, d); });
  return [...by.values()].sort((a, b) => a.date.localeCompare(b.date))
    .map((d) => ({ date: d.date, label: new Date(`${d.date}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }),
      delivered: d.delivered, onTimePct: +(100 * d.onTime / (d.delivered || 1)).toFixed(1) }));
}
export function byHour(f: Filter) {
  const base = measures(pick(f)).onTime;
  return HOURLY.map((h) => ({ hour: `${h.hour > 12 ? h.hour - 12 : h.hour} ${h.hour >= 12 ? "pm" : "am"}`, onTimePct: +Math.min(99.5, (base + h.onTimeShift) * 100).toFixed(1), load: h.load }));
}
export function failReasons(f: Filter) {
  const rows = pick(f), totals = Object.fromEntries(FAIL_REASONS.map((k) => [k, 0])) as Record<FailReason, number>;
  rows.forEach((r) => FAIL_REASONS.forEach((k) => (totals[k] += r.failed[k])));
  const all = Object.values(totals).reduce((a, b) => a + b, 0) || 1;
  return FAIL_REASONS.map((k) => ({ reason: k, count: totals[k], pct: +(100 * totals[k] / all).toFixed(1) }));
}
export function byVehicle(f: Filter) {
  return (["2W EV", "3W EV", "Van"] as Vehicle[]).map((vehicle) => {
    const m = measures(pick({ ...f, vehicle }));
    return { vehicle, delivered: m.delivered, onTimePct: +(m.onTime * 100).toFixed(1), utilisationPct: +(m.utilisation * 100).toFixed(1), cost: Math.round(m.costPerDelivery) };
  });
}
