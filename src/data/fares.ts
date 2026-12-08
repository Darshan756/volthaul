import { VEH } from "./sample";
import type { Vehicle } from "./sample";

// The fare estimate in the hero's booking card (rule 17: worked out on the page, nothing sent). Road distance ≈ the straight
// line × 1.35 (a common rule of thumb for Indian cities); the price is fixed at booking — base (includes the first 2 km) +
// a per-km rate. No surge: that's one of the service's three promises.
export const PLACES = [
  { name: "Peenya", lat: 13.0285, lng: 77.5197 }, { name: "Yeshwanthpur", lat: 13.0237, lng: 77.5502 },
  { name: "Hebbal", lat: 13.0358, lng: 77.597 }, { name: "Indiranagar", lat: 12.9784, lng: 77.6408 },
  { name: "Koramangala", lat: 12.9352, lng: 77.6245 }, { name: "Jayanagar", lat: 12.925, lng: 77.5938 },
  { name: "Whitefield", lat: 12.9698, lng: 77.75 }, { name: "Electronic City", lat: 12.8452, lng: 77.6602 },
] as const;

export const VEHICLE_INFO: Record<Vehicle, { name: string; short: string; carries: string; size: string; base: number; perKm: number; kmh: number; arrive: number; bestFor: string }> = {
  "2W EV": { name: "Two-wheeler", short: "2-wheeler", carries: "Up to 20 kg", size: "40 × 40 × 40 cm box", base: 49, perKm: 10, kmh: 22, arrive: 6, bestFor: "Documents, food, small parcels" },
  "3W EV": { name: "Three-wheeler", short: "3-wheeler", carries: "Up to 500 kg", size: "5.5 × 4.5 × 5 ft", base: 199, perKm: 22, kmh: 18, arrive: 9, bestFor: "Shop stock, appliances, a few cartons" },
  "Mini truck": { name: "Mini truck", short: "Mini truck", carries: "Up to 750 kg", size: "7 × 4.5 × 5 ft", base: 349, perKm: 30, kmh: 16, arrive: 12, bestFor: "Furniture, a room's shifting, wholesale" },
};

function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371, rad = Math.PI / 180, dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function estimate(from: string, to: string, vehicle: Vehicle) {
  const a = PLACES.find((p) => p.name === from), b = PLACES.find((p) => p.name === to);
  if (!a || !b || a === b) return null;
  const v = VEHICLE_INFO[vehicle];
  const roadKm = Math.max(1, Math.round(km(a, b) * 1.35 * 10) / 10);
  const fare = Math.round(v.base + Math.max(0, roadKm - 2) * v.perKm);
  const driveMin = Math.round((roadKm / v.kmh) * 60);
  return { roadKm, fare, driveMin, arriveMin: v.arrive, ev: VEH[vehicle].ev === 1 };
}
