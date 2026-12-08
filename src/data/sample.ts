// Sample operations data (rule 17): 90 days × 3 cities × 3 vehicle types, generated in the browser from a fixed seed, so
// every visit shows the same numbers. Shaped like Indian last-mile delivery — evening peaks that strain on-time delivery,
// busier weekends, two-wheeler EVs fastest and vans slowest, returns (RTO) mostly from cash-on-delivery orders, and failed
// first attempts mostly "customer not available". Clearly labelled as sample data wherever it's shown.

export const CITIES = ["Bengaluru", "Mumbai", "Delhi NCR"] as const;
export const VEHICLES = ["2W EV", "3W EV", "Van"] as const;
export type City = (typeof CITIES)[number];
export type Vehicle = (typeof VEHICLES)[number];
export const FAIL_REASONS = ["Customer not available", "Address issue", "Cash not ready (COD)", "Customer refused", "Other"] as const;
export type FailReason = (typeof FAIL_REASONS)[number];

export type DayRecord = {
  date: string; city: City; vehicle: Vehicle;
  orders: number; delivered: number; onTime: number; inFull: number; firstAttempt: number; rto: number;
  minutesTotal: number;                     // sum of (delivered − picked up), minutes
  activeHours: number; availableHours: number; km: number; evKm: number; cost: number;
  failed: Record<FailReason, number>;
};

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CITY = { Bengaluru: { base: 8000, onTime: 0.968 }, Mumbai: { base: 6200, onTime: 0.955 }, "Delhi NCR": { base: 4400, onTime: 0.949 } } as const;
const VEH = {
  "2W EV": { share: 0.6, minutes: 34, util: 0.78, kmPer: 4.6, cost: 38, ev: true, fleetPer: 26 },
  "3W EV": { share: 0.25, minutes: 49, util: 0.72, kmPer: 7.5, cost: 52, ev: true, fleetPer: 34 },
  Van: { share: 0.15, minutes: 128, util: 0.61, kmPer: 22, cost: 96, ev: false, fleetPer: 60 },
} as const;

export const TODAY = new Date(Date.UTC(2026, 11, 7));   // the data's last day, as a calendar date (UTC midnight) — the same numbers every visit

export const DATA: DayRecord[] = (() => {
  const r = rng(2026), out: DayRecord[] = [];
  for (let d = 89; d >= 0; d--) {
    const day = new Date(TODAY.getTime() - d * 864e5);
    const date = day.toISOString().slice(0, 10);
    const weekend = [0, 6].includes(day.getUTCDay()) ? 1.12 : 1;
    const growth = 0.9 + (0.1 * (89 - d)) / 89;                 // ~10% growth over the quarter
    for (const city of CITIES) for (const vehicle of VEHICLES) {
      const c = CITY[city], v = VEH[vehicle];
      const orders = Math.round(c.base * v.share * weekend * growth * (0.94 + r() * 0.12));
      const delivered = Math.round(orders * (0.955 + r() * 0.02));
      const onTimeRate = Math.min(0.995, c.onTime + (vehicle === "Van" ? -0.025 : vehicle === "3W EV" ? -0.006 : 0.004) - (weekend > 1 ? 0.008 : 0) + (r() - 0.5) * 0.012);
      const failedTotal = orders - delivered;
      const shares = [0.38, 0.22, 0.16, 0.14, 0.10].map((s) => s * (0.85 + r() * 0.3));
      const sum = shares.reduce((a, b) => a + b, 0);
      const failed = Object.fromEntries(FAIL_REASONS.map((k, i) => [k, Math.round((failedTotal * shares[i]) / sum)])) as Record<FailReason, number>;
      const fleet = Math.max(4, Math.round(orders / v.fleetPer));
      const availableHours = fleet * 10;
      const km = Math.round(delivered * v.kmPer * (0.95 + r() * 0.1));
      out.push({
        date, city, vehicle, orders, delivered,
        onTime: Math.round(delivered * onTimeRate),
        inFull: Math.round(delivered * (0.989 + r() * 0.006)),
        firstAttempt: Math.round(orders * (0.905 + (vehicle === "Van" ? -0.01 : 0) + r() * 0.02)),
        rto: Math.round(orders * (0.042 + (city === "Delhi NCR" ? 0.012 : 0) + r() * 0.012)),
        minutesTotal: Math.round(delivered * v.minutes * (weekend > 1 ? 1.06 : 1) * (0.95 + r() * 0.1)),
        activeHours: Math.round(availableHours * Math.min(0.95, v.util * (weekend > 1 ? 1.05 : 1) * (0.95 + r() * 0.1))),
        availableHours, km, evKm: v.ev ? km : 0,
        cost: Math.round(delivered * v.cost * (0.96 + r() * 0.08)),
        failed,
      });
    }
  }
  return out;
})();

// on-time rate by hour of day (8 am–10 pm): the evening peak strains it — a shape, scaled to the period's average
export const HOURLY = Array.from({ length: 15 }, (_, i) => {
  const hour = 8 + i;
  const load = hour >= 18 && hour <= 21 ? 1.7 : hour >= 11 && hour <= 14 ? 1.25 : 1;
  return { hour, load, onTimeShift: hour >= 18 && hour <= 21 ? -0.035 : hour <= 9 ? 0.012 : 0.005 };
});

// fleet utilisation by weekday × hour: busy evenings and weekends
export const HEATMAP = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, di) => ({
  day,
  hours: HOURLY.map(({ hour }) => {
    const evening = hour >= 18 && hour <= 21 ? 0.22 : hour >= 11 && hour <= 14 ? 0.1 : 0;
    const weekend = di >= 5 ? 0.06 : 0;
    return { hour, util: Math.min(0.97, 0.52 + evening + weekend + ((di * 7 + hour) % 5) * 0.012) };
  }),
}));
