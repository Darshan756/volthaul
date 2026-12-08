import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { BRAND } from "../brand";
import { ButtonLink } from "./ui/Button";
import { Container } from "./ui/Layout";
import { Logo } from "./Logo";

export const NAV = [["Vehicles", "services"], ["How it works", "flow"], ["Our numbers", "numbers"], ["Technology", "technology"], ["For business", "quote"]] as const;

// The sticky header (rules 4, 10, 11, 13): light, with a skip link first; the menu folds into a button below expanded (840);
// the link for the section on screen is marked (aria-current) so visitors know where they are.
export function Header() {
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState<string | null>(null);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setHere(e.target.id)), { rootMargin: "-45% 0px -50% 0px" });
    NAV.forEach(([, id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  const link = (label: string, id: string, onPhone = false) => (
    <a href={`#${id}`} aria-current={here === id ? "true" : undefined} onClick={() => setOpen(false)}
      className={`inline-flex min-h-target items-center rounded-sm px-3 font-semibold ${onPhone ? "text-body" : "text-label"} ${here === id ? "text-primary" : "text-text-muted hover:text-text"}`}>{label}</a>
  );
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-surface/95 shadow-card backdrop-blur">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-sm focus:bg-surface focus:px-3 focus:py-2">Skip to content</a>
      <Container className="flex min-h-bar items-center justify-between gap-4">
        <a href="#top" className="flex min-h-target items-center rounded-sm" aria-label={`${BRAND.name} — home`}><Logo /></a>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">{NAV.map(([l, id]) => <li key={id}>{link(l, id)}</li>)}</ul>
        </nav>
        <div className="flex items-center gap-2">
          <ButtonLink href="#book" className="hidden md:inline-flex">Book a vehicle</ButtonLink>
          <button type="button" className="grid grid-cols-1 min-h-target min-w-target place-items-center rounded-sm text-text lg:hidden" aria-expanded={open} aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((v) => !v)}>
            {open ? <X aria-hidden="true" size={24} /> : <Menu aria-hidden="true" size={24} />}
          </button>
        </div>
      </Container>
      {open && (
        <nav id="mobile-menu" aria-label="Main" className="border-t border-line bg-surface lg:hidden">
          <Container className="flex flex-col py-2">
            {NAV.map(([l, id]) => <span key={id}>{link(l, id, true)}</span>)}
            <ButtonLink href="#book" onClick={() => setOpen(false)} className="my-2 md:hidden">Book a vehicle</ButtonLink>
          </Container>
        </nav>
      )}
    </header>
  );
}
