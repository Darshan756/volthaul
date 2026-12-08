import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { CityFallback } from "./CityFallback";
import { VEHICLE_INFO, estimate } from "../../data/fares";
import type { Vehicle } from "../../data/sample";

// The 3D map card (rules 9, 18, 19): draws the booking card's trip. three.js loads after the page text; still with reduced
// motion; paused off screen; the flat picture of the same trip while loading and without WebGL. The labels are HTML laid
// over the canvas (crisp text at any zoom), moved by the scene each frame; all of it is hidden from screen readers.
const CityScene = lazy(() => import("./CityScene"));
function canWebGL() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
}
export type Trip = { from: string; to: string; vehicle: Vehicle };

export function CityMap({ trip, className = "" }: { trip: Trip; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const pickup = useRef<HTMLDivElement>(null), drop = useRef<HTMLDivElement>(null), eta = useRef<HTMLDivElement>(null);
  const [webgl] = useState(canWebGL);
  const [still, setStill] = useState(() => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
  const [active, setActive] = useState(true);
  const e = estimate(trip.from, trip.to, trip.vehicle);
  useEffect(() => {
    if (!box.current || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([x]) => setActive(x.isIntersecting), { threshold: 0.05 });
    io.observe(box.current);
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const onMq = () => setStill(mq.matches);
    mq?.addEventListener?.("change", onMq);
    return () => { io.disconnect(); mq?.removeEventListener?.("change", onMq); };
  }, []);
  // a map pin: the place name above a lettered marker, its point on the ground (the scene anchors the bottom of the stem)
  const pin = (ref: typeof pickup, letter: string, name: string, colour: string) => (
    <div ref={ref} className="pointer-events-none absolute left-0 top-0 flex flex-col items-center">
      <span className="mb-1 whitespace-nowrap rounded-full bg-surface px-2 py-px text-label font-semibold text-text shadow-card">{name}</span>
      <span className={`grid h-8 w-8 place-items-center rounded-full border-2 border-white font-semibold text-white shadow-raised ${colour}`}>{letter}</span>
      <span className={`h-3 w-px ${colour}`} />
    </div>
  );
  return (
    <div ref={box} aria-hidden="true" className={`relative overflow-hidden rounded-lg border border-line bg-page shadow-raised ${className}`}>
      {webgl && e ? (
        <Suspense fallback={<CityFallback from={trip.from} to={trip.to} />}>
          <CityScene trip={{ ...trip, driveMin: e.driveMin }} still={still} active={active} labels={{ pickup, drop, eta }} />
          {pin(pickup, "A", `Pickup · ${trip.from}`, "bg-primary")}
          {pin(drop, "B", `Drop · ${trip.to}`, "bg-accent-text")}
          <div ref={eta} className="pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded-full bg-text px-2 py-px font-mono text-label text-white shadow-card" />
        </Suspense>
      ) : <CityFallback from={trip.from} to={trip.to} />}
      {e && <p className="pointer-events-none absolute bottom-3 left-3 inline-flex flex-wrap items-center gap-x-3 rounded-full bg-surface px-4 py-1 text-label text-text shadow-card">
        <span className="h-2 w-2 rounded-full bg-onTrack" /><span className="font-semibold">{VEHICLE_INFO[trip.vehicle].name}</span>
        <span className="font-mono tabular">{e.roadKm} km</span><span className="font-mono tabular">~{e.driveMin} min</span>
        <span className="font-mono tabular">₹{e.fare}</span></p>}
    </div>
  );
}
