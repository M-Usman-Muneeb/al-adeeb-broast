import { Header } from "@/components/header";
import { Hero } from "@/components/hero/hero";
import { Exploded } from "@/components/beat2/exploded";
import { Menu } from "@/components/menu/menu";
import { Branches } from "@/components/branches/branches";
import { Final, Footer } from "@/components/final/final";
import { Reveals } from "@/components/motion/reveals";
import { Magnet } from "@/components/motion/magnet";
import { CartRoot } from "@/components/cart/cart-root";
import { BRAND as brand } from "@/lib/brand.generated";
import { JsonLd } from "@/components/json-ld";
import "@/components/header.css";

export default function Home() {
  return (
    <>
      <JsonLd />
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
      {/* only these fields reach the browser */}
      <CartRoot branches={brand.branches.map(({ id, name, foodpandaUrl }) => ({ id, name, foodpandaUrl }))} />
    </>
  );
}
