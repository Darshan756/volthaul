import { useRef, useState, type FormEvent, type ReactElement } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { CITIES } from "../data/sample";
import { Button } from "./ui/Button";

// Get a quote (rule 16): labels above, helper text below, the right keyboards; on submit each error sits under its field AND
// an error summary at the top links to each one (GOV.UK pattern); errors use the field's words and say how to fix it. A demo:
// nothing is sent anywhere.
type Fields = { name: string; company: string; phone: string; email: string; city: string; volume: string };
const EMPTY: Fields = { name: "", company: "", phone: "", email: "", city: "", volume: "" };
const VOLUMES = ["Under 1,000", "1,000–10,000", "10,000–1,00,000", "Over 1,00,000"];

function check(v: Fields) {
  const e: Partial<Record<keyof Fields, string>> = {};
  if (v.name.trim().length < 2) e.name = "Enter your name";
  if (!v.company.trim()) e.company = "Enter your company's name";
  if (!/^[6-9]\d{9}$/.test(v.phone.replace(/\D/g, "").slice(-10)) || v.phone.replace(/\D/g, "").length < 10) e.phone = "Enter a 10-digit mobile number, like 98450 12345";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = "Enter an email address in the right format, like name@company.com";
  if (!v.city) e.city = "Choose a city";
  if (!v.volume) e.volume = "Choose roughly how many parcels you send a month";
  return e;
}

export function QuoteForm() {
  const [v, setV] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [sent, setSent] = useState(false);
  const summary = useRef<HTMLDivElement>(null);
  const set = (k: keyof Fields) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = check(v);
    setErrors(found);
    if (Object.keys(found).length) { requestAnimationFrame(() => summary.current?.focus()); return; }
    setSent(true);
  };
  if (sent) return (
    <div role="status" className="flex items-start gap-3 rounded-md border border-onTrack bg-onTrack-soft p-6">
      <CheckCircle2 aria-hidden="true" className="mt-1 shrink-0 text-onTrack" size={24} />
      <div><p className="text-h3">Thanks, {v.name.split(" ")[0]} — we'll call you within one working day.</p>
        <p className="mt-2 text-body text-text-muted">This is a demo, so nothing was sent. In the real service your quote request would go to our sales team.</p></div>
    </div>
  );
  const field = (k: keyof Fields, label: string, input: ReactElement, helper?: string) => (
    <div className="flex flex-col gap-1">
      <label htmlFor={`q-${k}`} className="text-label font-semibold">{label}</label>
      {input}
      {helper && !errors[k] && <p id={`q-${k}-help`} className="text-label text-text-muted">{helper}</p>}
      {errors[k] && <p id={`q-${k}-error`} className="flex items-center gap-1 text-label font-semibold text-offTrack"><AlertCircle aria-hidden="true" size={16} />{errors[k]}</p>}
    </div>
  );
  const box = (k: keyof Fields) => `min-h-target w-full rounded-sm border bg-surface px-3 text-body ${errors[k] ? "border-offTrack border-2" : "border-control"}`;
  const described = (k: keyof Fields, helper?: boolean) => errors[k] ? `q-${k}-error` : helper ? `q-${k}-help` : undefined;
  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-6 rounded-md border border-line bg-surface p-6 shadow-card" aria-label="Get a quote">
      {Object.keys(errors).length > 0 && (
        <div ref={summary} tabIndex={-1} role="alert" aria-labelledby="q-summary" className="rounded-sm border-2 border-offTrack p-4">
          <h3 id="q-summary" className="text-h3">There is a problem</h3>
          <ul className="mt-2 list-disc pl-6">{(Object.keys(errors) as (keyof Fields)[]).map((k) => <li key={k}><a href={`#q-${k}`} className="text-label font-semibold text-offTrack underline">{errors[k]}</a></li>)}</ul>
        </div>
      )}
      <div className="grid gap-6 md:grid-cols-2">
        {field("name", "Your name", <input id="q-name" className={box("name")} autoComplete="name" value={v.name} onChange={set("name")} aria-invalid={!!errors.name} aria-describedby={described("name")} />)}
        {field("company", "Company", <input id="q-company" className={box("company")} autoComplete="organization" value={v.company} onChange={set("company")} aria-invalid={!!errors.company} aria-describedby={described("company")} />)}
        {field("phone", "Mobile number", <input id="q-phone" className={box("phone")} type="tel" inputMode="tel" autoComplete="tel" value={v.phone} onChange={set("phone")} aria-invalid={!!errors.phone} aria-describedby={described("phone", true)} />, "We'll call you on this number")}
        {field("email", "Work email", <input id="q-email" className={box("email")} type="email" inputMode="email" autoComplete="email" value={v.email} onChange={set("email")} aria-invalid={!!errors.email} aria-describedby={described("email")} />)}
        {field("city", "City", <select id="q-city" className={box("city")} value={v.city} onChange={set("city")} aria-invalid={!!errors.city} aria-describedby={described("city")}>
          <option value="">Choose a city</option>{CITIES.map((c) => <option key={c}>{c}</option>)}<option>Another city</option></select>)}
        {field("volume", "Parcels a month", <select id="q-volume" className={box("volume")} value={v.volume} onChange={set("volume")} aria-invalid={!!errors.volume} aria-describedby={described("volume")}>
          <option value="">Choose a range</option>{VOLUMES.map((x) => <option key={x}>{x}</option>)}</select>)}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit">Get my quote</Button>
        <p className="text-label text-text-muted">A demo — nothing is sent anywhere.</p>
      </div>
    </form>
  );
}
