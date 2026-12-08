// Sample operations data (rule 17) for an on-demand, intra-city goods transport service: customers book a vehicle, the
// nearest suitable driver-partner is matched, picks up and drops. 90 days × 3 cities × 3 vehicle types, generated in the
// browser from a fixed seed, so every visit shows the same numbers. Shaped like Indian city transport — evening and weekend
// peaks that strain on-time and driver assignment, two-wheelers fastest, small trucks slowest, cancellations mostly before
// a driver arrives. Clearly labelled as sample data wherever it's shown.

export const CITIES = ["Bengaluru", "Mumbai", "Delhi NCR"] as const;
export const VEHICLES = ["2W EV", "3W EV", "Mini truck"] as const;
export type City = (typeof CITIES)[number];
export type Vehicle = (typeof VEHICLES)[number];
export const CANCEL_REASONS = ["Driver took too long to arrive", "Customer changed plans", "Booked the wrong vehicle", "Goods not ready", "Other"] as const;
export type CancelReason = (typeof CANCEL_REASONS)[number];

export type DayRecord = {
  date: string; city: City; vehicle: Vehicle;
  bookings: number; completed: number; onTime: number;
  minutesTotal: number;          // sum of (dropped − booked), minutes, over completed trips
  assignSecondsTotal: number;    // sum of (driver accepted − booked), seconds, over completed trips
  onlineHours: number; tripHours: number;   // driver-partner hours online, and the part of it on a trip
  km: number; evKm: number; fares: number;  // trip kilometres, of which electric; fares charged (₹)
  cancelled: Record<CancelReason, number>;
};

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CITY = { Bengaluru: { base: 9000, onTime: 0.968 }, Mumbai: { base: 7000, onTime: 0.957 }, "Delhi NCR": { base: 5200, onTime: 0.95 } } as const;
export const VEH = {
  "2W EV": { share: 0.62, minutes: 38, assign: 34, util: 0.66, km: 6.5, fare: 128, ev: 1, tripsPerHour: 1.9 },
  "3W EV": { share: 0.23, minutes: 54, assign: 58, util: 0.62, km: 9, fare: 372, ev: 1, tripsPerHour: 1.2 },
  "Mini truck": { share: 0.15, minutes: 79, assign: 96, util: 0.57, km: 13, fare: 640, ev: 0.45, tripsPerHour: 0.85 },
} as const;

export const TODAY = new Date(Date.UTC(2026, 11, 7));   // the data's last day, as a calendar date (UTC midnight)

export const DATA: DayRecord[] = (() => {
  const r = rng(2026), out: DayRecord[] = [];
  for (let d = 89; d >= 0; d--) {
    const day = new Date(TODAY.getTime() - d * 864e5);
    const date = day.toISOString().slice(0, 10);
    const weekend = [0, 6].includes(day.getUTCDay()) ? 1.14 : 1;
    const growth = 0.9 + (0.1 * (89 - d)) / 89;                 // ~10% growth over the quarter
    for (const city of CITIES) for (const vehicle of VEHICLES) {
      const c = CITY[city], v = VEH[vehicle];
      const bookings = Math.round(c.base * v.share * weekend * growth * (0.94 + r() * 0.12));
      const completed = Math.round(bookings * (0.905 + (weekend > 1 ? -0.012 : 0) + r() * 0.025));
      const onTimeRate = Math.min(0.995, c.onTime + (vehicle === "Mini truck" ? -0.022 : vehicle === "3W EV" ? -0.008 : 0.006) - (weekend > 1 ? 0.01 : 0) + (r() - 0.5) * 0.012);
      const shares = [0.34, 0.27, 0.16, 0.13, 0.10].map((s) => s * (0.85 + r() * 0.3));
      const sum = shares.reduce((a, b) => a + b, 0);
      const cancelled = Object.fromEntries(CANCEL_REASONS.map((k, i) => [k, Math.round(((bookings - completed) * shares[i]) / sum)])) as Record<CancelReason, number>;
      const tripHours = (completed / v.tripsPerHour) * (0.97 + r() * 0.06);
      const onlineHours = tripHours / Math.min(0.9, v.util * (weekend > 1 ? 1.05 : 1) * (0.96 + r() * 0.08));
      const km = Math.round(completed * v.km * (0.95 + r() * 0.1));
      out.push({
        date, city, vehicle, bookings, completed,
        onTime: Math.round(completed * onTimeRate),
        minutesTotal: Math.round(completed * v.minutes * (weekend > 1 ? 1.06 : 1) * (0.95 + r() * 0.1)),
        assignSecondsTotal: Math.round(completed * v.assign * (weekend > 1 ? 1.15 : 1) * (0.9 + r() * 0.2)),
        onlineHours: Math.round(onlineHours), tripHours: Math.round(tripHours),
        km, evKm: Math.round(km * v.ev), fares: Math.round(completed * v.fare * (0.96 + r() * 0.08)),
        cancelled,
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

// driver-partner utilisation by weekday × hour: busy evenings and weekends
export const HEATMAP = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, di) => ({
  day,
  hours: HOURLY.map(({ hour }) => {
    const evening = hour >= 18 && hour <= 21 ? 0.22 : hour >= 11 && hour <= 14 ? 0.1 : 0;
    const weekend = di >= 5 ? 0.06 : 0;
    return { hour, util: Math.min(0.95, 0.46 + evening + weekend + ((di * 7 + hour) % 5) * 0.012) };
  }),
}));
