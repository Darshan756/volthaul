import { useId, useState, type ReactNode } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { colors } from "../theme/tokens";
import { byHour, cancelReasons, daily, inr, type Filter } from "../data/kpis";
import { HEATMAP } from "../data/sample";

// Charts (rules 13, 17): the chart type answers one question; bars start at zero; the target is drawn; every chart has a
// written summary and a "Show as table" alternative (UK Analysis Function); series colours in the fixed order.
const AXIS = { fontSize: 13, fill: colors.text.muted };
function ChartCard({ title, summary, table, children }: { title: string; summary: string; table: { head: string[]; rows: (string | number)[][] }; children: ReactNode }) {
  const [asTable, setAsTable] = useState(false);
  const id = useId();
  return (
    <figure className="flex flex-col gap-3 rounded-md border border-line bg-surface p-6 shadow-card" aria-labelledby={`${id}-t`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 id={`${id}-t`} className="text-h3">{title}</h3>
        <button type="button" onClick={() => setAsTable((v) => !v)} aria-pressed={asTable}
          className="min-h-target rounded-sm px-2 text-label font-semibold text-primary hover:underline">{asTable ? "Show as chart" : "Show as table"}</button>
      </div>
      <figcaption className="text-label text-text-muted">{summary}</figcaption>
      {asTable ? (
        <div className="max-h-visual-sm overflow-auto rounded-sm border border-line">
          <table className="w-full text-label">
            <thead className="sticky top-0 bg-page"><tr>{table.head.map((h) => <th key={h} scope="col" className="px-3 py-2 text-left font-semibold">{h}</th>)}</tr></thead>
            <tbody>{table.rows.map((r, i) => <tr key={i} className="border-t border-line">{r.map((c, j) => <td key={j} className="px-3 py-2 font-mono tabular">{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      ) : <div aria-hidden="true" className="h-visual-sm">{children}</div>}
    </figure>
  );
}

export function DeliveriesChart({ f }: { f: Filter }) {
  const d = daily(f), avg = d.reduce((a, b) => a + b.completed, 0) / (d.length || 1);
  return (
    <ChartCard title="Trips completed per day" summary={`About ${inr(avg)} trips a day over the last ${f.days} days, busier at weekends.`}
      table={{ head: ["Date", "Trips", "On time %"], rows: d.map((x) => [x.label, inr(x.completed), x.onTimePct]) }}>
      <ResponsiveContainer><BarChart data={d} margin={{ left: 0, right: 8, top: 8 }}>
        <CartesianGrid vertical={false} stroke={colors.line} />
        <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={{ stroke: colors.line }} minTickGap={24} />
        <YAxis tick={AXIS} tickLine={false} axisLine={false} width={52} tickFormatter={(v) => inr(v)} />
        <Tooltip formatter={(v: number) => inr(v)} />
        <Bar dataKey="completed" name="Trips" fill={colors.chart[0]} radius={[4, 4, 0, 0]} />
      </BarChart></ResponsiveContainer>
    </ChartCard>
  );
}

export function OnTimeByHourChart({ f }: { f: Filter }) {
  const d = byHour(f), worst = d.reduce((a, b) => (b.onTimePct < a.onTimePct ? b : a));
  return (
    <ChartCard title="On time by hour of day" summary={`On-time delivery dips in the evening rush — lowest at ${worst.hour} (${worst.onTimePct}%), against a 95% target.`}
      table={{ head: ["Hour", "On time %"], rows: d.map((x) => [x.hour, x.onTimePct]) }}>
      <ResponsiveContainer><LineChart data={d} margin={{ left: 0, right: 8, top: 8 }}>
        <CartesianGrid vertical={false} stroke={colors.line} />
        <XAxis dataKey="hour" tick={AXIS} tickLine={false} axisLine={{ stroke: colors.line }} interval="preserveStartEnd" minTickGap={16} />
        <YAxis tick={AXIS} tickLine={false} axisLine={false} width={40} domain={[85, 100]} unit="%" />
        <Tooltip formatter={(v: number) => `${v}%`} />
        <ReferenceLine y={95} stroke={colors.accent.DEFAULT} strokeDasharray="6 4" label={{ value: "Target 95%", position: "insideTopRight", ...AXIS }} />
        <Line type="monotone" dataKey="onTimePct" name="On time" stroke={colors.chart[0]} strokeWidth={2.5} dot={{ r: 3 }} />
      </LineChart></ResponsiveContainer>
    </ChartCard>
  );
}

export function CancelReasonsChart({ f }: { f: Filter }) {
  const d = cancelReasons(f), top = Math.max(...d.map((x) => x.pct));
  return (
    <ChartCard title="Why bookings get cancelled" summary={`"${d[0].reason}" is the top reason (${d[0].pct}%) — so faster matching cuts cancellations most.`}
      table={{ head: ["Reason", "Share %", "Bookings"], rows: d.map((x) => [x.reason, x.pct, inr(x.count)]) }}>
      <ul className="flex h-full flex-col justify-center gap-3">
        {d.map((x) => (
          <li key={x.reason} className="flex flex-col gap-1">
            <span className="flex justify-between gap-2 text-label"><span>{x.reason}</span><span className="font-mono tabular">{x.pct}%</span></span>
            <span className="h-3 w-full rounded-full bg-page"><span className="block h-3 rounded-full bg-accent" style={{ width: `${(x.pct / top) * 100}%` }} /></span>
          </li>
        ))}
      </ul>
    </ChartCard>
  );
}

export function UtilisationHeatmap() {
  const alpha = (u: number) => Math.round(40 + (u - 0.5) * 420).toString(16).padStart(2, "0");   // stronger = busier
  return (
    <ChartCard title="Fleet utilisation by day and hour" summary="Driver-partners are busiest on weekday evenings and weekends; mornings have spare capacity — where business bookings get a lower price."
      table={{ head: ["Day", ...HEATMAP[0].hours.map((h) => `${h.hour}:00`)], rows: HEATMAP.map((d) => [d.day, ...d.hours.map((h) => Math.round(h.util * 100))]) }}>
      <div className="grid h-full grid-cols-1 content-center gap-1 overflow-x-auto">
        {HEATMAP.map((d) => (
          <div key={d.day} className="flex items-center gap-1">
            <span className="w-11 shrink-0 text-caption text-text-muted">{d.day}</span>
            {d.hours.map((h) => <span key={h.hour} className="h-6 flex-1 rounded-sm" style={{ background: `${colors.primary.DEFAULT}${alpha(h.util)}` }} />)}
          </div>
        ))}
        <div className="flex gap-1 pl-12 text-caption text-text-muted"><span className="flex-1">8 am</span><span className="flex-1 text-center">3 pm</span><span className="flex-1 text-right">10 pm</span></div>
      </div>
    </ChartCard>
  );
}
