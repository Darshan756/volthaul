import type { ReactNode } from "react";
import { ArrowUp, Gauge, IndianRupee, Leaf, Smartphone } from "lucide-react";
import { BRAND } from "../brand";
import { VEHICLE_INFO } from "../data/fares";
import { CITIES, VEHICLES } from "../data/sample";
import { Container } from "./ui/Layout";
import { Logo } from "./Logo";

// The footer (rules 4, 10, 11, 13, 15): what mature transport sites put here — the brand and its promises, the vehicles,
// the company's pages, the cities served — but every link goes somewhere real on this page (no dead links, no fake app-store
// badges or QR code). Columns side by side on computers, two across on tablets, stacked on phones; 44 px targets.
const COMPANY = [["How it works", "flow"], ["Our numbers", "numbers"], ["Technology", "technology"], ["For business", "quote"]] as const;
const link = "inline-flex min-h-target items-center rounded-sm text-body text-text-muted hover:text-primary";

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="text-label font-semibold uppercase tracking-wider text-text">{title}</h2>
      <ul className="mt-2">{children}</ul>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <Container className="grid grid-cols-2 gap-x-6 gap-y-12 py-12 lg:grid-cols-5 lg:gap-12 lg:py-16">
        <div className="col-span-2 flex flex-col gap-4">
          <Logo />
          <p className="max-w-prose text-body text-text-muted">{BRAND.tagline}</p>
          <ul className="flex flex-wrap gap-2" aria-label="Our promises">
            {[[IndianRupee, "Fixed price"], [Leaf, "Electric first"], [Gauge, "Open numbers"]].map(([Icon, word]) => {
              const I = Icon as typeof Leaf;
              return <li key={word as string} className="inline-flex items-center gap-1 rounded-full bg-page px-3 py-1 text-label font-semibold text-text"><I aria-hidden="true" size={16} className="text-primary" />{word as string}</li>;
            })}
          </ul>
          <p className="inline-flex items-center gap-2 self-start rounded-md border border-line px-4 py-3 text-label text-text">
            <Smartphone aria-hidden="true" size={20} className="text-primary" />
            Our Android and iPhone app is coming soon — book here meanwhile.
          </p>
        </div>
        <Column title="Vehicles">
          {VEHICLES.map((v) => <li key={v}><a href="#services" className={link}>{VEHICLE_INFO[v].name}</a></li>)}
          <li><a href="#book" className={link}>Get a fixed price</a></li>
        </Column>
        <Column title="Company">
          {COMPANY.map(([l, id]) => <li key={id}><a href={`#${id}`} className={link}>{l}</a></li>)}
        </Column>
        <Column title="Cities">
          {CITIES.map((c) => <li key={c} className="flex min-h-target items-center text-body text-text-muted">{c}</li>)}
          <li className="flex min-h-target items-center text-body text-text-muted">More cities soon</li>
        </Column>
      </Container>
      <div className="border-t border-line bg-page">
        <Container className="flex flex-col gap-2 py-4 text-label text-text-muted md:flex-row md:items-center md:justify-between">
          <p>© 2026 {BRAND.name} · a demo for a take-home assignment</p>
          <p>A made-up company: every figure, price, driver and booking is sample data, and nothing you enter is sent anywhere.</p>
          <a href="#top" className="inline-flex min-h-target items-center gap-1 self-start rounded-sm font-semibold text-primary md:self-auto"><ArrowUp aria-hidden="true" size={16} />Back to top</a>
        </Container>
      </div>
    </footer>
  );
}
