import { lazy, Suspense } from "react";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { Hero } from "./components/hero/Hero";
import { Promises } from "./components/sections/Promises";
import { Vehicles } from "./components/sections/Vehicles";
import { HowItWorks } from "./components/sections/HowItWorks";
import { UnderTheHood } from "./components/sections/UnderTheHood";
import { ForBusiness } from "./components/sections/ForBusiness";
import { Container } from "./components/ui/Layout";

// The dashboard (charts) loads after the rest of the page (rule 19); its space is held so nothing jumps (CLS).
const Dashboard = lazy(() => import("./components/sections/Dashboard"));

export default function App() {
  return (
    <>
      <div className="border-b border-accent bg-accent-soft">
        <Container className="py-2 text-label"><strong className="text-accent-text">Mockup D</strong> · on-demand goods transport · built from the approved rules</Container>
      </div>
      <Header />
      <main id="main">
        <Hero />
        <Promises />
        <Vehicles />
        <HowItWorks />
        <Suspense fallback={<section id="numbers" aria-busy="true" aria-label="Our numbers — loading" className="h-visual-lg bg-surface" />}>
          <Dashboard />
        </Suspense>
        <UnderTheHood />
        <ForBusiness />
      </main>
      <Footer />
    </>
  );
}
