import type { ReactNode } from "react";
import { Container } from "../components/ui/Layout";

// The note at the top of each mockup: which one, and that it's for choosing (not the final site).
export function MockupFrame({ name, idea, children }: { name: string; idea: string; children: ReactNode }) {
  return (
    <>
      <div className="border-b border-accent bg-accent-soft">
        <Container className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2 text-label">
          <strong className="text-accent-text">{name}</strong><span className="text-text">{idea}</span>
          <span className="ml-auto flex gap-3">{["a", "b", "c"].map((m) => <a key={m} href={`?mockup=${m}`} className="inline-flex min-h-target items-center font-semibold text-primary">Mockup {m.toUpperCase()}</a>)}</span>
        </Container>
      </div>
      {children}
    </>
  );
}
