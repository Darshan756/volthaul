import { Check } from "lucide-react";

// A choice in a filter row (rules 8, 13): a real button with aria-pressed, 44 px tall, a 3:1 border; selected shows a
// check icon as well as the fill — never colour alone.
export function FilterChip({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick}
      className={`inline-flex min-h-target shrink-0 items-center gap-1 rounded-full border px-4 text-label font-semibold transition-colors ${
        selected ? "border-primary bg-primary-soft text-primary" : "border-control bg-surface text-text hover:border-primary"}`}>
      {selected && <Check aria-hidden="true" size={16} strokeWidth={2.5} />}{label}
    </button>
  );
}
