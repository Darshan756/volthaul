import { describe, expect, it } from "vitest";
import { DATA } from "../data/sample";
import { DEFAULT_FILTER, byHour, byVehicle, daily, failReasons, kpis } from "../data/kpis";

// The sample data and KPI maths (rules 7, 17): realistic ranges for Indian last-mile delivery, the same numbers every visit,
// filters that really change the figures.
const k = (key: string, f = DEFAULT_FILTER) => kpis(f).find((x) => x.key === key)!;
const num = (s: string) => parseFloat(s.replace(/[^\d.]/g, ""));

describe("sample data and KPIs", () => {
  it("90 days × 3 cities × 3 vehicle types, the same on every visit", () => {
    expect(DATA).toHaveLength(90 * 3 * 3);
    expect(DATA[0].date < DATA[DATA.length - 1].date).toBe(true);
  });
  it("the four asked-for KPIs come first and sit in realistic ranges", () => {
    const four = kpis(DEFAULT_FILTER).filter((x) => x.asked).map((x) => x.key);
    expect(four).toEqual(["delivered", "onTime", "avgTime", "utilisation"]);
    expect(num(k("delivered").value) / 30).toBeGreaterThan(15000);          // ~18,000 a day across 3 cities
    expect(num(k("onTime").value)).toBeGreaterThan(93);
    expect(num(k("onTime").value)).toBeLessThan(99);
    expect(num(k("utilisation").value)).toBeGreaterThan(60);
    expect(num(k("rto").value)).toBeGreaterThan(3);
    expect(num(k("rto").value)).toBeLessThan(8);
  });
  it("vans are slower and cost more per delivery than two-wheeler EVs", () => {
    const v = Object.fromEntries(byVehicle(DEFAULT_FILTER).map((x) => [x.vehicle, x]));
    expect(v["Van"].cost).toBeGreaterThan(v["2W EV"].cost);
    expect(num(k("avgTime", { ...DEFAULT_FILTER, vehicle: "Van" }).value)).toBeGreaterThan(1);   // hours for vans
    expect(k("avgTime", { ...DEFAULT_FILTER, vehicle: "Van" }).value).toMatch(/h/);
    expect(k("avgTime", { ...DEFAULT_FILTER, vehicle: "2W EV" }).value).toMatch(/min$/);
  });
  it("filters change the figures; each KPI has a formula, a target and a status", () => {
    expect(k("delivered", { ...DEFAULT_FILTER, city: "Mumbai" }).value).not.toBe(k("delivered").value);
    for (const x of kpis(DEFAULT_FILTER)) { expect(x.formula.length).toBeGreaterThan(20); expect(x.target).toBeTruthy(); }
  });
  it("charts: one point per day, the evening dip in on-time, failure reasons that add up", () => {
    expect(daily(DEFAULT_FILTER)).toHaveLength(30);
    const h = byHour(DEFAULT_FILTER), at = (s: string) => h.find((x) => x.hour === s)!.onTimePct;
    expect(at("7 pm")).toBeLessThan(at("10 am"));
    expect(failReasons(DEFAULT_FILTER).reduce((a, b) => a + b.pct, 0)).toBeGreaterThan(99);
  });
});
