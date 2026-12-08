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
    <section id="top" aria-labelledby="hero-title" className="bg-page">
      <Container className="grid items-center gap-8 py-12 lg:grid-cols-2 lg:gap-12 lg:py-16 xl:py-24">
        <div>
          <p className="text-label font-semibold uppercase tracking-wider text-accent-text">Last-mile · Same-day · EV-first</p>
          <h1 id="hero-title" className="mt-4 text-display">{BRAND.tagline}</h1>
          <p className="mt-6 max-w-prose text-lead text-text-muted">
            {BRAND.name} delivers for e-commerce, quick-commerce, pharmacies and D2C brands across Indian cities — hub to
            doorstep, with live tracking, proof of delivery and a fleet that's mostly electric.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="#quote">Get a quote</ButtonLink>
            <ButtonLink href="#numbers" kind="secondary">See our numbers</ButtonLink>
          </div>
          <dl className="mt-12 grid grid-cols-2 gap-6 md:grid-cols-4">
            {HEADLINE.map((h) => (
              <div key={h.label}>
                <dt className="text-label text-text-muted">{h.label}</dt>
                <dd className="font-mono text-h2 tabular">{h.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-label text-text-muted">Last 30 days · sample data</p>
        </div>
        <div ref={box} className="relative h-visual-sm overflow-hidden rounded-lg shadow-raised md:h-visual-md lg:h-visual-lg">
          {webgl ? (
            <Suspense fallback={<CityFallback />}>
              <CityScene still={still} active={active} />
            </Suspense>
          ) : <CityFallback />}
          <p className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1 text-label text-text shadow-card">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" /> Routes from the Peenya hub · illustration
          </p>
        </div>
      </Container>
    </section>
  );
}
