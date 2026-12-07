import { Header } from "@/components/header";
import { Hero } from "@/components/hero/hero";
import { Exploded } from "@/components/beat2/exploded";
import "@/components/header.css";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Exploded />
      </main>
    </>
  );
}
