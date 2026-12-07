import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { SmoothScroll } from "@/components/motion/smooth-scroll";

// Both faces are served from our own origin: no runtime Google request.
// Display: next/font/google does not know "Big Shoulders Display" (Google renamed the family), so the weight-900 instance is
// self-hosted from app/fonts, produced by scripts/assets/glyph-masks.py. Not live on the hero (the word is outlines), so not preloaded.
const display = localFont({
  src: "./fonts/BigShouldersDisplay-900.woff",
  weight: "900",
  variable: "--font-display",
  display: "swap",
  preload: false,
});
const body = Instrument_Sans({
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
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        {children}
        <SmoothScroll />
      </body>
    </html>
  );
}
