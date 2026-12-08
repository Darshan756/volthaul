import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { BRAND } from "../../brand";
import { HEADLINE } from "../../data/headline";
import { ButtonLink } from "../ui/Button";
import { Container } from "../ui/Layout";
import { CityFallback } from "./CityFallback";

// three.js is only fetched after the page text is on screen (a separate file): the headline never waits for the 3D
const CityScene = lazy(() => import("./CityScene"));

function canWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch { return false; }
}

export function Hero() {
  const box = useRef<HTMLDivElement>(null);
  const [webgl] = useState(canWebGL);
  const [still, setStill] = useState(() => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
  const [active, setActive] = useState(true);
  useEffect(() => {                                     // pause the animation while the hero is scrolled out of view
    if (!box.current || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: 0.05 });
    io.observe(box.current);
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const onMq = () => setStill(mq.matches);
    mq?.addEventListener?.("change", onMq);
    return () => { io.disconnect(); mq?.removeEventListener?.("change", onMq); };
  }, []);

  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden bg-ink text-white">
      <Container className="grid items-center gap-8 py-16 lg:grid-cols-2 lg:gap-12 lg:py-24">
        <div className="relative z-10">
          <p className="text-label font-semibold uppercase tracking-wider text-accent">Last-mile · Same-day · EV-first</p>
          <h1 id="hero-title" className="mt-4 text-h1 sm:text-display">{BRAND.tagline}</h1>
          <p className="mt-6 max-w-prose text-body text-white/80">
            {BRAND.name} moves parcels for e-commerce, quick-commerce, pharmacies and D2C brands across Indian cities —
            hub to doorstep, with live tracking, proof of delivery and a fleet that's mostly electric.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="#quote">Get a quote</ButtonLink>
            <ButtonLink href="#numbers" kind="onDark">See our numbers</ButtonLink>
          </div>
          <dl className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-4">
            {HEADLINE.map((h) => (
              <div key={h.label}>
                <dt className="text-label text-white/70">{h.label}</dt>
                <dd className="tabular text-h2 text-white">{h.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-label text-white/60">Last 30 days · sample data</p>
        </div>
        <div ref={box} className="relative h-visual-sm overflow-hidden rounded-lg border border-ink-line sm:h-visual-md lg:h-visual-lg">
          {webgl ? (
            <Suspense fallback={<CityFallback />}>
              <CityScene still={still} active={active} />
            </Suspense>
          ) : <CityFallback />}
          <p className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-ink/80 px-3 py-1 text-label text-white/80">
            <span aria-hidden="true" className="text-accent">●</span> Live routes from the Peenya hub — illustration
          </p>
        </div>
      </Container>
    </section>
  );
}
