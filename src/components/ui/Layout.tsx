import type { ReactNode } from "react";

// The page column: 1200 wide at most, 16 px side gutter on phones, 24 from tablets, 32 on computers.
export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-content px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>;
}

// A page section: its own anchor, an eyebrow, a heading and an intro, then the content.
export function Section({ id, eyebrow, title, intro, children, tone = "page" }: {
  id: string; eyebrow?: string; title: string; intro?: string; children: ReactNode; tone?: "page" | "surface";
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`py-16 lg:py-24 ${tone === "surface" ? "bg-surface" : "bg-page"}`}>
      <Container>
        <div className="max-w-prose">
          {eyebrow && <p className="text-label font-semibold uppercase tracking-wider text-primary">{eyebrow}</p>}
          <h2 id={`${id}-title`} className="mt-2 text-h2 sm:text-h1">{title}</h2>
          {intro && <p className="mt-4 text-body text-muted">{intro}</p>}
        </div>
        <div className="mt-12">{children}</div>
      </Container>
    </section>
  );
}

// A white card with the border and soft shadow.
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-lg border border-line bg-surface p-6 shadow-card ${className}`}>{children}</div>;
}
