import type { ReactNode } from "react";

// The page column (rule 4): at most 1200 wide; side padding 16 compact, 24 medium, 32 expanded+.
export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-content px-4 md:px-6 lg:px-8 ${className}`}>{children}</div>;
}

// A section (rules 4, 10, 13): its own anchor and h2; heading block then content. Sections sit 64 px apart on phones
// (32 above + 32 below) and 96 apart from expanded (48 + 48) — the space between two sections, not each side.
export function Section({ id, eyebrow, title, intro, children, tone = "page" }: {
  id: string; eyebrow?: string; title: string; intro?: string; children: ReactNode; tone?: "page" | "surface";
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`py-8 lg:py-12 ${tone === "surface" ? "bg-surface" : "bg-page"}`}>
      <Container>
        <div className="max-w-prose">
          {eyebrow && <p className="text-label font-semibold uppercase tracking-wider text-accent-text">{eyebrow}</p>}
          <h2 id={`${id}-title`} className="mt-2 text-h2">{title}</h2>
          {intro && <p className="mt-4 text-lead text-text-muted">{intro}</p>}
        </div>
        <div className="mt-8 lg:mt-12">{children}</div>
      </Container>
    </section>
  );
}

// A card (rule 5): 12 corners, a 1 px line, the subtle card shadow.
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-md border border-line bg-surface p-6 shadow-card ${className}`}>{children}</div>;
}
