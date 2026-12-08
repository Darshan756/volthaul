import { useState } from "react";
import { Bike, Camera, CheckCircle2, KeyRound, Navigation, Radar, Star } from "lucide-react";
import { colors } from "../../theme/tokens";
import { Section } from "../ui/Layout";

// How a trip works (rules 8, 10, 13): five steps on the left; the customer's phone on the right shows that step's screen —
// a glimpse of the app. Steps are buttons (aria-pressed); the phone is a live region, so the change is announced.
const STEPS = [
  { Icon: Radar, title: "Book", body: "Choose pickup, drop and vehicle. The price is fixed before you confirm.", measure: "Cancellation rate" },
  { Icon: Bike, title: "Driver assigned", body: "The nearest suitable driver-partner accepts — usually within a minute.", measure: "Time to assign a driver" },
  { Icon: KeyRound, title: "Pickup with OTP", body: "The driver arrives, loads, and you share a one-time code so the right person takes your goods.", measure: "On-time delivery rate" },
  { Icon: Navigation, title: "On the way", body: "Track it live; the receiver gets the same link and an updated arrival time.", measure: "Average delivery time" },
  { Icon: CheckCircle2, title: "Delivered", body: "The receiver gives the drop OTP, the driver takes a photo, you pay by UPI, card or cash.", measure: "Deliveries completed" },
] as const;

function MiniMap({ step }: { step: number }) {
  const along = [0, 0.05, 0.15, 0.6, 1][step];
  const x = 40 + along * 200, y = 150 - along * 90;
  return (
    <svg viewBox="0 0 280 200" className="h-full w-full" aria-hidden="true">
      <rect width="280" height="200" fill={colors.map.block} />
      {[30, 80, 130, 180].map((v) => <rect key={`h${v}`} x="0" y={v} width="280" height="6" fill={colors.map.ground} />)}
      {[50, 120, 190, 250].map((v) => <rect key={`v${v}`} x={v} y="0" width="6" height="200" fill={colors.map.ground} />)}
      <path d="M40 150 L120 150 L120 100 L190 100 L190 60 L240 60" stroke={colors.primary.DEFAULT} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="40" cy="150" r="8" fill={colors.primary.DEFAULT} stroke={colors.white} strokeWidth="2" />
      <circle cx="240" cy="60" r="8" fill={colors.accent.text} stroke={colors.white} strokeWidth="2" />
      {step >= 1 && <circle cx={x} cy={y} r="7" fill={colors.accent.DEFAULT} stroke={colors.white} strokeWidth="2" />}
    </svg>
  );
}

function Screen({ step }: { step: number }) {
  const row = "flex items-center justify-between gap-2 text-label";
  const screens = [
    <div className="flex flex-col items-center gap-3 py-6 text-center"><Radar aria-hidden="true" size={40} className="text-primary" />
      <p className="text-h3">Finding a driver near Peenya…</p><p className="text-label text-text-muted">Three-wheeler · fixed fare <span className="font-mono">₹524</span></p></div>,
    <div className="flex flex-col gap-3"><p className="text-label font-semibold text-onTrack">Driver assigned in 34 s</p>
      <div className="flex items-center gap-3 rounded-sm border border-line p-3"><span className="grid grid-cols-1 h-11 w-11 place-items-center rounded-full bg-primary-soft font-semibold text-primary">RK</span>
        <div><p className="font-semibold">Ravi K. <span className="inline-flex items-center gap-1 text-label text-text-muted"><Star aria-hidden="true" size={14} />4.8</span></p>
          <p className="font-mono text-label text-text-muted">KA 01 EV 2041</p></div></div>
      <p className={row}><span className="text-text-muted">Arriving in</span><span className="font-mono font-semibold">6 min</span></p></div>,
    <div className="flex flex-col items-center gap-3 py-4 text-center"><p className="text-label text-text-muted">Share this code with Ravi at pickup</p>
      <p className="font-mono text-kpi tracking-widest">4 8 2 1</p><p className="text-label text-text-muted">He can't start the trip without it.</p></div>,
    <div className="flex flex-col gap-2"><p className={row}><span className="font-semibold">On the way to Koramangala</span><span className="font-mono font-semibold text-primary">18 min</span></p>
      <p className="text-label text-text-muted">The receiver has the live link too.</p></div>,
    <div className="flex flex-col gap-2"><p className="flex items-center gap-2 font-semibold text-onTrack"><CheckCircle2 aria-hidden="true" size={20} />Delivered at 6:42 pm</p>
      <p className={row}><span className="text-text-muted">Drop OTP</span><span>Verified</span></p>
      <p className={row}><span className="text-text-muted">Photo proof</span><span className="inline-flex items-center gap-1"><Camera aria-hidden="true" size={14} />Saved</span></p>
      <p className={row}><span className="text-text-muted">Paid by UPI</span><span className="font-mono">₹524</span></p></div>,
  ];
  return screens[step];
}

export function HowItWorks() {
  const [step, setStep] = useState(1);
  return (
    <Section id="flow" eyebrow="How it works" title="From booking to drop, in five steps" intro="Pick a step to see what the customer sees in the app — and the number we watch at that moment.">
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2">
        <ol className="flex flex-col gap-2">
          {STEPS.map(({ Icon, title, body, measure }, i) => (
            <li key={title}>
              <button type="button" aria-pressed={i === step} onClick={() => setStep(i)}
                className={`flex w-full gap-4 rounded-md border p-4 text-left transition-colors ${i === step ? "border-primary bg-surface shadow-card" : "border-transparent hover:bg-surface"}`}>
                <span className={`grid grid-cols-1 h-11 w-11 shrink-0 place-items-center rounded-full ${i === step ? "bg-primary text-white" : "bg-primary-soft text-primary"}`}><Icon aria-hidden="true" size={20} /></span>
                <span className="flex flex-col gap-1">
                  <span className="font-mono text-label text-accent-text">Step {i + 1}</span>
                  <span className="text-h3">{title}</span>
                  {i === step && <><span className="text-body text-text-muted">{body}</span>
                    <span className="text-label"><span className="text-text-muted">We measure: </span><span className="font-semibold">{measure}</span></span></>}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className="mx-auto w-full max-w-xs rounded-lg border-8 border-text bg-text shadow-raised">
          <div aria-live="polite" aria-label="The customer's app" className="flex h-visual-lg flex-col overflow-hidden rounded-md bg-surface">
            <div className="h-1/2 shrink-0"><MiniMap step={step} /></div>
            <div className="flex flex-1 flex-col gap-3 p-4">
              <Screen step={step} />
              <ol aria-label="Trip progress" className="mt-auto flex gap-1">
                {STEPS.map((s, i) => <li key={s.title} className={`h-1 flex-1 rounded-full ${i <= step ? "bg-primary" : "bg-line"}`}><span className="sr-only">{s.title}{i <= step ? " — done" : ""}</span></li>)}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
