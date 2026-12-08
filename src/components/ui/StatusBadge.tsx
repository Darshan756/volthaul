// A KPI's status against its target — never colour alone: an icon and the word too (colour-blind safe).
export type Status = "onTrack" | "atRisk" | "offTrack";
const LOOK: Record<Status, { cls: string; icon: string; word: string }> = {
  onTrack: { cls: "bg-onTrack-soft text-onTrack", icon: "✓", word: "On track" },
  atRisk: { cls: "bg-atRisk-soft text-atRisk", icon: "!", word: "At risk" },
  offTrack: { cls: "bg-offTrack-soft text-offTrack", icon: "✕", word: "Off track" },
};
export function StatusBadge({ status }: { status: Status }) {
  const l = LOOK[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-label font-semibold ${l.cls}`}>
      <span aria-hidden="true">{l.icon}</span>{l.word}
    </span>
  );
}
