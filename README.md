# VoltHaul — on-demand goods transport (demo)

A one-page website for a made-up, **on-demand intra-city goods transport** service: customers book a two-wheeler,
three-wheeler or mini truck to move goods across town, and a nearby driver-partner picks up and drops. The page introduces
the service and shows its **delivery KPIs**, with filters, targets and charts.

**Live site:** https://volthaul.darshanmalli93.workers.dev · **Code:** https://github.com/Darshan756/volthaul · **Built for:** a take-home assignment (logistics homepage + KPI section)

> VoltHaul is fictional. Every figure, price, driver and booking on the site is sample data generated in the browser, and
> nothing typed into the forms is sent anywhere.

---

## What's on the page

| Section | What it shows | Why it's there |
|---|---|---|
| **Hero** | The promise ("Move anything across town. Pay the price you see."), a **fixed-fare booking card**, and a **3D map of that exact trip** | The service in one look; the 3D is connected to the UI, not decoration |
| **Why us** | Fixed price (no surge) · electric first · numbers in the open | What sets it apart from surge-priced marketplaces |
| **Vehicles** | Two-wheeler / three-wheeler / mini truck: load, space, base fare, per-km rate, arrival time | The facts someone needs to choose a vehicle |
| **How it works** | Book → driver assigned → pickup with OTP → on the way → delivered, with **the app screen for each step** in a phone frame | The customer journey, and the KPI each step moves |
| **Our numbers** | The 4 requested KPIs, 4 supporting KPIs, filters, 4 charts | The KPI section of the brief |
| **Technology** | Matching, ETAs, pricing, live tracking, proof of delivery, battery-aware dispatch — with the method behind each | How a platform like this actually works |
| **For business** | Business-account benefits + an enquiry form with full validation | The B2B side most transport platforms earn from |

## The KPIs

The four the brief asks for come first and largest. Each tile shows the value, the change against the previous period of the
same length, the target, an on-track / at-risk / off-track status (icon + word, never colour alone) and, behind ⓘ, the formula.

| KPI | Formula | Target | Why it matters |
|---|---|---|---|
| **Deliveries completed** | Trips dropped with the drop OTP entered (cancelled bookings excluded) | +5% vs the previous period | Volume — the business is growing or it isn't |
| **On-time delivery rate** | Trips dropped by the time shown at booking ÷ completed trips | ≥ 95% | The promise the customer actually feels |
| **Average delivery time** | Mean of (dropped − booked): wait for driver + loading + drive + unloading | ≤ 60 min (mini truck ≤ 90) | Speed; mini trucks are slower by nature, so their target differs |
| **Fleet utilisation** | Driver hours on a trip ÷ driver hours online | 60–75% (a band, not "higher is better") | Too low: drivers earn too little and leave. Too high: no slack, customers wait |
| Time to assign a driver | Booking → a driver accepting | ≤ 60 s | The first thing a customer feels; the top cause of cancellations |
| Cancellation rate | Cancelled bookings ÷ all bookings | ≤ 8% | Lost revenue and wasted driver trips |
| Driver earnings per hour | Fares after 20% commission ÷ hours online | ≥ ₹150 | A two-sided marketplace only works if drivers stay |
| Distance on electric | EV km ÷ all trip km | ≥ 85% | Running cost and CO₂ (shown in tonnes avoided) |

Charts answer one question each: **trips per day** (weekend peaks), **on-time by hour** (the 6–9 pm dip against the 95%
target), **why bookings get cancelled** (slow driver arrival tops it), and **utilisation by day × hour** (busy evenings,
spare morning capacity — which is where cheaper business rates come from). Every chart has a written summary and a
**Show as table** alternative.

### The sample data

`src/data/sample.ts` generates **90 days × 3 cities × 3 vehicle types** from a fixed seed, so every visit shows the same
numbers. It's shaped like real Indian city transport: ~10% growth over the quarter, busier weekends, an evening peak that
strains on-time and driver assignment, two-wheelers fastest and mini trucks slowest, about half the mini trucks electric.
The KPI maths in `src/data/kpis.ts` works from raw counts (completed trips, seconds, hours, km, fares), exactly as it would
from a real trips table — so **swapping in a real API means replacing one module**:

```
GET /api/trips/daily?from=2026-09-09&to=2026-12-07&city=Bengaluru&vehicle=3W%20EV
→ [{ date, city, vehicle, bookings, completed, onTime, minutesTotal, assignSecondsTotal,
     onlineHours, tripHours, km, evKm, fares, cancelled: { reason: count } }]
```

In production those daily rows would come from a warehouse table aggregated from trip events (booked → accepted →
picked up → dropped), refreshed every few minutes.

## Tech

- **Vite 6 + React 19 + TypeScript** — a static site; no backend needed for the brief
- **Tailwind CSS 3** with the theme **replaced** (not extended) by design tokens in `src/theme/tokens.ts`, so only the design
  system's colours, type sizes, spacing and breakpoints exist
- **three.js + React Three Fiber** for the 3D map — instanced buildings and traffic (one draw call each), loaded lazily; the
  camera fits the chosen trip on any screen shape
- **Recharts** for charts, loaded lazily with the dashboard
- **Lucide** icons · **IBM Plex Sans / Plex Mono** (Mono for figures, like a dispatch screen)
- **Vitest + Testing Library** — 28 tests

## Design rules followed

A small design system written before any screen (20 rule groups), researched against Material 3, Apple HIG, IBM Carbon,
GOV.UK, Atlassian and WCAG 2.2:

- **Colour:** light theme, one action colour (route blue), orange only for routes and highlights; every text colour ≥ 4.5:1,
  control borders ≥ 3:1; status never by colour alone
- **Type:** fluid sizes (`clamp`, in rem so zoom works), body 16 px, nothing to read under 14 px, reading width ≤ 66 characters
- **Layout:** 8 px spacing steps; Material 3 window sizes (600 / 840 / 1200); works from 320 px phones to wide screens
- **Accessibility:** skip link, landmarks, one h1, a visible two-colour focus ring, 44 px targets (48 px main buttons on
  phones), real radio groups and labels, a GOV.UK-style error summary, charts with text summaries and tables, live regions
  for changing figures, the 3D hidden from screen readers (the booking card carries the same facts)
- **Motion & speed:** reduced motion respected (the 3D goes still), the 3D pauses off-screen and falls back to a flat SVG
  of the same trip without WebGL; charts and 3D load after the page (~88 kB gzipped first load)

Some of these are checked automatically in `src/test/rules.test.ts`: no hard-coded colours outside the tokens, no
arbitrary Tailwind values, contrast ratios, breakpoints and target sizes.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 28 tests
npm run build      # static files in dist/
```

## Project layout

```
src/
  brand.ts                  name, headline, tagline — one place
  theme/tokens.ts           the design tokens (read by Tailwind and the 3D scene)
  data/sample.ts            seeded sample trips
  data/kpis.ts              KPI maths, targets, status, chart series
  data/fares.ts             places and the fixed-fare estimate
  components/ui/            Button, Section/Card, KpiTile, StatusBadge, FilterChip, FilterBar
  components/hero/          Hero, CityMap, CityScene (3D), CityFallback (SVG), cityLayout
  components/sections/      Promises, Vehicles, HowItWorks, Dashboard, UnderTheHood, ForBusiness
  components/               Header, Footer, BookingCard, Charts, QuoteForm
  test/                     rules, components, data, page
```

## With more time

A real trips API and sign-in for the business dashboard; real map tiles (OSRM / Mapbox) under the 3D layer; an end-to-end
pass in real browsers (Playwright + axe); per-city pages for search.
