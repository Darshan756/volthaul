import { BRAND } from "../brand";
import { Container } from "./ui/Layout";
import { Logo } from "./Logo";
import { NAV } from "./Header";

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <Container className="grid gap-8 py-12 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-3 text-label text-text-muted">{BRAND.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid gap-1">
            {NAV.map(([l, id]) => (
              <li key={id}><a href={`#${id}`} className="inline-flex min-h-target items-center rounded-sm text-label text-text-muted hover:text-text">{l}</a></li>
            ))}
          </ul>
        </nav>
        <p className="text-label text-text-muted">
          A demo website built for a take-home assignment. {BRAND.name} is a made-up company: every figure, price, driver and booking on this page is sample data, and nothing you enter is sent anywhere.
        </p>
      </Container>
    </footer>
  );
}
