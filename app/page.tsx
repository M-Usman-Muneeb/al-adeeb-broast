import { Header } from "@/components/header";
import { Hero } from "@/components/hero/hero";
import "@/components/header.css";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        {/* Spike only: gives the page its scroll range. Beat 2 (scroll-script.md) replaces this in Phase 7. */}
        <div className="beat-2-placeholder" aria-hidden />
      </main>
    </>
  );
}
