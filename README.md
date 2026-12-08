# Al Adeeb Broast — website concept

An unofficial concept website for Al Adeeb Broast, a Saudi-style spicy injected broast spot in Karachi with two branches: Hussainabad and DHA.

## Features

- Hero where the dishes break out of the "BROAST" headline and react to the cursor.
- "What's in the box": a scroll section that opens the Half Broast box.
- Menu with real prices and a "Build your tray" cart with a branch picker.
- Branches section with Foodpanda links.
- Works on phones.
- Respects reduced motion.

## Tech stack

- Next.js 16 (App Router) and React 19
- TypeScript
- Tailwind CSS 4
- GSAP with ScrollTrigger
- Lenis (smooth scroll)
- Motion (UI transitions)

## Run locally

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run start
```

## Data

Menu and brand facts live in `data/menu.json` and `data/brand.json`. Facts that are not known (for example, opening hours) are left out, not guessed.

## Credit

Made by Muhammad Usman ([github.com/M-Usman-Muneeb](https://github.com/M-Usman-Muneeb)).

## Disclaimer

This is an unofficial concept and is not affiliated with or endorsed by Al Adeeb Broast. The name, logo, menu and food photos belong to Al Adeeb Broast and are used here only to present the concept. No licence is granted for those brand assets.
