import { Header } from "@/components/header";
import { Hero } from "@/components/hero/hero";
import { Exploded } from "@/components/beat2/exploded";
import { Menu } from "@/components/menu/menu";
import { Branches } from "@/components/branches/branches";
import { Final, Footer } from "@/components/final/final";
import { Reveals } from "@/components/motion/reveals";
import { Magnet } from "@/components/motion/magnet";
import "@/components/header.css";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Exploded />
        <Menu />
        <Branches />
        <Final />
      </main>
      <Footer />
      <Reveals />
      <Magnet />
    </>
  );
}
