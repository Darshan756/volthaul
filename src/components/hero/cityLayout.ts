// The hero city, described once and drawn twice (the 3D scene and the flat fallback picture), so they always match.
// A grid of streets with blocks between them — buildings or a park — and the booking card's places at street corners.
// A trip's route follows the streets (along x, then along z), never through buildings.
import { PLACES } from "../../data/fares";

export const STREET = 2.4;          // distance between streets
export const SPAN = 4;              // streets from -SPAN..SPAN in each direction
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
  Peenya: [-4, -4], Yeshwanthpur: [-3, -4], Hebbal: [-1, -4], Indiranagar: [0, -2],
  Koramangala: [0, 0], Jayanagar: [-1, 1], Whitefield: [4, -1], "Electronic City": [1, 4],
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
  for (let i = -SPAN; i < SPAN; i++) for (let j = -SPAN; j < SPAN; j++) {
    const x = (i + 0.5) * STREET, z = (j + 0.5) * STREET, park = r() < 0.12;
    BLOCKS.push({ x, z, park });
    if (park) continue;
    const n = 2 + Math.floor(r() * 3);                                   // 2–4 buildings per block
    for (let k = 0; k < n; k++) {
      const w = 0.45 + r() * 0.55, d = 0.45 + r() * 0.55;
      const centre = 1 - Math.hypot(x, z) / (SPAN * STREET * 1.4);       // taller towards the middle, like a city centre
      out.push({ x: x + (r() - 0.5) * 0.95, z: z + (r() - 0.5) * 0.95, w, d, h: 0.3 + r() * 0.9 + centre * 1.6 * r() });
    }
  }
  return out;
})();

// other traffic: vehicles going up and down whole streets
export const TRAFFIC: { route: P[]; offset: number; speed: number }[] = (() => {
  const r = rng(5), out: { route: P[]; offset: number; speed: number }[] = [], E = SPAN * STREET;
  for (let k = 0; k < 12; k++) {
    const line = (Math.floor(r() * (SPAN * 2 + 1)) - SPAN) * STREET, along = r() < 0.5;
    out.push({ route: along ? [[-E, line], [E, line]] : [[line, -E], [line, E]], offset: r(), speed: 0.03 + r() * 0.03 });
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
