import { BRAND } from "../brand";
import { Container, Section } from "../components/ui/Layout";
import { ButtonLink } from "../components/ui/Button";
import { CityMap } from "../components/hero/CityMap";
import { FilterBar, ShownNote, Tile, useKpiFilter } from "../components/KpiGrid";
import { DeliveriesChart, FailReasonsChart, OnTimeByHourChart, UtilisationHeatmap } from "../components/Charts";
import { QuoteForm } from "../components/QuoteForm";
import { DEFAULT_FILTER, kpis } from "../data/kpis";
import { FLOW, SERVICES, TECH } from "../data/content";

// Mockup B · Numbers-first: performance leads. The headline sits over a live strip of the four KPIs; the map is a wide band;
// services as a two-column list; the dashboard has a filter panel at the side on computers, on top on phones.
export function MockupB() {
  const top = kpis(DEFAULT_FILTER).filter((k) => k.asked);
  const { f, setF, asked, more, shown } = useKpiFilter();
  return (
    <>
      <section id="top" aria-labelledby="hero-title" className="bg-surface">
        <Container className="py-12 lg:py-16">
          <div className="max-w-prose">
            <p className="text-label font-semibold uppercase tracking-wider text-accent-text">Last-mile · Same-day · EV-first</p>
            <h1 id="hero-title" className="mt-4 text-display">{BRAND.tagline}</h1>
            <p className="mt-6 text-lead text-text-muted">{BRAND.name} delivers for e-commerce, quick-commerce, pharmacies and D2C brands across Indian cities — and shows you the numbers.</p>
            <div className="mt-8 flex flex-wrap gap-3"><ButtonLink href="#quote">Get a quote</ButtonLink><ButtonLink href="#numbers" kind="secondary">Open the dashboard</ButtonLink></div>
          </div>
          <h2 className="sr-only">Last 30 days at a glance</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">{top.map((k) => <Tile key={k.key} k={k} />)}</div>
          <p className="mt-4 text-label text-text-muted">Last 30 days · all cities · sample data</p>
        </Container>
      </section>
      <div className="bg-page py-8"><Container><CityMap className="h-visual-sm md:h-visual-md" /></Container></div>
      <Section id="services" eyebrow="Services" title="What we deliver">
        <ul className="grid gap-x-12 md:grid-cols-2">
          {SERVICES.map(({ Icon, title, body }) => (
            <li key={title} className="flex gap-4 border-b border-line py-6">
              <Icon aria-hidden="true" className="mt-1 shrink-0 text-primary" size={24} />
              <div><h3 className="text-h3">{title}</h3><p className="mt-2 text-body text-text-muted">{body}</p></div>
            </li>
          ))}
        </ul>
      </Section>
      <Section id="numbers" eyebrow="Our numbers" title="Operations dashboard" intro="Filter by period, city and vehicle. Every tile shows its target, status and how it's worked out." tone="surface">
        <div className="grid gap-8 lg:grid-cols-4">
          <aside aria-label="Filters" className="lg:col-span-1"><div className="lg:sticky lg:top-24"><FilterBar value={f} onChange={setF} vertical /></div></aside>
          <div className="flex flex-col gap-6 lg:col-span-3">
            <ShownNote text={shown} />
            <div className="grid gap-6 md:grid-cols-2">{asked.map((k) => <Tile key={k.key} k={k} />)}</div>
            <DeliveriesChart f={f} />
            <div className="grid gap-6 xl:grid-cols-2"><OnTimeByHourChart f={f} /><FailReasonsChart f={f} /></div>
            <UtilisationHeatmap />
            <h3 className="text-h3">More measures</h3>
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">{more.map((k) => <Tile key={k.key} k={k} />)}</div>
          </div>
        </div>
      </Section>
      <Section id="flow" eyebrow="How it works" title="From pickup to proof of delivery">
        <ol className="flex flex-col gap-4 md:flex-row md:flex-wrap">
          {FLOW.map(({ stage }, i) => (
            <li key={stage} className="flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2">
              <span className="font-mono text-label text-accent-text">{i + 1}</span><span className="text-body font-semibold">{stage}</span>
            </li>
          ))}
        </ol>
      </Section>
      <Section id="technology" eyebrow="Technology" title="Built on our own platform" tone="surface">
        <dl className="grid gap-6 md:grid-cols-3">
          {TECH.map(({ title, body }) => <div key={title}><dt className="text-h3">{title}</dt><dd className="mt-2 text-body text-text-muted">{body}</dd></div>)}
        </dl>
      </Section>
      <Section id="quote" eyebrow="Get a quote" title="Let's plan your deliveries">
        <div className="lg:w-2/3"><QuoteForm /></div>
      </Section>
    </>
  );
}
