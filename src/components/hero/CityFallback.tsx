import { BLOCKS, BUILDINGS, EX, EZ, STREET, placeAt, tripRoute } from "./cityLayout";
import { colors } from "../../theme/tokens";

// The same city and trip as a flat picture, for devices without WebGL and while the 3D loads (no layout jump):
// the route with a white casing, and the A (pickup) and B (drop) pins.
export function CityFallback({ from = "Peenya", to = "Koramangala" }: { from?: string; to?: string }) {
  const route = tripRoute(from, to), a = placeAt(from), b = placeAt(to);
  const pts = route.map((p) => p.join(",")).join(" ");
  const pin = (p: number[], letter: string, fill: string) => (
    <g transform={`translate(${p[0]} ${p[1]})`}>
      <circle r={0.62} fill={fill} stroke={colors.white} strokeWidth={0.14} />
      <text y={0.24} textAnchor="middle" fontSize={0.7} fontWeight={700} fill={colors.white} fontFamily="IBM Plex Sans, sans-serif">{letter}</text>
    </g>
  );
  return (
    <svg aria-hidden="true" viewBox={`${-EX} ${-EZ} ${EX * 2} ${EZ * 2}`} className="h-full w-full" preserveAspectRatio="xMidYMid slice">
      <rect x={-EX} y={-EZ} width={EX * 2} height={EZ * 2} fill={colors.map.ground} />
      {BLOCKS.map((k, i) => <rect key={i} x={k.x - STREET / 2 + 0.18} y={k.z - STREET / 2 + 0.18} width={STREET - 0.36} height={STREET - 0.36} rx={0.12} fill={k.park ? colors.map.park : colors.map.block} />)}
      {BUILDINGS.map((k, i) => <rect key={i} x={k.x - k.w / 2} y={k.z - k.d / 2} width={k.w} height={k.d} rx={0.06} fill={colors.map.building} stroke={colors.line} strokeWidth={0.03} />)}
      <polyline points={pts} fill="none" stroke={colors.white} strokeWidth={0.5} strokeLinejoin="round" strokeLinecap="round" />
      <polyline points={pts} fill="none" stroke={colors.primary.DEFAULT} strokeWidth={0.3} strokeLinejoin="round" strokeLinecap="round" />
      {pin(a, "A", colors.primary.DEFAULT)}
      {pin(b, "B", colors.accent.text)}
    </svg>
  );
}
