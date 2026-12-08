import { BadgeCheck, BatteryCharging, Bike, Boxes, Layers, MapPin, Package, PackageOpen, RotateCcw, Route, ShieldCheck, Snowflake, Truck, Wallet, Warehouse, Zap } from "lucide-react";

// The words of each section (rule 15: plain Indian English, the customer first, jargon explained where it appears).
export const SERVICES = [
  { Icon: Zap, title: "Same-day & hyperlocal", body: "Groceries, food and essentials in 30–60 minutes from dark stores, on electric two-wheelers.", kpi: "onTime" },
  { Icon: Package, title: "E-commerce last mile", body: "Next-day doorstep delivery with live tracking, OTP proof of delivery and daily cash-on-delivery settlement.", kpi: "firstAttempt" },
  { Icon: Truck, title: "Mid-mile & line-haul", body: "Scheduled van runs between your warehouse, our hubs and city spokes — every cut-off, every day.", kpi: "avgTime" },
  { Icon: RotateCcw, title: "Returns & reverse pickups", body: "Doorstep pickups with a quality check before we collect, so wrong returns never reach your warehouse.", kpi: "rto" },
  { Icon: Snowflake, title: "Pharma & cold chain", body: "Temperature-logged boxes for medicines and fresh food, with the log attached to every delivery.", kpi: "otif" },
  { Icon: Boxes, title: "B2B & bulk", body: "Store replenishment and bulk drops in the quiet morning hours, when the fleet has spare capacity.", kpi: "utilisation" },
] as const;

export const FLOW = [
  { Icon: PackageOpen, stage: "Pickup", body: "We collect from your store or warehouse; every parcel is scanned and labelled at pickup.", kpi: "delivered", detail: "Cut-offs: 11 am for same-day, 8 pm for next-day." },
  { Icon: Warehouse, stage: "Hub sorting", body: "Barcodes sort parcels by pin code into routes in minutes, not hours.", kpi: "otif", detail: "Damaged or missing items are caught here — that's the 'in full' in OTIF." },
  { Icon: Truck, stage: "Line-haul", body: "Vans move sorted parcels from the hub to neighbourhood spokes on fixed timetables.", kpi: "avgTime", detail: "The slowest leg — vans average over 2 hours, so we schedule them off-peak." },
  { Icon: Bike, stage: "Last mile", body: "Route optimisation batches nearby drops; EV riders deliver with live ETAs for customers.", kpi: "utilisation", detail: "Riders are busiest 6–9 pm; batching keeps utilisation in the 70–85% band." },
  { Icon: BadgeCheck, stage: "Proof of delivery", body: "OTP or photo at the door, cash collected and settled daily; failed drops go to returns.", kpi: "firstAttempt", detail: "Every failed first attempt means another trip — or a return to the seller (RTO)." },
] as const;

export const TECH = [
  { Icon: MapPin, title: "Live tracking", body: "You and your customers see every parcel on the map, with an ETA that updates as the rider moves." },
  { Icon: Route, title: "Route optimisation", body: "Each route is planned around traffic, delivery windows and the vehicle's range." },
  { Icon: Layers, title: "Smart batching", body: "Nearby orders are grouped into one trip, cutting kilometres and cost per delivery." },
  { Icon: ShieldCheck, title: "Proof of delivery", body: "OTP or photo for every drop, so there's never a 'not received' dispute without evidence." },
  { Icon: Wallet, title: "COD reconciliation", body: "Cash-on-delivery is counted, deposited and settled with you every day." },
  { Icon: BatteryCharging, title: "Battery-aware dispatch", body: "Electric riders are sent on routes their charge can finish, with swap stations on the way." },
] as const;
