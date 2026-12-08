import { BRAND } from "./brand";
import { Button } from "./components/ui/Button";
import { Section } from "./components/ui/Layout";
import { KpiTile } from "./components/ui/KpiTile";
import { FilterChip } from "./components/ui/FilterChip";

// Step 2 check: the design system's pieces on one page (replaced by the real sections next)
export default function App() {
  return (
    <main>
      <Section id="system" eyebrow={BRAND.name} title="Design system check" intro="Tokens and shared components, before the real sections.">
        <div className="flex flex-wrap gap-3"><Button>Get a quote</Button><Button kind="secondary">See our numbers</Button>
          <FilterChip label="Last 30 days" selected onClick={() => {}} /><FilterChip label="Bengaluru" selected={false} onClick={() => {}} /></div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <KpiTile label="On-time delivery rate" value="96.4%" change={1.2} target="≥ 95%" status="onTrack"
            formula="Deliveries completed by the promised time ÷ all deliveries completed, in the period." />
          <KpiTile label="Average delivery time" value="38 min" change={4.1} upIsGood={false} target="≤ 35 min (hyperlocal)" status="atRisk"
            formula="Mean of (delivered time − picked-up time) for completed deliveries." />
        </div>
      </Section>
    </main>
  );
}
