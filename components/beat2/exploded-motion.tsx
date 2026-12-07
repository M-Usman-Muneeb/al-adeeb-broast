"use client";
import { useEffect } from "react";
import { isFinePointer, loadEngine, prefersReducedMotion } from "../motion/engine";

const OPEN_AT = 0.08; // the box swaps to its open cutout as the first bun leaves
const TILT_AT = 0.66; // parts react to the cursor once everything has settled
const TILT = 6;
const LINE = 0.06; // progress it takes a leader line to draw, ending as its label snaps in
const PIN_VH = 2.2;
/** Hero pieces whose straight cuts the departing box was covering: [id, fade from, fade to, phones only].
 *  They travel with the box while they fade, so a cut never comes out from behind it. Their tags would end up under the
 *  box, so those go at once. */
const COVERED: [string, number, number, boolean][] = [
  ["arabian-nuggets", 0, 0.07, false], ["big-arabian", 0.05, 0.16, false], ["monster-chick", 0.05, 0.16, true],
];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const xy = (translate: string) => { const [x = 0, y = 0] = translate.split(" ").map(parseFloat); return { x: x || 0, y: y || 0 }; };

/** Beat 2: hand-off from the hero, the pinned (touch: sticky) opening of the box, and the settled tilt. */
export function ExplodedMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-exploded]");
    const hero = document.querySelector<HTMLElement>("[data-hero]");
    if (!root || !hero || prefersReducedMotion()) return; // reduced motion: the static open layout, nothing attached
    const $ = <T extends Element = HTMLElement>(s: string, from: ParentNode = root) => from.querySelector<T>(s)!;
    const $$ = <T extends Element = HTMLElement>(s: string) => Array.from(root.querySelectorAll<T & HTMLElement>(s));
    const stage = $(".x-stage"), scene = $(".x-scene"), box = $(".x-box"), boxTag = $(".x-boxtag");
    const heroScene = $(".hero-scene", hero);
    const heroBox = $('.piece[data-id="half-broast"]', hero), heroTag = $('.tag[data-for="half-broast"]', hero);
    const covered = COVERED.map(([id, a, b, phones]) => ({ piece: $(`.piece[data-id="${id}"]`, hero), tag: $(`.tag[data-for="${id}"]`, hero), a, b, phones }));
    const parts = $$(".x-part"), lines = $$<SVGLineElement>("[data-line]"), labels = $$("[data-at]");
    const mobile = matchMedia("(max-width: 639px)");
    const fine = isFinePointer();
    const off: Array<() => void> = [];

    // ---- geometry, read only on refresh ----
    let flights: { el: HTMLElement; dx: number; dy: number; s: number; a: number; b: number; edge: boolean }[] = [];
    let handoffs: { from: HTMLElement; to: HTMLElement; dx: number; dy: number; s: number }[] = [];
    let sectionTop = 0;
    const measure = () => {
      sectionTop = root.getBoundingClientRect().top + scrollY;
      flights = parts.map((el) => {
        const [a, b] = el.dataset.move!.split(",").map(Number);
        const edge = el.dataset.from === "edge";
        const [fx, fy, s] = edge ? [0, 0, 1] : el.dataset.from!.split(",").map(Number);
        // The add-on drink rises into its own spot instead of sliding in from the screen edge, so it is never shown cut
        // off by that edge (it used to sit half off-screen through part of the pin on phones).
        const dx = edge ? 0 : box.offsetLeft + fx * box.offsetWidth - (el.offsetLeft + el.offsetWidth / 2);
        const dy = edge ? el.offsetHeight * 0.25 : box.offsetTop + fy * box.offsetHeight - (el.offsetTop + el.offsetHeight / 2);
        return { el, dx, dy, s, a, b, edge };
      });
      const hs = heroScene.getBoundingClientRect(), st = stage.getBoundingClientRect();
      handoffs = [[heroBox, box], [heroTag, boxTag]].map(([from, to]) => ({
        from, to,
        dx: hs.left + from.offsetLeft - (st.left + scene.offsetLeft + to.offsetLeft),
        dy: hs.top + scrollY + from.offsetTop - (sectionTop + scene.offsetTop + to.offsetTop),
        s: from.offsetWidth / to.offsetWidth,
      }));
    };

    // ---- hand-off: q is 0 at the top of the page, 1 as the pin starts ----
    const lift = (q: number) => {
      const away = q > 0.001;
      const k = 1 - q * q * (3 - 2 * q); // slow start, so the box barely leaves its neighbours while they fade
      for (const { from, to, dx, dy, s } of handoffs) {
        from.style.visibility = away ? "hidden" : "";
        to.style.visibility = away ? "" : "hidden";
        const drift = xy(from.style.translate); // the hero's cursor depth, still applied to the original
        to.style.translate = `${((dx + drift.x) * k).toFixed(2)}px ${((dy + drift.y) * k).toFixed(2)}px`;
        to.style.scale = (1 + (s - 1) * k).toFixed(4);
      }
      const follow = handoffs[0] ? `translate(${(-handoffs[0].dx * (1 - k)).toFixed(2)}px, ${(-handoffs[0].dy * (1 - k)).toFixed(2)}px)` : "";
      for (const { piece, tag, a, b, phones } of covered) {
        const leaves = !phones || mobile.matches;
        for (const [el, from, to] of [[piece, a, b], [tag, 0, 0.02]] as const) {
          const o = leaves ? 1 - clamp((q - from) / (to - from)) : 1;
          el.style.opacity = o === 1 ? "" : o.toFixed(3);
          el.style.visibility = o === 0 ? "hidden" : "";
        }
        piece.style.transform = leaves && away ? follow : ""; // `translate` stays the hero's own cursor depth
      }
    };

    // ---- the pinned sequence ----
    let p = 0;
    const flat = () => {
      for (const el of $$(".x-face")) el.style.transform = "";
      for (const el of $$(".shade")) el.style.translate = "";
    };
    const render = () => {
      root.toggleAttribute("data-open", p >= OPEN_AT);
      for (const { el, dx, dy, s, a, b, edge } of flights) {
        const t = clamp((p - a) / (b - a));
        const e = 1 - (1 - t) ** 3;
        el.style.visibility = t ? "" : "hidden";
        el.style.translate = `${(dx * (1 - e)).toFixed(2)}px ${(dy * (1 - e)).toFixed(2)}px`;
        el.style.scale = (s + (1 - s) * e).toFixed(4);
        if (edge) el.style.opacity = clamp(t * 4).toFixed(3);
      }
      for (const line of lines) line.style.strokeDashoffset = (1 - clamp((p - Number(line.dataset.line) + LINE) / LINE)).toFixed(3);
      for (const el of labels) el.toggleAttribute("data-shown", p >= Number(el.dataset.at));
      if (p < TILT_AT) flat();
    };

    if (fine) {
      const tiltable = [box, ...parts];
      const move = (e: PointerEvent) => {
        if (p < TILT_AT) return;
        const st = stage.getBoundingClientRect();
        for (const el of tiltable) {
          // toward the cursor, capped so no part exceeds TILT degrees
          let nx = (e.clientX - st.left - scene.offsetLeft - el.offsetLeft - el.offsetWidth / 2) / 420;
          let ny = (e.clientY - st.top - scene.offsetTop - el.offsetTop - el.offsetHeight / 2) / 420;
          const m = Math.max(1, Math.hypot(nx, ny));
          nx /= m; ny /= m;
          $(".x-face", el).style.transform = `perspective(900px) rotateY(${(nx * TILT).toFixed(2)}deg) rotateX(${(-ny * TILT).toFixed(2)}deg)`;
          for (const s of el.querySelectorAll<HTMLElement>(".shade")) s.style.translate = `${(-nx * 10).toFixed(1)}px ${(-ny * 10).toFixed(1)}px`;
        }
      };
      stage.addEventListener("pointermove", move, { passive: true });
      stage.addEventListener("pointerleave", flat);
      off.push(() => { stage.removeEventListener("pointermove", move); stage.removeEventListener("pointerleave", flat); });
    }

    let dead = false;
    loadEngine().then(({ gsap, ScrollTrigger }) => {
      if (dead) return;
      ScrollTrigger.config({ ignoreMobileResize: true }); // a collapsing address bar must not re-pin
      root.dataset.live = ""; // wind the finished layout back; scroll plays it in
      const state = { p: 0 };
      const tween = gsap.to(state, {
        p: 1, ease: "none",
        onUpdate: () => { p = state.p; render(); },
        scrollTrigger: fine
          ? { trigger: stage, pin: stage, start: "top top", end: () => `+=${innerHeight * PIN_VH}`, scrub: 0.4 }
          : { trigger: root, start: "top top", end: "bottom bottom", scrub: true }, // touch: CSS sticky, native scroll
      });
      const handoff = ScrollTrigger.create({
        start: 0, end: () => root.getBoundingClientRect().top + scrollY,
        onUpdate: (self) => lift(self.progress),
        onRefresh: (self) => { measure(); lift(self.progress); render(); },
      });
      measure(); lift(handoff.progress); render();
      // Mid-lift the hero still drifts with the cursor; follow it, or the box and the pieces it covers slide apart.
      let drifted = "";
      const follow = () => {
        if (heroBox.style.translate === drifted) return;
        drifted = heroBox.style.translate;
        if (handoff.progress > 0 && handoff.progress < 1) lift(handoff.progress);
      };
      gsap.ticker.add(follow);
      off.push(() => gsap.ticker.remove(follow));
      root.dataset.ready = ""; // read by scripts/qa/beat2-*.mjs
      off.push(() => { handoff.kill(); tween.scrollTrigger?.kill(true); tween.kill(); delete root.dataset.live; delete root.dataset.ready; });
    });
    return () => { dead = true; off.forEach((f) => f()); };
  }, []);
  return null;
}
