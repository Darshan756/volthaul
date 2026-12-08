import { BLOCKS, BUILDINGS, SPAN, STREET, placeAt, tripRoute } from "./cityLayout";
import { colors } from "../../theme/tokens";

// The same city and trip as a flat picture, for devices without WebGL and while the 3D loads (no layout jump).
export function CityFallback({ from = "Peenya", to = "Koramangala" }: { from?: string; to?: string }) {
  const R = SPAN * STREET + STREET / 2, route = tripRoute(from, to), a = placeAt(from), b = placeAt(to);
  return (
    <svg aria-hidden="true" viewBox={`${-R} ${-R} ${R * 2} ${R * 2}`} className="h-full w-full" preserveAspectRatio="xMidYMid slice">
      <rect x={-R} y={-R} width={R * 2} height={R * 2} fill={colors.map.ground} />
      {BLOCKS.map((k, i) => <rect key={i} x={k.x - STREET / 2 + 0.18} y={k.z - STREET / 2 + 0.18} width={STREET - 0.36} height={STREET - 0.36} rx={0.1} fill={k.park ? colors.map.park : colors.map.block} />)}
      {BUILDINGS.map((k, i) => <rect key={i} x={k.x - k.w / 2} y={k.z - k.d / 2} width={k.w} height={k.d} rx={0.06} fill={k.h > 1.4 ? colors.map.buildingTall : colors.map.building} stroke={colors.line} strokeWidth={0.03} />)}
      <polyline points={route.map((p) => p.join(",")).join(" ")} fill="none" stroke={colors.primary.DEFAULT} strokeWidth={0.26} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={a[0]} cy={a[1]} r={0.35} fill={colors.primary.DEFAULT} stroke={colors.white} strokeWidth={0.1} />
      <circle cx={b[0]} cy={b[1]} r={0.35} fill={colors.accent.text} stroke={colors.white} strokeWidth={0.1} />
    </svg>
  );
}
