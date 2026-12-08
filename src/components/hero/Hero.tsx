import { BRAND } from "../../brand";
import { HEADLINE } from "../../data/headline";
import { ButtonLink } from "../ui/Button";
import { Container } from "../ui/Layout";
import { CityMap } from "./CityMap";

export function Hero() {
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
        <CityMap className="h-visual-sm md:h-visual-md lg:h-visual-lg" />
      </Container>
    </section>
  );
}
