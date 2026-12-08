import { useState } from "react";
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
      <Container className="grid gap-8 py-12 lg:grid-cols-2 lg:gap-12 lg:py-16">
        <div className="flex flex-col gap-8">
          <div>
            <p className="text-label font-semibold uppercase tracking-wider text-accent-text">On-demand goods transport · Bengaluru · Mumbai · Delhi NCR</p>
            <h1 id="hero-title" className="mt-4 text-display">{BRAND.tagline}</h1>
            <p className="mt-6 max-w-prose text-lead text-text-muted">
              Book a two-wheeler, three-wheeler or mini truck in a minute. Shops, small businesses and families use {BRAND.short} to
              move stock, furniture and parcels across town — with live tracking and an OTP at every pickup and drop.
            </p>
          </div>
          <BookingCard trip={trip} onTrip={setTrip} />
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <CityMap trip={trip} className="h-visual-sm md:h-visual-md" />
        </div>
      </Container>
      <div className="border-y border-line bg-surface">
        <Container className="py-6">
          <h2 className="sr-only">Last 30 days at a glance</h2>
          <dl className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {stats.map((h) => (
              <div key={h.label} className="flex flex-col-reverse">
                <dt className="text-label text-text-muted">{h.label}</dt>
                <dd className="font-mono text-h2 tabular">{h.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-label text-text-muted">Last 30 days · all cities · sample data</p>
        </Container>
      </div>
    </section>
  );
}
