import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { SmoothScroll } from "@/components/motion/smooth-scroll";

// Both faces are served from our own origin: no runtime Google request.
// Display: next/font/google does not know "Big Shoulders Display" (Google renamed the family), so the weight-900 instance is
// self-hosted from app/fonts, produced by scripts/assets/glyph-masks.py. Preloaded: the hero strip price is set in it.
const display = localFont({
  src: "./fonts/BigShouldersDisplay-900.woff",
  weight: "900",
  variable: "--font-display",
  display: "swap",
  preload: true,
});
// Menu prices only (weight 800, digits subset); not preloaded, it is far below the first screen.
const price = localFont({ src: "./fonts/BigShouldersDisplay-800-price.woff", weight: "800", variable: "--font-price", display: "swap", preload: false });
const body = Schibsted_Grotesk({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Al Adeeb Broast",
  description: "Saudi-style spicy injected broast. Karachi.", // TODO(owner): final SEO copy in Phase 8
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${price.variable} ${body.variable}`}>
      <body>
        {children}
        <SmoothScroll />
      </body>
    </html>
  );
}
