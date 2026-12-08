import { CANCEL_REASONS, DATA, HOURLY, TODAY, VEHICLES, type CancelReason, type City, type DayRecord, type Vehicle } from "./sample";
import type { Status } from "../components/ui/StatusBadge";

// The KPIs, worked out from the sample data for a filter (rules 7, 17). Each KPI carries its formula, target and status,
// and the change against the previous period of the same length. The four the brief asks for come first.
export type Filter = { days: 7 | 30 | 90; city: City | "All"; vehicle: Vehicle | "All" };
export const DEFAULT_FILTER: Filter = { days: 30, city: "All", vehicle: "All" };
export const COMMISSION = 0.2;                       // the platform's share of each fare; the rest is the driver-partner's

function pick(f: Filter, offsetDays = 0) {
  const end = TODAY.getTime() - offsetDays * 864e5, start = end - (f.days - 1) * 864e5;
  return DATA.filter((r) => {
    const t = new Date(`${r.date}T00:00:00Z`).getTime();          // calendar dates, one time basis
    return t >= start && t <= end && (f.city === "All" || r.city === f.city) && (f.vehicle === "All" || r.vehicle === f.vehicle);
  });
}
type NumKey = { [K in keyof DayRecord]: DayRecord[K] extends number ? K : never }[keyof DayRecord];
const sum = (rows: DayRecord[], k: NumKey) => rows.reduce((a, r) => a + r[k], 0);

