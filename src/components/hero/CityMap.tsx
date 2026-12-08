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
  const tag = "pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded-full px-3 py-1 text-label font-semibold shadow-card";
  return (
    <div ref={box} aria-hidden="true" className={`relative overflow-hidden rounded-lg border border-line bg-page shadow-raised ${className}`}>
      {webgl && e ? (
        <Suspense fallback={<CityFallback from={trip.from} to={trip.to} />}>
          <CityScene trip={{ ...trip, driveMin: e.driveMin }} still={still} active={active} labels={{ pickup, drop, eta }} />
          <div ref={pickup} className={`${tag} bg-primary text-white`}>Pickup · {trip.from}</div>
          <div ref={drop} className={`${tag} bg-surface text-accent-text`}>Drop · {trip.to}</div>
          <div ref={eta} className={`${tag} bg-text font-mono text-white`} />
        </Suspense>
      ) : <CityFallback from={trip.from} to={trip.to} />}
      <p className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1 text-label font-semibold text-text shadow-card">
        <span className="h-2 w-2 rounded-full bg-onTrack" />Your trip, live preview</p>
      {e && <p className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap gap-x-3 rounded-md bg-surface px-3 py-2 text-label text-text shadow-card">
        <span className="font-semibold">{VEHICLE_INFO[trip.vehicle].name}</span>
        <span className="font-mono tabular">{e.roadKm} km</span><span className="font-mono tabular">~{e.driveMin} min drive</span>
        <span className="font-mono tabular">₹{e.fare}</span></p>}
    </div>
  );
}
