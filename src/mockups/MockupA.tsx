import { ArrowRight } from "lucide-react";
import { Hero } from "../components/hero/Hero";
import { Card, Section } from "../components/ui/Layout";
import { FilterBar, ShownNote, Tile, useKpiFilter } from "../components/KpiGrid";
import { DeliveriesChart, FailReasonsChart, OnTimeByHourChart, UtilisationHeatmap } from "../components/Charts";
import { QuoteForm } from "../components/QuoteForm";
import { FLOW, SERVICES, TECH } from "../data/content";

// Mockup A · Map-first: the service leads, the 3D map is the proof. Services in a 3-column grid, the delivery flow as a
// horizontal stepper, KPIs as 4 big tiles + 5 smaller, then a 2×2 chart grid.
export function MockupA() {
  const { f, setF, asked, more, shown } = useKpiFilter();
  return (
    <>
      <Hero />
      <Section id="services" eyebrow="Services" title="Delivery for every kind of order" intro="From 30-minute grocery runs to scheduled van routes between your warehouse and our hubs." tone="surface">
        <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {SERVICES.map(({ Icon, title, body }) => (
            <li key={title}><Card className="h-full">
              <span className="grid h-12 w-12 place-items-center rounded-sm bg-primary-soft text-primary"><Icon aria-hidden="true" size={24} /></span>
              <h3 className="mt-4 text-h3">{title}</h3><p className="mt-2 text-body text-text-muted">{body}</p>
            </Card></li>
          ))}
        </ul>
      </Section>
      <Section id="flow" eyebrow="How it works" title="How a delivery flows" intro="Five stages from your shelf to your customer's door — and the number we watch at each.">
        <ol className="grid gap-6 lg:grid-cols-5">
          {FLOW.map(({ Icon, stage, body }, i) => (
            <li key={stage} className="relative flex gap-4 lg:flex-col">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary text-white"><Icon aria-hidden="true" size={24} /></span>
              {i < FLOW.length - 1 && <ArrowRight aria-hidden="true" className="absolute right-0 top-3 hidden text-control lg:block" size={20} />}
              <div><p className="font-mono text-label text-accent-text">Step {i + 1}</p><h3 className="text-h3">{stage}</h3><p className="mt-2 text-body text-text-muted">{body}</p></div>
            </li>
          ))}
        </ol>
      </Section>
      <Section id="numbers" eyebrow="Our numbers" title="How we're performing" intro="The four numbers every logistics team runs on, and five more that explain them. Change the period, city or vehicle." tone="surface">
        <div className="flex flex-col gap-6">
          <FilterBar value={f} onChange={setF} />
          <ShownNote text={shown} />
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">{asked.map((k) => <Tile key={k.key} k={k} />)}</div>
          <h3 className="mt-6 text-h3">Behind the headline numbers</h3>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">{more.map((k) => <Tile key={k.key} k={k} />)}</div>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <DeliveriesChart f={f} /><OnTimeByHourChart f={f} /><FailReasonsChart f={f} /><UtilisationHeatmap />
          </div>
        </div>
      </Section>
      <Section id="technology" eyebrow="Technology" title="The tech behind every drop">
        <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {TECH.map(({ Icon, title, body }) => (
            <li key={title} className="flex gap-4"><Icon aria-hidden="true" className="shrink-0 text-primary" size={24} />
              <div><h3 className="text-h3">{title}</h3><p className="mt-2 text-body text-text-muted">{body}</p></div></li>
          ))}
        </ul>
      </Section>
      <Section id="quote" eyebrow="Get a quote" title="Tell us what you ship" intro="We'll come back with a price and a pickup plan within one working day." tone="surface">
        <div className="max-w-content lg:w-2/3"><QuoteForm /></div>
      </Section>
    </>
  );
}
