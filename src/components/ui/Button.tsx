import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

// One button for the whole site. Kinds: primary (the one main action), secondary (outline), onDark (on the ink hero).
// Always at least 44 px tall; links that look like buttons render as <a>.
type Kind = "primary" | "secondary" | "onDark";
const LOOK: Record<Kind, string> = {
  primary: "bg-primary text-white hover:bg-primary-hover",
  secondary: "bg-surface text-ink border border-line hover:border-primary hover:text-primary",
  onDark: "bg-transparent text-white border border-ink-line hover:border-white",
};
const BASE = "inline-flex items-center justify-center gap-2 min-h-target px-6 rounded-md text-body font-semibold transition-colors disabled:opacity-50";

type Common = { kind?: Kind; children: ReactNode; className?: string };
export function Button({ kind = "primary", children, className = "", ...rest }: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={`${BASE} ${LOOK[kind]} ${className}`} {...rest}>{children}</button>;
}
export function ButtonLink({ kind = "primary", children, className = "", ...rest }: Common & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a className={`${BASE} ${LOOK[kind]} ${className}`} {...rest}>{children}</a>;
}
