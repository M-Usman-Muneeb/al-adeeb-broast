"use client";
import { useEffect } from "react";
import { isFinePointer, loadEngine, prefersReducedMotion } from "../motion/engine";

const WIDE = "(min-width: 900px)";

/** Beat 3 behaviour. Desktop with a fine pointer and motion allowed: pinned category column, hover preview that follows
 *  the pointer, image prefetch. Everyone else: tapping (or clicking) a row expands its picture under it. */
export function MenuMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-menu]");
    if (!root) return;
    const still = prefersReducedMotion();
    const fine = isFinePointer();
    const hover = fine && !still;
    const off: Array<() => void> = [];
    const listen = <K extends keyof HTMLElementEventMap>(el: HTMLElement, type: K, fn: (e: HTMLElementEventMap[K]) => void) => {
      el.addEventListener(type, fn, { passive: true });
      off.push(() => el.removeEventListener(type, fn));
    };
    const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>("button.menu-row"));

    // ---- pinned category column: whichever category crosses the line 45% down the screen is the current one ----
    if (hover && matchMedia(WIDE).matches) { // touch never gets the pinned column, however wide
      root.dataset.live = "";
      const names = Array.from(root.querySelectorAll<HTMLElement>(".menu-pin-name"));
      const show = (id: string) => names.forEach((n) => n.toggleAttribute("data-active", n.dataset.for === id));
      show(names[0].dataset.for!);
      const fetched = new Set<string>();
      const prefetch = (id?: string) => {
        if (!hover || !id || fetched.has(id)) return;
        fetched.add(id);
        for (const b of root.querySelectorAll<HTMLElement>(`#${id} button.menu-row`)) new Image().src = `${b.dataset.image}.avif`;
      };
      const line = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            const el = e.target as HTMLElement;
            if (el.classList.contains("menu-mark")) prefetch(el.parentElement!.dataset.next);
            else { show(el.id); prefetch(el.id); }
          }
        },
        { rootMargin: "-45% 0px -54% 0px" },
      );
      root.querySelectorAll(".menu-cat, .menu-mark").forEach((el) => line.observe(el));
      off.push(() => { line.disconnect(); delete root.dataset.live; });
    }

    if (hover) {
      // ---- preview frame following the pointer sideways (0.35s), kept inside the list, clear of the price column, and
      // set just below or above the hovered row so it does not hide what that row says ----
      const list = root.querySelector<HTMLElement>(".menu-list")!;
      const frame = root.querySelector<HTMLElement>(".menu-preview")!;
      const picture = document.createElement("picture"), source = document.createElement("source"), img = document.createElement("img");
      source.type = "image/avif";
      img.alt = "";
      picture.append(source, img);
      let to: ((x: number, y: number) => void) | null = null, place: ((x: number, y: number) => void) | null = null;
      let current: HTMLButtonElement | null = null;
      let mouse: { x: number; y: number } | null = null;
      const spot = (b: HTMLElement, x: number) => {
        const w = Number(b.dataset.w), l = list.getBoundingClientRect();
        const priceLeft = b.querySelector(".menu-price")!.getBoundingClientRect().left;
        const row = b.getBoundingClientRect();
        const head = document.querySelector(".site-header")!.getBoundingClientRect().bottom + 12;
        const floor = innerHeight - 20 - w;
        const below = row.bottom + 8, above = row.top - 12 - w;
        // below if it fits, else above if it fits, else whichever side hides less of the row (short windows)
        const top = below <= floor ? below : above >= head ? above : floor - row.top < row.bottom - head - w ? floor : head;
        return [Math.max(l.left, Math.min(x + 32, priceLeft - w - 24)), Math.max(head, Math.min(top, floor))] as const;
      };
      const open = (b: HTMLButtonElement, x: number) => {
        const [px, py] = spot(b, x);
        if (b !== current) {
          const w = Number(b.dataset.w);
          source.srcset = `${b.dataset.image}.avif`;
          img.src = `${b.dataset.image}.webp`;
          img.width = img.height = w;
          if (!picture.isConnected) frame.append(picture);
          if (!current) place?.(px, py); // first appearance starts at the pointer instead of flying in
          current = b;
          frame.dataset.on = "";
        }
        to?.(px, py);
      };
      const close = () => { current = null; delete frame.dataset.on; };
      const under = (target: EventTarget | null) => (target as Element | null)?.closest?.<HTMLButtonElement>("button.menu-row") ?? null;
      const follow = (target: EventTarget | null) => {
        const b = under(target);
        if (b && mouse) open(b, mouse.x);
        else close();
      };
      listen(list, "pointermove", (e) => { mouse = { x: e.clientX, y: e.clientY }; follow(e.target); });
      listen(list, "pointerleave", () => { mouse = null; close(); });
      const onScroll = () => { if (mouse) follow(document.elementFromPoint(mouse.x, mouse.y)); };
      addEventListener("scroll", onScroll, { passive: true });
      off.push(() => removeEventListener("scroll", onScroll), () => picture.remove());
      // Keyboard (and click): show the picture beside the focused row.
      for (const b of buttons) {
        const show = () => { const r = b.getBoundingClientRect(); open(b, r.left + r.width / 2); };
        listen(b, "focus", () => { if (b.matches(":focus-visible")) show(); });
        listen(b, "click", () => { if (!mouse) show(); });
        listen(b, "blur", () => { if (!mouse) close(); });
      }
      loadEngine().then(({ gsap }) => {
        const x = gsap.quickTo(frame, "x", { duration: 0.35, ease: "power3.out" });
        const y = gsap.quickTo(frame, "y", { duration: 0.35, ease: "power3.out" });
        to = (a, b) => { x(a); y(b); };
        place = (a, b) => { gsap.set(frame, { x: a, y: b }); x(a, a); y(b, b); };
      });
    } else {
      // ---- tap to expand, one at a time; the picture is created (and fetched) on first use ----
      let openRow: HTMLButtonElement | null = null;
      const set = (b: HTMLButtonElement, on: boolean) => {
        b.setAttribute("aria-expanded", String(on));
        const box = b.nextElementSibling as HTMLElement;
        if (on && !box.querySelector("img")) {
          const w = b.dataset.w!;
          box.firstElementChild!.innerHTML = `<picture><source type="image/avif" srcset="${b.dataset.image}.avif"><img src="${b.dataset.image}.webp" width="${w}" height="${w}" style="max-width:${w}px" alt=""></picture>`;
          box.querySelector("img")!.alt = b.dataset.name!;
        }
        box.toggleAttribute("data-open", on);
      };
      for (const b of buttons) {
        b.setAttribute("aria-expanded", "false");
        listen(b, "click", () => {
          const opening = openRow !== b;
          if (openRow) {
            // collapse the old one without moving the tapped row under the finger
            const top = b.getBoundingClientRect().top;
            const old = openRow.nextElementSibling as HTMLElement;
            old.style.transition = "none";
            set(openRow, false);
            scrollBy(0, b.getBoundingClientRect().top - top);
            requestAnimationFrame(() => (old.style.transition = ""));
          }
          openRow = opening ? b : null;
          if (opening) set(b, true);
        });
      }
    }
    return () => off.forEach((f) => f());
  }, []);
  return null;
}
