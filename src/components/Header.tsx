import { useState } from "react";
import { BRAND } from "../brand";
import { ButtonLink } from "./ui/Button";
import { Container } from "./ui/Layout";
import { colors } from "../theme/tokens";

const LINKS = [["Services", "#services"], ["How it works", "#flow"], ["Our numbers", "#numbers"], ["Technology", "#technology"]] as const;

// Sticky header on the ink colour. Phones: the menu folds into a button (aria-expanded) so nothing scrolls sideways.
export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-ink-line bg-ink text-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:rounded-sm focus:bg-white focus:px-3 focus:py-2 focus:text-ink">Skip to content</a>
      <Container className="flex min-h-bar items-center justify-between gap-4 py-2">
        <a href="#top" className="flex min-h-target items-center gap-2 text-h3 font-bold" aria-label={`${BRAND.name} — home`}>
          <svg aria-hidden="true" viewBox="0 0 32 32" className="h-8 w-8"><rect width="32" height="32" rx="8" fill={colors.primary.DEFAULT} /><path d="M7 20h12l6-8" stroke={colors.accent.DEFAULT} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /><circle cx="25" cy="12" r="2.5" fill={colors.white} /></svg>
          <span>{BRAND.short}</span>
        </a>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {LINKS.map(([l, h]) => <li key={h}><a href={h} className="inline-flex min-h-target items-center rounded-sm px-3 text-label font-semibold text-white/85 hover:text-white">{l}</a></li>)}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <ButtonLink href="#quote" className="hidden sm:inline-flex">Get a quote</ButtonLink>
          <button type="button" className="grid min-h-target min-w-target place-items-center rounded-sm lg:hidden" aria-expanded={open} aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((v) => !v)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </Container>
      {open && (
        <nav id="mobile-menu" aria-label="Main" className="border-t border-ink-line lg:hidden">
          <Container className="flex flex-col py-2">
            {LINKS.map(([l, h]) => <a key={h} href={h} onClick={() => setOpen(false)} className="flex min-h-target items-center text-body font-semibold">{l}</a>)}
            <ButtonLink href="#quote" onClick={() => setOpen(false)} className="my-2 sm:hidden">Get a quote</ButtonLink>
          </Container>
        </nav>
      )}
    </header>
  );
}
