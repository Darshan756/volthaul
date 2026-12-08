import { describe, expect, it } from "vitest";
import { DATA } from "../data/sample";
import { DEFAULT_FILTER, byHour, byVehicle, cancelReasons, daily, headline, kpis } from "../data/kpis";
import { estimate } from "../data/fares";

// The sample data and KPI maths (rules 7, 17): realistic ranges for on-demand city goods transport in India, the same numbers
// every visit, filters that really change the figures.
const k = (key: string, f = DEFAULT_FILTER) => kpis(f).find((x) => x.key === key)!;
const num = (s: string) => parseFloat(s.replace(/[^\d.]/g, ""));

describe("sample data and KPIs", () => {
  it("90 days × 3 cities × 3 vehicle types, the same on every visit", () => {
    expect(DATA).toHaveLength(90 * 3 * 3);
    expect(DATA[0].date < DATA[DATA.length - 1].date).toBe(true);
  });
  it("the four asked-for KPIs come first and sit in realistic ranges", () => {
    expect(kpis(DEFAULT_FILTER).filter((x) => x.asked).map((x) => x.key)).toEqual(["delivered", "onTime", "avgTime", "utilisation"]);
    expect(num(k("delivered").value) / 30).toBeGreaterThan(15000);
    expect(num(k("onTime").value)).toBeGreaterThan(92);
    expect(num(k("onTime").value)).toBeLessThan(99);
    expect(num(k("utilisation").value)).toBeGreaterThan(50);
    expect(num(k("utilisation").value)).toBeLessThan(80);
    expect(num(k("cancel").value)).toBeGreaterThan(4);
    expect(num(k("cancel").value)).toBeLessThan(12);
    expect(num(k("assign").value)).toBeLessThan(90);
    expect(num(k("earnings").value)).toBeGreaterThan(150);          // a driver-partner must earn enough to stay
    expect(num(k("earnings").value)).toBeLessThan(300);
  });
  it("mini trucks take longer and wait longer for a driver than two-wheelers", () => {
    const v = Object.fromEntries(byVehicle(DEFAULT_FILTER).map((x) => [x.vehicle, x]));
    expect(v["Mini truck"].avgMinutes).toBeGreaterThan(v["2W EV"].avgMinutes);
    expect(num(k("assign", { ...DEFAULT_FILTER, vehicle: "Mini truck" }).value)).toBeGreaterThan(num(k("assign", { ...DEFAULT_FILTER, vehicle: "2W EV" }).value));
  });
  it("filters change the figures; each KPI has a formula and a target; the hero tells the same story", () => {
    expect(k("delivered", { ...DEFAULT_FILTER, city: "Mumbai" }).value).not.toBe(k("delivered").value);
    for (const x of kpis(DEFAULT_FILTER)) { expect(x.formula.length).toBeGreaterThan(20); expect(x.target).toBeTruthy(); }
    expect(headline()[1].value).toBe(`${k("onTime").value}%`);
  });
  it("charts: one point per day, the evening dip in on-time, cancellation reasons that add up", () => {
    expect(daily(DEFAULT_FILTER)).toHaveLength(30);
    const h = byHour(DEFAULT_FILTER), at = (s: string) => h.find((x) => x.hour === s)!.onTimePct;
    expect(at("7 pm")).toBeLessThan(at("10 am"));
    expect(cancelReasons(DEFAULT_FILTER).reduce((a, b) => a + b.pct, 0)).toBeGreaterThan(99);
  });
  it("fares: bigger vehicles cost more, longer trips cost more, no fare for the same place", () => {
    const near = estimate("Peenya", "Yeshwanthpur", "2W EV")!, far = estimate("Peenya", "Electronic City", "2W EV")!;
    expect(far.fare).toBeGreaterThan(near.fare);
    expect(estimate("Peenya", "Koramangala", "Mini truck")!.fare).toBeGreaterThan(estimate("Peenya", "Koramangala", "3W EV")!.fare);
    expect(estimate("Peenya", "Peenya", "2W EV")).toBeNull();
  });
});
