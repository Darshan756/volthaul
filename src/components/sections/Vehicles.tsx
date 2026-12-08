import { Building2, Sofa } from "lucide-react";
import { VEHICLE_ICON } from "../BookingCard";
import { VEHICLE_INFO } from "../../data/fares";
import { VEHICLES } from "../../data/sample";
import { ButtonLink } from "../ui/Button";
import { Section } from "../ui/Layout";

// The vehicles (rules 7, 10, 17): what each carries, its space, its starting price and how soon it arrives — the facts
// someone needs to choose — then the two services built on them.
export function Vehicles() {
  return (
    <Section id="services" eyebrow="Vehicles" title="The right vehicle for what you're moving" intro="Prices include the first 2 km. Every two- and three-wheeler is electric." tone="surface">
      <ul className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {VEHICLES.map((v) => {
          const i = VEHICLE_INFO[v], Icon = VEHICLE_ICON[v];
          return (
            <li key={v} className="flex flex-col gap-4 rounded-md border border-line bg-surface p-6 shadow-card">
              <div className="flex items-center justify-between gap-2">
                <span className="grid grid-cols-1 h-12 w-12 place-items-center rounded-sm bg-primary-soft text-primary"><Icon aria-hidden="true" size={24} /></span>
                <p className="text-right text-label text-text-muted">from <span className="font-mono text-h3 text-text tabular">₹{i.base}</span></p>
              </div>
              <h3 className="text-h3">{i.name}</h3>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-label">
                <dt className="text-text-muted">Carries</dt><dd className="font-mono tabular">{i.carries}</dd>
                <dt className="text-text-muted">Space</dt><dd className="font-mono tabular">{i.size}</dd>
                <dt className="text-text-muted">Per km after 2 km</dt><dd className="font-mono tabular">₹{i.perKm}</dd>
                <dt className="text-text-muted">Arrives in about</dt><dd className="font-mono tabular">{i.arrive} min</dd>
              </dl>
              <p className="text-body text-text-muted"><span className="font-semibold text-text">Best for: </span>{i.bestFor}</p>
              <ButtonLink href="#book" kind="secondary" className="mt-auto">Get a price</ButtonLink>
            </li>
          );
        })}
      </ul>
      <ul className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        {[
          { Icon: Sofa, title: "Packers & movers", body: "Helpers to pack, load and unload — a room or a whole home — with the price fixed before the day." },
          { Icon: Building2, title: "Business accounts", body: "Many users under one account, a monthly GST invoice, scheduled pickups and lower morning rates." },
        ].map(({ Icon, title, body }) => (
          <li key={title} className="flex gap-4 rounded-md border border-line bg-page p-6">
            <Icon aria-hidden="true" className="mt-1 shrink-0 text-primary" size={24} />
            <div><h3 className="text-h3">{title}</h3><p className="mt-2 text-body text-text-muted">{body}</p></div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
