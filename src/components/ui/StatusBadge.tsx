import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

// A KPI's status against its target (rules 3, 8, 13): never colour alone — an icon, the word, and the colour (Carbon pattern).
export type Status = "onTrack" | "atRisk" | "offTrack";
const LOOK = {
  onTrack: { cls: "bg-onTrack-soft text-onTrack", Icon: CheckCircle2, word: "On track" },
  atRisk: { cls: "bg-atRisk-soft text-atRisk", Icon: AlertTriangle, word: "At risk" },
  offTrack: { cls: "bg-offTrack-soft text-offTrack", Icon: XCircle, word: "Off track" },
} as const;
export function StatusBadge({ status }: { status: Status }) {
  const { cls, Icon, word } = LOOK[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-label font-semibold ${cls}`}>
      <Icon aria-hidden="true" size={16} strokeWidth={2} />{word}
    </span>
  );
}
