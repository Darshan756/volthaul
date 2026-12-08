import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

// Tabs (rules 8, 13): the WAI-ARIA tabs pattern — arrow keys move between tabs, Home/End jump, only the chosen tab is in
// the tab order; the tab row scrolls sideways on phones.
export function Tabs({ label, tabs }: { label: string; tabs: { name: string; content: ReactNode }[] }) {
  const [at, setAt] = useState(0);
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const go = (i: number) => { const n = (i + tabs.length) % tabs.length; setAt(n); refs.current[n]?.focus(); };
  const key = (e: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 };
    if (e.key in map) { e.preventDefault(); go(map[e.key]); }
  };
  return (
    <div>
      <div role="tablist" aria-label={label} onKeyDown={key} className="flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((t, i) => (
          <button key={t.name} ref={(el) => { refs.current[i] = el; }} role="tab" id={`${id}-t${i}`} aria-selected={i === at} aria-controls={`${id}-p${i}`}
            tabIndex={i === at ? 0 : -1} onClick={() => setAt(i)}
            className={`-mb-px min-h-target shrink-0 border-b-2 px-4 text-label font-semibold ${i === at ? "border-primary text-primary" : "border-transparent text-text-muted hover:text-text"}`}>{t.name}</button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-p${at}`} aria-labelledby={`${id}-t${at}`} tabIndex={0} className="pt-6">{tabs[at].content}</div>
    </div>
  );
}
