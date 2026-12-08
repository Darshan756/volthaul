import { BRAND } from "./brand";

export default function App() {
  return (
    <main className="min-h-screen grid place-items-center">
      <h1 className="text-3xl font-semibold">{BRAND.name}</h1>
    </main>
  );
}
