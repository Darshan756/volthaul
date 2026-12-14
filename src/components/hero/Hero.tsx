import { useState } from "react";
import { IndianRupee, ShieldCheck, Zap } from "lucide-react";
import { BRAND } from "../../brand";
import { headline } from "../../data/kpis";
import { BookingCard, START_TRIP, type Trip } from "../BookingCard";
import { Container } from "../ui/Layout";
import { CityMap } from "./CityMap";

// The hero (rules 4, 10, 11): what the service is and the one main action — get a fixed price — first; the 3D city as the
// proof beside it on computers, below on phones; then the headline numbers from the same data as the dashboard.
export function Hero() {
  const stats = headline();
  const [trip, setTrip] = useState<Trip>(START_TRIP);          // one trip, shared by the booking card and the 3D map
  return (
    <section id="top" aria-labelledby="hero-title" className="bg-page">
      {/* phones: headline → map → fare card; computers: headline and fare card on the left, the map beside them */}
      <Container className="grid grid-cols-1 gap-8 py-12 lg:grid-cols-2 lg:gap-x-12 lg:py-16">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <p className="text-label font-semibold uppercase tracking-wider text-accent-text">On-demand goods transport · Bengaluru · Mumbai · Delhi NCR</p>
            <h1 id="hero-title" className="mt-4 text-display-fit md:text-display [text-wrap:balance]">
              {BRAND.headline.map((sentence, i) => (
                <span key={i} className={i ? "block text-primary" : "block"}>
                  {sentence.map((phrase, j) => <span key={j}>{j > 0 && " "}<span className="whitespace-nowrap">{phrase}</span></span>)}
                </span>
              ))}
            </h1>
            <p className="mt-6 max-w-prose text-lead text-text-muted">
              Two-wheelers to mini trucks, booked in a minute. A driver arrives in minutes and you track every metre. Our electric
              fleet costs less to run — so your price stays fixed.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Why book with us">
              {[[Zap, "Driver in under a minute"], [IndianRupee, "No surge, ever"], [ShieldCheck, "OTP at pickup & drop"]].map(([Icon, word]) => {
                const I = Icon as typeof Zap;
                return <li key={word as string} className="inline-flex min-h-target items-center gap-2 rounded-full border border-line bg-surface px-4 text-label font-semibold text-text shadow-card"><I aria-hidden="true" size={16} className="text-primary" />{word as string}</li>;
              })}
            </ul>
          </div>
        <div className="min-w-0 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <CityMap trip={trip} className="h-visual-sm md:h-visual-md" />
        </div>
        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          <BookingCard trip={trip} onTrip={setTrip} />
        </div>
      </Container>
      <div className="border-y border-line bg-surface">
        <Container className="py-6">
          <h2 className="sr-only">Last 30 days at a glance</h2>
          <dl className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {stats.map((h) => (
              <div key={h.label} className="flex flex-col-reverse items-center text-center">
                <dt className="text-label text-text-muted">{h.label}</dt>
                <dd className="font-sans text-h2 tabular">{h.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-center text-label text-text-muted">Last 30 days · all cities · sample data</p>
        </Container>
      </div>
    </section>
  );
}
