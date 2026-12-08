import { BUILDINGS, DROPS, HUB, ROUTES, SPAN, STREET } from "./cityLayout";
import { colors } from "../../theme/tokens";

// The same city as a flat picture, for devices without WebGL and while the 3D loads (no layout jump).
export function CityFallback() {
  const R = SPAN * STREET + STREET / 2;
  return (
    <svg aria-hidden="true" viewBox={`${-R} ${-R} ${R * 2} ${R * 2}`} className="h-full w-full" preserveAspectRatio="xMidYMid slice">
      <rect x={-R} y={-R} width={R * 2} height={R * 2} fill={colors.ink.DEFAULT} />
      {Array.from({ length: SPAN * 2 + 1 }, (_, k) => (k - SPAN) * STREET).map((v) => (
        <g key={v} stroke={colors.ink.line} strokeWidth={0.28}>
          <line x1={v} y1={-R} x2={v} y2={R} /><line x1={-R} y1={v} x2={R} y2={v} />
        </g>
      ))}
      {BUILDINGS.map((b, i) => <rect key={i} x={b.x - b.w / 2} y={b.z - b.d / 2} width={b.w} height={b.d} rx={0.08} fill={b.h > 2.2 ? colors.city.buildingTall : colors.city.building} />)}
      {ROUTES.map((r, i) => <polyline key={i} points={r.map((p) => p.join(",")).join(" ")} fill="none" stroke={colors.accent.DEFAULT} strokeWidth={0.12} strokeDasharray="0.4 0.3" />)}
      <rect x={HUB[0] - 0.75} y={HUB[1] - 0.55} width={1.5} height={1.1} rx={0.12} fill={colors.primary.DEFAULT} />
      {DROPS.map(([x, z], i) => <circle key={i} cx={x} cy={z} r={0.25} fill={colors.accent.DEFAULT} />)}
    </svg>
  );
}
