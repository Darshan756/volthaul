// The hero city, described once and drawn twice (the 3D scene and the flat fallback picture), so they always match.
// A grid of streets with blocks between them — buildings or a park — and the booking card's places at street corners.
// A trip's route follows the streets (along x, then along z), never through buildings.
import { PLACES } from "../../data/fares";

export const STREET = 2.4;          // distance between streets
export const SX = 9, SZ = 3;        // a wide, shallow city: streets −SX..SX across, −SZ..SZ deep (it sits in a short band)
export const EX = SX * STREET + STREET / 2, EZ = SZ * STREET + STREET / 2;   // the ground's half-width and half-depth
export type P = [number, number];   // x, z on the ground

function rng(seed: number) {        // small seeded random (mulberry32): the same city on every visit
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// each booking-card place sits at the street corner nearest its real position (north up: west → −x, north → −z)
const CELL: Record<(typeof PLACES)[number]["name"], P> = {
  Peenya: [-6, -3], Yeshwanthpur: [-4, -2], Hebbal: [-1, -3], Indiranagar: [2, -1],
  Koramangala: [1, 1], Jayanagar: [-2, 2], Whitefield: [6, -1], "Electronic City": [3, 3],
};
export function placeAt(name: string): P {
  const c = CELL[name as keyof typeof CELL] ?? [0, 0];
  return [c[0] * STREET, c[1] * STREET];
}
export function tripRoute(from: string, to: string): P[] {
  const a = placeAt(from), b = placeAt(to);
  return [a, [b[0], a[1]], b];
}

export type Block = { x: number; z: number; park: boolean };
export type Building = { x: number; z: number; w: number; d: number; h: number };
export const BLOCKS: Block[] = [];
export const BUILDINGS: Building[] = (() => {
  const r = rng(11), out: Building[] = [];
  for (let i = -SX; i < SX; i++) for (let j = -SZ; j < SZ; j++) {
    const x = (i + 0.5) * STREET, z = (j + 0.5) * STREET, park = r() < 0.12;
    BLOCKS.push({ x, z, park });
    if (park) continue;
    const n = 2 + Math.floor(r() * 3);                                   // 2–4 buildings per block
    for (let k = 0; k < n; k++) {
      const w = 0.45 + r() * 0.55, d = 0.45 + r() * 0.55;
      const centre = Math.max(0, 1 - Math.hypot(x, z) / (EX * 0.9));     // a little taller towards the middle — kept low: a map, not a skyline
      out.push({ x: x + (r() - 0.5) * 0.95, z: z + (r() - 0.5) * 0.95, w, d, h: 0.18 + r() * 0.45 + centre * 0.6 * r() });
    }
  }
  return out;
})();

// other traffic: vehicles going up and down whole streets
export const TRAFFIC: { route: P[]; offset: number; speed: number }[] = (() => {
  const r = rng(5), out: { route: P[]; offset: number; speed: number }[] = [];
  for (let k = 0; k < 14; k++) {
    const along = r() < 0.6;
    const line = along ? (Math.floor(r() * (SZ * 2 + 1)) - SZ) * STREET : (Math.floor(r() * (SX * 2 + 1)) - SX) * STREET;
    out.push({ route: along ? [[-EX, line], [EX, line]] : [[line, -EZ], [line, EZ]], offset: r(), speed: 0.015 + r() * 0.02 });
  }
  return out;
})();

export function routeLength(route: P[]) {
  let L = 0;
  for (let i = 1; i < route.length; i++) L += Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]);
  return L;
}
export function pointAt(route: P[], t: number): { p: P; heading: number } {
  let left = t * routeLength(route);
  for (let i = 1; i < route.length; i++) {
    const [ax, az] = route[i - 1], [bx, bz] = route[i];
    const seg = Math.hypot(bx - ax, bz - az);
    if (seg === 0) continue;
    if (left <= seg || i === route.length - 1) {
      const f = Math.min(1, left / seg);
      return { p: [ax + (bx - ax) * f, az + (bz - az) * f], heading: Math.atan2(bx - ax, bz - az) };
    }
    left -= seg;
  }
  return { p: route[route.length - 1], heading: 0 };
}
