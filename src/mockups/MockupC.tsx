import { BRAND } from "../brand";
import { Container, Section } from "../components/ui/Layout";
import { ButtonLink } from "../components/ui/Button";
import { Tabs } from "../components/ui/Tabs";
import { CityMap } from "../components/hero/CityMap";
import { FilterBar, ShownNote, Tile, useKpiFilter } from "../components/KpiGrid";
import { DeliveriesChart, FailReasonsChart, OnTimeByHourChart, UtilisationHeatmap } from "../components/Charts";
import { QuoteForm } from "../components/QuoteForm";
import { DEFAULT_FILTER, kpis } from "../data/kpis";
import { FLOW, SERVICES, TECH } from "../data/content";

// Mockup C · Journey: the page follows one parcel — Pickup → Hub → Line-haul → Last mile → Proof of delivery — and each
// stage shows the KPI that measures it. The dashboard is grouped in tabs: Overview · Speed · Fleet · Quality.
export function MockupC() {
  const byKey = Object.fromEntries(kpis(DEFAULT_FILTER).map((k) => [k.key, k]));
  const { f, setF, all, shown } = useKpiFilter();
  const pick = (...keys: string[]) => <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">{all.filter((k) => keys.includes(k.key)).map((k) => <Tile key={k.key} k={k} />)}</div>;
  return (
    <>
      <section id="top" aria-labelledby="hero-title" className="bg-page">
        <Container className="grid items-center gap-8 py-12 lg:grid-cols-2 lg:py-16">
          <div>
            <p className="text-label font-semibold uppercase tracking-wider text-accent-text">Follow a parcel</p>
            <h1 id="hero-title" className="mt-4 text-display">{BRAND.tagline}</h1>
            <p className="mt-6 max-w-prose text-lead text-text-muted">Every parcel {BRAND.short} carries goes through five stages. Scroll to follow one — and see the number we hold ourselves to at each.</p>
            <div className="mt-8 flex flex-wrap gap-3"><ButtonLink href="#flow">Follow the journey</ButtonLink><ButtonLink href="#quote" kind="secondary">Get a quote</ButtonLink></div>
          </div>
          <CityMap className="h-visual-sm md:h-visual-md" />
        </Container>
      </section>
      <Section id="flow" eyebrow="The journey" title="Shelf to doorstep, in five stages" tone="surface">
        <ol className="flex flex-col">
          {FLOW.map(({ Icon, stage, body, detail, kpi }, i) => (
            <li key={stage} className="grid gap-6 border-l-2 border-primary pb-12 pl-8 last:pb-0 lg:grid-cols-2">
              <div className="relative">
                <span className="absolute -left-12 top-0 grid h-8 w-8 place-items-center rounded-full bg-primary text-white"><Icon aria-hidden="true" size={16} /></span>
                <p className="font-mono text-label text-accent-text">Stage {i + 1}</p>
                <h3 className="text-h3">{stage}</h3>
                <p className="mt-2 text-body text-text-muted">{body}</p>
                <p className="mt-2 text-label text-text">{detail}</p>
              </div>
              <Tile k={byKey[kpi]} />
            </li>
          ))}
        </ol>
      </Section>
      <Section id="services" eyebrow="Services" title="Six ways we can carry for you">
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {SERVICES.map(({ Icon, title, body }) => (
            <li key={title} className="flex gap-3 rounded-md border border-line bg-surface p-4">
              <Icon aria-hidden="true" className="mt-1 shrink-0 text-accent-text" size={20} />
              <div><h3 className="text-body font-semibold">{title}</h3><p className="mt-1 text-label text-text-muted">{body}</p></div>
            </li>
          ))}
        </ul>
      </Section>
      <Section id="numbers" eyebrow="Our numbers" title="The whole picture" intro="Grouped by what each number tells you." tone="surface">
        <div className="flex flex-col gap-6">
          <FilterBar value={f} onChange={setF} />
          <ShownNote text={shown} />
          <Tabs label="KPI groups" tabs={[
            { name: "Overview", content: <div className="flex flex-col gap-6">{pick("delivered", "onTime", "avgTime", "utilisation")}<DeliveriesChart f={f} /></div> },
            { name: "Speed", content: <div className="flex flex-col gap-6">{pick("onTime", "avgTime", "otif")}<OnTimeByHourChart f={f} /></div> },
            { name: "Fleet", content: <div className="flex flex-col gap-6">{pick("utilisation", "cost", "ev")}<UtilisationHeatmap /></div> },
            { name: "Quality", content: <div className="flex flex-col gap-6">{pick("firstAttempt", "rto", "otif")}<FailReasonsChart f={f} /></div> },
          ]} />
        </div>
      </Section>
      <Section id="technology" eyebrow="Technology" title="What makes the journey work">
        <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {TECH.map(({ Icon, title, body }) => (
            <li key={title} className="rounded-md border border-line bg-surface p-6"><Icon aria-hidden="true" className="text-primary" size={24} />
              <h3 className="mt-3 text-h3">{title}</h3><p className="mt-2 text-body text-text-muted">{body}</p></li>
          ))}
        </ul>
      </Section>
      <Section id="quote" eyebrow="Get a quote" title="Start your first journey with us" tone="surface">
        <div className="lg:w-2/3"><QuoteForm /></div>
      </Section>
    </>
  );
}
