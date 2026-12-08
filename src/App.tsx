import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { MockupFrame } from "./mockups/MockupFrame";
import { MockupA } from "./mockups/MockupA";
import { MockupB } from "./mockups/MockupB";
import { MockupC } from "./mockups/MockupC";

// For comparing: ?mockup=a | b | c shows one of the three homepage mockups (all built from the approved rules).
const MOCKUPS = {
  a: { name: "Mockup A · Map-first", idea: "The service leads, the 3D map proves it; KPIs as big tiles then charts.", Page: MockupA },
  b: { name: "Mockup B · Numbers-first", idea: "Live KPIs right under the headline; a dashboard with a side filter panel.", Page: MockupB },
  c: { name: "Mockup C · Journey", idea: "Follow one parcel through five stages, each with its KPI; KPIs in tabs.", Page: MockupC },
} as const;

export default function App() {
  const key = (new URLSearchParams(window.location.search).get("mockup") ?? "a").toLowerCase() as keyof typeof MOCKUPS;
  const { name, idea, Page } = MOCKUPS[key] ?? MOCKUPS.a;
  return (
    <MockupFrame name={name} idea={idea}>
      <Header />
      <main id="main"><Page /></main>
      <Footer />
    </MockupFrame>
  );
}
