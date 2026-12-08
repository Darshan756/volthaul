import { useId, useState, type FormEvent } from "react";
import { ArrowUpDown, Bike, CheckCircle2, Container as TruckBig, Leaf, Truck } from "lucide-react";
import { PLACES, VEHICLE_INFO, estimate } from "../data/fares";
import { VEHICLES, type Vehicle } from "../data/sample";
import { Button } from "./ui/Button";

// The hero's booking card (rules 8, 13, 16): pickup, drop, vehicle → a fixed fare, worked out on the page as you choose and
// announced politely to screen readers. Labels above fields; the vehicle choice is a real radio group (arrow keys work).
// A demo: "Book now" sends nothing.
export const VEHICLE_ICON = { "2W EV": Bike, "3W EV": Truck, "Mini truck": TruckBig } as const;

export type Trip = { from: string; to: string; vehicle: Vehicle };
export const START_TRIP: Trip = { from: "Peenya", to: "Koramangala", vehicle: "3W EV" };

// controlled by the hero (so the 3D map draws the same trip), or on its own when used alone
export function BookingCard({ trip, onTrip }: { trip?: Trip; onTrip?: (t: Trip) => void }) {
  const [own, setOwn] = useState<Trip>(START_TRIP);
  const { from, to, vehicle } = trip ?? own;
  const update = (t: Partial<Trip>) => { const next = { from, to, vehicle, ...t }; (onTrip ?? setOwn)(next); };
  const setFrom = (v: string) => update({ from: v }), setTo = (v: string) => update({ to: v }), setVehicle = (v: Vehicle) => update({ vehicle: v });
  const [booked, setBooked] = useState(false);
  const id = useId();
  const e = estimate(from, to, vehicle);
  const submit = (ev: FormEvent) => { ev.preventDefault(); if (e) setBooked(true); };
  const select = "min-h-target w-full rounded-sm border border-control bg-surface px-3 text-body";
  return (
    <form id="book" onSubmit={submit} aria-labelledby={`${id}-t`} className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-6 shadow-raised">
      <h2 id={`${id}-t`} className="text-h3">Get a fixed price</h2>
      <div className="grid grid-cols-1 items-end gap-3">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2"><span aria-hidden="true" className="grid grid-cols-1 h-6 w-6 place-items-center rounded-full bg-primary text-label font-semibold text-white">A</span><label htmlFor={`${id}-from`} className="text-label font-semibold">Pickup</label></div>
          <select id={`${id}-from`} className={select} value={from} onChange={(x) => { setFrom(x.target.value); setBooked(false); }}>
            {PLACES.map((p) => <option key={p.name}>{p.name}</option>)}
          </select>
        </div>
        <button type="button" onClick={() => { update({ from: to, to: from }); setBooked(false); }} aria-label="Swap pickup and drop"
          className="mx-auto -my-2 grid grid-cols-1 min-h-target min-w-target place-items-center rounded-full border border-control bg-surface text-text-muted hover:text-primary">
          <ArrowUpDown aria-hidden="true" size={20} />
        </button>
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2"><span aria-hidden="true" className="grid grid-cols-1 h-6 w-6 place-items-center rounded-full bg-accent-text text-label font-semibold text-white">B</span><label htmlFor={`${id}-to`} className="text-label font-semibold">Drop</label></div>
          <select id={`${id}-to`} className={select} value={to} onChange={(x) => { setTo(x.target.value); setBooked(false); }}
            aria-invalid={from === to} aria-describedby={from === to ? `${id}-same` : undefined}>
            {PLACES.map((p) => <option key={p.name}>{p.name}</option>)}
          </select>
          {from === to && <p id={`${id}-same`} className="text-label font-semibold text-offTrack">Choose a drop that's different from the pickup</p>}
        </div>
      </div>
      <fieldset>
        <legend className="text-label font-semibold">Vehicle</legend>
        <div className="mt-1 grid grid-cols-3 gap-2">
          {VEHICLES.map((v) => {
            const Icon = VEHICLE_ICON[v], on = v === vehicle;
            return (
              <label key={v} className={`flex min-h-target min-w-0 cursor-pointer flex-col items-center gap-1 rounded-sm border p-2 text-center focus-within:border-primary ${on ? "border-2 border-primary bg-primary-soft text-primary" : "border-control text-text hover:border-primary"}`}>
                <input type="radio" name={`${id}-v`} value={v} checked={on} onChange={() => { setVehicle(v); setBooked(false); }} className="sr-only" />
                <Icon aria-hidden="true" size={24} />
                <span className="text-label font-semibold">{VEHICLE_INFO[v].short}</span>
                <span className="text-label text-text-muted">{VEHICLE_INFO[v].carries}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <div aria-live="polite" className="rounded-md bg-page p-4">
        {e ? (
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-label text-text-muted">Fixed fare · no surge</p>
              <p className="font-mono text-kpi tabular">₹{e.fare}</p>
            </div>
            <ul className="text-label text-text-muted">
              <li><span className="font-mono tabular text-text">{e.roadKm} km</span> · about <span className="font-mono tabular text-text">{e.driveMin} min</span> drive</li>
              <li>Driver arrives in about <span className="font-mono tabular text-text">{e.arriveMin} min</span></li>
              {e.ev && <li className="inline-flex items-center gap-1 font-semibold text-onTrack"><Leaf aria-hidden="true" size={16} />Electric vehicle</li>}
            </ul>
          </div>
        ) : <p className="text-label text-text-muted">Choose a pickup and a drop to see the price.</p>}
      </div>
      {booked ? (
        <p role="status" className="flex items-start gap-2 rounded-sm border border-onTrack bg-onTrack-soft p-3 text-label">
          <CheckCircle2 aria-hidden="true" className="mt-px shrink-0 text-onTrack" size={20} />
          This is a demo, so nothing was booked. In the app, a nearby driver-partner would accept in about a minute.
        </p>
      ) : <Button type="submit" disabled={!e} className="w-full">Book now · ₹{e?.fare ?? "—"}</Button>}
    </form>
  );
}
