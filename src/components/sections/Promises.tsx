import { Gauge, IndianRupee, Leaf } from "lucide-react";
import { BRAND } from "../../brand";
import { Container } from "../ui/Layout";

// What makes the service different (rule 10: three points, each with a proof to check).
const PROMISES = [
  { Icon: IndianRupee, title: "Fixed price before you book", body: "Base fare + distance, shown before you confirm. No surge at peak hours, and waiting charges are listed upfront.", link: ["See a price", "#book"] },
  { Icon: Leaf, title: "Electric, so it costs less", body: "Electric vehicles cost far less per km than petrol or diesel. That saving is what keeps your price fixed — with quieter streets and less CO₂ as a bonus.", link: ["Distance on electric", "#numbers"] },
  { Icon: Gauge, title: "Our numbers, in the open", body: "On-time rate, delivery time and how busy our fleet is — the same numbers our operations team watches, updated for you.", link: ["Open the dashboard", "#numbers"] },
] as const;

export function Promises() {
  return (
    <section aria-labelledby="why-title" className="bg-page py-16 lg:py-24">
      <Container>
        <h2 id="why-title" className="max-w-prose text-h2">Why businesses and families choose {BRAND.short}</h2>
        <ul className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:mt-12">
          {PROMISES.map(({ Icon, title, body, link }) => (
            <li key={title} className="flex flex-col gap-3 rounded-md border border-line bg-surface p-6 shadow-card">
              <span className="grid grid-cols-1 h-12 w-12 place-items-center rounded-sm bg-accent-soft text-accent-text"><Icon aria-hidden="true" size={24} /></span>
              <h3 className="text-h3">{title}</h3>
              <p className="text-body text-text-muted">{body}</p>
              <a href={link[1]} className="mt-auto inline-flex min-h-target items-center self-start rounded-sm font-semibold text-primary underline-offset-4 hover:underline">{link[0]} →</a>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
