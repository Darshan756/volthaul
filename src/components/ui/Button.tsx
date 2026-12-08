import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

// One button for the site (rule 8). primary = the one main action per section; secondary = outline; text = a quiet link.
// Main buttons are 48 px tall on phones and 44 from medium screens up (rules 8, 13); the label never wraps under its icon.
type Kind = "primary" | "secondary" | "text";
const LOOK: Record<Kind, string> = {
  primary: "bg-primary text-white hover:bg-primary-hover",
  secondary: "bg-surface text-text border border-control hover:border-primary hover:text-primary",
  text: "text-primary underline-offset-4 hover:underline",
};
const BASE = "inline-flex items-center justify-center gap-2 rounded-sm px-6 text-body font-semibold transition-colors min-h-main md:min-h-target disabled:opacity-50";

type Common = { kind?: Kind; children: ReactNode; className?: string };
export function Button({ kind = "primary", children, className = "", ...rest }: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={`${BASE} ${LOOK[kind]} ${className}`} {...rest}>{children}</button>;
}
export function ButtonLink({ kind = "primary", children, className = "", ...rest }: Common & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a className={`${BASE} ${LOOK[kind]} ${className}`} {...rest}>{children}</a>;
}
