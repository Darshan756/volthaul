import { Section } from "../ui/Layout";
import { FilterBar, ShownNote, Tile, useKpiFilter } from "../KpiGrid";
import { CancelReasonsChart, DeliveriesChart, OnTimeByHourChart, UtilisationHeatmap } from "../Charts";

// The KPI dashboard (rules 7, 17): loaded after the rest of the page (charts are the heaviest part — rule 19). The four
// numbers the brief asks for first and largest, then the charts that explain them, then four more measures.
export default function Dashboard() {
  const { f, setF, asked, more, shown } = useKpiFilter();
  return (
    <Section id="numbers" eyebrow="Our numbers" title="How we're performing" intro="The four numbers every transport team runs on — and what moves them. Change the period, city or vehicle; open ⓘ to see how each is worked out." tone="surface">
      <div className="flex flex-col gap-6">
        <FilterBar value={f} onChange={setF} />
        <ShownNote text={shown} />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">{asked.map((k) => <Tile key={k.key} k={k} />)}</div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <DeliveriesChart f={f} /><OnTimeByHourChart f={f} /><CancelReasonsChart f={f} /><UtilisationHeatmap />
        </div>
        <h3 className="mt-6 text-h3">Behind the headline numbers</h3>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">{more.map((k) => <Tile key={k.key} k={k} />)}</div>
      </div>
    </Section>
  );
}
