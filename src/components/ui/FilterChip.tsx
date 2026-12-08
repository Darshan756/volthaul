// A choice in a filter row (period, city, vehicle). A real button with aria-pressed; 44 px tall.
export function FilterChip({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick}
      className={`min-h-target rounded-full border px-4 text-label font-semibold transition-colors ${
        selected ? "border-primary bg-primary text-white" : "border-line bg-surface text-ink hover:border-primary"}`}>
      {label}
    </button>
  );
}
