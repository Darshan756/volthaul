import { BRAND } from "../brand";
import { Container } from "./ui/Layout";

export function Footer() {
  return (
    <footer className="bg-ink text-white">
      <Container className="grid gap-8 py-12 sm:grid-cols-3">
        <div>
          <p className="text-h3">{BRAND.name}</p>
          <p className="mt-2 text-label text-white/70">{BRAND.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid gap-1 text-label">
            {[["Services", "#services"], ["How it works", "#flow"], ["Our numbers", "#numbers"], ["Get a quote", "#quote"]].map(([l, h]) => (
              <li key={h}><a href={h} className="inline-flex min-h-target items-center text-white/85 hover:text-white">{l}</a></li>
            ))}
          </ul>
        </nav>
        <p className="text-label text-white/70">
          A demo website built for a take-home assignment. {BRAND.name} is a made-up company; every figure on this page is sample data.
        </p>
      </Container>
    </footer>
  );
}
