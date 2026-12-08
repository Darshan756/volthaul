// The hero city, described once and drawn twice (the 3D scene and the flat fallback picture), so they always match.
// A grid of streets with blocks of buildings between them, a hub at the centre, drop points at street corners, and
// routes that follow the streets (go along x, then along z) like a real delivery van would — never through buildings.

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

export type Building = { x: number; z: number; w: number; d: number; h: number };
export const HUB: P = [0, 0];

// drop points at street corners (in street units), spread around the hub
const DROP_CELLS: P[] = [[3, -2], [-2, -3], [-4, 1], [2, 3], [4, 1], [-1, 4], [-3, -1]];
export const DROPS: P[] = DROP_CELLS.map(([i, j]) => [i * STREET, j * STREET]);

// each route: hub → along x to the drop's column → along z to the drop
export const ROUTES: P[][] = DROPS.map(([x, z]) => [HUB, [x, 0], [x, z]]);

export const BUILDINGS: Building[] = (() => {
  const r = rng(7), out: Building[] = [];
  for (let i = -SPAN; i < SPAN; i++) {
    for (let j = -SPAN; j < SPAN; j++) {
      const cx = (i + 0.5) * STREET, cz = (j + 0.5) * STREET;
      if (Math.abs(cx) < STREET && Math.abs(cz) < STREET) continue;          // open ground around the hub
      const n = 1 + Math.floor(r() * 3);                                       // 1–3 buildings per block
      for (let k = 0; k < n; k++) {
        const w = 0.5 + r() * 0.6, d = 0.5 + r() * 0.6;
        const far = Math.hypot(cx, cz) / (SPAN * STREET);                       // taller towards the edges, like a city's
        out.push({ x: cx + (r() - 0.5) * 0.9, z: cz + (r() - 0.5) * 0.9, w, d, h: 0.4 + r() * 1.6 + far * 1.4 });
      }
    }
  }
  return out;
})();

// a route's total length and the point a fraction t (0–1) along it — vehicles drive out and back on this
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
    if (left <= seg || i === route.length - 1) {
      const f = seg ? Math.min(1, left / seg) : 0;
      return { p: [ax + (bx - ax) * f, az + (bz - az) * f], heading: Math.atan2(bx - ax, bz - az) };
    }
    left -= seg;
  }
  return { p: route[route.length - 1], heading: 0 };
}
