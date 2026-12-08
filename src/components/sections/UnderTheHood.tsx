import { BatteryCharging, IndianRupee, KeyRound, MapPin, Route, Search } from "lucide-react";
import { Section } from "../ui/Layout";

// The technology (rules 10, 15): what each part does for the customer first, then — in a small mono line — how it works,
// named the way the industry names it.
const TECH = [
  { Icon: Search, title: "Finding the nearest driver", body: "Your booking goes to the best driver-partner nearby, not just the closest — rating, vehicle and idle time count too.", how: "Nearby search on H3 hexagons · batched matching every few seconds" },
  { Icon: Route, title: "Arrival times you can trust", body: "Times are worked out from the road route and corrected with what traffic was really like at that hour on past trips.", how: "Road routing (A*) + a model trained on past trip times" },
  { Icon: IndianRupee, title: "Fixed, fair pricing", body: "Base fare + distance + the vehicle's rate, locked when you book. No surge — busy hours are handled by bringing drivers in, not raising prices.", how: "Rate card per city × vehicle · driver incentives at peaks" },
  { Icon: MapPin, title: "Live tracking", body: "The driver app shares its location every few seconds, so you and the receiver see the vehicle move and the time update.", how: "GPS every 4 s over WebSockets · Redis for live positions" },
  { Icon: KeyRound, title: "Proof at both ends", body: "A one-time code at pickup and at drop, plus a photo — so goods only change hands with the right people.", how: "OTP + photo + GPS check at each stop" },
  { Icon: BatteryCharging, title: "Battery-aware dispatch", body: "An electric vehicle is only offered trips its charge can finish, with swap stations on the way for long days.", how: "Range check per trip · swap-station routing" },
] as const;

export function UnderTheHood() {
  return (
    <Section id="technology" eyebrow="Technology" title="What happens after you tap Book" intro="Six pieces of our platform, and what each one does for you.">
      <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {TECH.map(({ Icon, title, body, how }) => (
          <li key={title} className="flex flex-col gap-3 rounded-md border border-line bg-surface p-6">
            <Icon aria-hidden="true" className="text-primary" size={24} />
            <h3 className="text-h3">{title}</h3>
            <p className="text-body text-text-muted">{body}</p>
            <p className="mt-auto rounded-sm bg-page px-3 py-2 font-mono text-label text-text">{how}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
