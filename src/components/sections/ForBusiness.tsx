import { BarChart3, CalendarClock, Code2, FileText, Leaf } from "lucide-react";
import { Section } from "../ui/Layout";
import { QuoteForm } from "../QuoteForm";

// For business (rules 10, 16): what a business account adds, then the enquiry form.
const PERKS = [
  { Icon: FileText, text: "One monthly GST invoice for every user in your team" },
  { Icon: CalendarClock, text: "Scheduled and recurring pickups, with lower morning rates" },
  { Icon: BarChart3, text: "Your own dashboard with the numbers on this page" },
  { Icon: Code2, text: "Book from your own systems with our API" },
  { Icon: Leaf, text: "A monthly CO₂ report for your sustainability (ESG) goals" },
] as const;

export function ForBusiness() {
  return (
    <Section id="quote" eyebrow="For business" title="Moving goods every day? Get a business account" intro="Tell us what you move and how often — we'll call you with rates within one working day." tone="surface">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
        <ul className="flex flex-col gap-4">
          {PERKS.map(({ Icon, text }) => (
            <li key={text} className="flex gap-3 text-body"><Icon aria-hidden="true" className="mt-1 shrink-0 text-primary" size={20} />{text}</li>
          ))}
        </ul>
        <div className="lg:col-span-2"><QuoteForm /></div>
      </div>
    </Section>
  );
}