export function measures(rows: DayRecord[]) {
  const completed = sum(rows, "completed"), bookings = sum(rows, "bookings"), online = sum(rows, "onlineHours");
  return {
    completed, bookings,
    onTime: completed ? sum(rows, "onTime") / completed : 0,
    avgMinutes: completed ? sum(rows, "minutesTotal") / completed : 0,
    utilisation: online ? sum(rows, "tripHours") / online : 0,
    assignSeconds: completed ? sum(rows, "assignSecondsTotal") / completed : 0,
    cancelRate: bookings ? (bookings - completed) / bookings : 0,
    earningsPerHour: online ? (sum(rows, "fares") * (1 - COMMISSION)) / online : 0,
    evShare: sum(rows, "km") ? sum(rows, "evKm") / sum(rows, "km") : 0,
    co2SavedKg: sum(rows, "evKm") * 0.072,         // vs a petrol vehicle at ~72 g CO₂ per km (two-wheeler basis, conservative)
    perDay: completed / Math.max(1, new Set(rows.map((r) => r.date)).size),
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
  const truck = f.vehicle === "Mini truck";
  return [
    { key: "delivered", label: "Deliveries completed", value: inr(now.completed), change: ch(now.completed, before.completed), changeUnit: "%", upIsGood: true,
      target: `≥ ${inr(before.completed * 1.05)} (+5%)`, status: status(now.completed / (before.completed || 1), 1.05, 1.0), asked: true,
      formula: "Trips where the goods were dropped and the drop OTP was entered, in the period. Cancelled bookings don't count." },
    { key: "onTime", label: "On-time delivery rate", value: pct(now.onTime), unit: "%", change: pts(now.onTime, before.onTime), changeUnit: " pts", upIsGood: true,
      target: "≥ 95%", status: status(now.onTime, 0.95, 0.9), asked: true,
      formula: "Completed trips dropped by the time shown to the customer at booking ÷ all completed trips." },
    { key: "avgTime", label: "Average delivery time", value: duration(now.avgMinutes), change: ch(now.avgMinutes, before.avgMinutes), changeUnit: "%", upIsGood: false,
      target: truck ? "≤ 90 min" : "≤ 60 min", status: status(now.avgMinutes, truck ? 90 : 60, truck ? 110 : 75, false), asked: true,
      formula: "Average of (dropped time − booked time) over completed trips: waiting for the driver + loading + the drive + unloading." },
    { key: "utilisation", label: "Fleet utilisation", value: pct(now.utilisation), unit: "%", change: pts(now.utilisation, before.utilisation), changeUnit: " pts", upIsGood: true,
      target: "60–75%", status: now.utilisation >= 0.6 && now.utilisation <= 0.75 ? "onTrack" : now.utilisation >= 0.5 ? "atRisk" : "offTrack", asked: true,
      formula: "Hours driver-partners were on a trip ÷ hours they were online. Too low and drivers earn too little and leave; too high and customers wait." },
    { key: "assign", label: "Time to assign a driver", value: `${Math.round(now.assignSeconds)} s`, change: ch(now.assignSeconds, before.assignSeconds), changeUnit: "%", upIsGood: false,
      target: "≤ 60 s", status: status(now.assignSeconds, 60, 90, false), asked: false,
      formula: "Average seconds from booking to a driver-partner accepting the trip. The first thing a customer feels." },
    { key: "cancel", label: "Cancellation rate", value: pct(now.cancelRate), unit: "%", change: pts(now.cancelRate, before.cancelRate), changeUnit: " pts", upIsGood: false,
      target: "≤ 8%", status: status(now.cancelRate, 0.08, 0.11, false), asked: false,
      formula: "Bookings cancelled (by the customer or the driver) ÷ all bookings. Mostly caused by slow driver arrival." },
    { key: "earnings", label: "Driver earnings per hour", value: `₹${inr(now.earningsPerHour)}`, change: ch(now.earningsPerHour, before.earningsPerHour), changeUnit: "%", upIsGood: true,
      target: "≥ ₹150 an hour", status: status(now.earningsPerHour, 150, 120), asked: false,
      formula: `Fares after the platform's ${COMMISSION * 100}% commission ÷ hours online. Keeps driver-partners on the platform.` },
    { key: "ev", label: "Distance on electric", value: pct(now.evShare), unit: "%", change: pts(now.evShare, before.evShare), changeUnit: " pts", upIsGood: true,
      target: "≥ 85%", status: status(now.evShare, 0.85, 0.75), asked: false,
      formula: `Kilometres driven by electric vehicles ÷ all trip kilometres. ≈ ${inr(now.co2SavedKg / 1000)} tonnes of CO₂ avoided vs petrol.` },
  ];
}

// the hero's headline figures: the same story as the dashboard's default view
export function headline() {
  const m = measures(pick(DEFAULT_FILTER));
  return [
    { value: inr(Math.round(m.perDay / 100) * 100), label: "trips a day" },
    { value: `${pct(m.onTime)}%`, label: "on time" },
    { value: `${Math.round(m.assignSeconds)} s`, label: "to assign a driver" },
    { value: `${Math.round(m.evShare * 100)}%`, label: "km on electric" },
  ];
}

// charts
export function daily(f: Filter) {
  const rows = pick(f), by = new Map<string, { date: string; completed: number; onTime: number }>();
  rows.forEach((r) => { const d = by.get(r.date) ?? { date: r.date, completed: 0, onTime: 0 }; d.completed += r.completed; d.onTime += r.onTime; by.set(r.date, d); });
  return [...by.values()].sort((a, b) => a.date.localeCompare(b.date))
    .map((d) => ({ date: d.date, label: new Date(`${d.date}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }),
      completed: d.completed, onTimePct: +(100 * d.onTime / (d.completed || 1)).toFixed(1) }));
}
export function byHour(f: Filter) {
  const base = measures(pick(f)).onTime;
  return HOURLY.map((h) => ({ hour: `${h.hour > 12 ? h.hour - 12 : h.hour} ${h.hour >= 12 ? "pm" : "am"}`, onTimePct: +Math.min(99.5, (base + h.onTimeShift) * 100).toFixed(1), load: h.load }));
}
export function cancelReasons(f: Filter) {
  const rows = pick(f), totals = Object.fromEntries(CANCEL_REASONS.map((k) => [k, 0])) as Record<CancelReason, number>;
  rows.forEach((r) => CANCEL_REASONS.forEach((k) => (totals[k] += r.cancelled[k])));
  const all = Object.values(totals).reduce((a, b) => a + b, 0) || 1;
  return CANCEL_REASONS.map((k) => ({ reason: k, count: totals[k], pct: +(100 * totals[k] / all).toFixed(1) }));
}
export function byVehicle(f: Filter) {
  return VEHICLES.map((vehicle) => {
    const m = measures(pick({ ...f, vehicle }));
    return { vehicle, completed: m.completed, onTimePct: +(m.onTime * 100).toFixed(1), utilisationPct: +(m.utilisation * 100).toFixed(1), avgMinutes: Math.round(m.avgMinutes) };
  });
}
