import { Header } from "./components/Header";
import { Hero } from "./components/hero/Hero";
import { Footer } from "./components/Footer";
import { Section } from "./components/ui/Layout";

export default function App() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        {/* the next steps fill these in */}
        <Section id="services" eyebrow="Services" title="Services" intro="Coming next." tone="surface"><div /></Section>
        <Section id="flow" eyebrow="How it works" title="How a delivery flows" intro="Coming next."><div /></Section>
        <Section id="numbers" eyebrow="Our numbers" title="Logistics KPIs" intro="Coming next." tone="surface"><div /></Section>
        <Section id="technology" eyebrow="Technology" title="Technology" intro="Coming next."><div /></Section>
        <Section id="quote" eyebrow="Get a quote" title="Get a quote" intro="Coming next." tone="surface"><div /></Section>
      </main>
      <Footer />
    </>
  );
}
