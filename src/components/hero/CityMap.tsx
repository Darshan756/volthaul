import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { CityFallback } from "./CityFallback";

// The 3D city as a dark map card (rules 9, 18): three.js loads after the page text; still with reduced motion; paused off
// screen; the flat picture while loading and without WebGL; hidden from screen readers (the words carry the message).
const CityScene = lazy(() => import("./CityScene"));
function canWebGL() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
}

export function CityMap({ className = "", caption = "Trips across the city · illustration", children }: { className?: string; caption?: string; children?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [webgl] = useState(canWebGL);
  const [still, setStill] = useState(() => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
  const [active, setActive] = useState(true);
  useEffect(() => {
    if (!box.current || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: 0.05 });
    io.observe(box.current);
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const onMq = () => setStill(mq.matches);
    mq?.addEventListener?.("change", onMq);
    return () => { io.disconnect(); mq?.removeEventListener?.("change", onMq); };
  }, []);
  return (
    <div ref={box} className={`relative overflow-hidden rounded-lg shadow-raised ${className}`}>
      {webgl ? <Suspense fallback={<CityFallback />}><CityScene still={still} active={active} /></Suspense> : <CityFallback />}
      <p className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1 text-label text-text shadow-card">
        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />{caption}
      </p>
      {children}
    </div>
  );
}
