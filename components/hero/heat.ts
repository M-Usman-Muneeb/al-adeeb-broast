// Heat specks: hard-edged squares that rise from the cursor and die within 0.7s. At most 60, spawned only by movement,
// and the frame loop stops with the last one, so nothing runs while the pointer rests.
const MAX = 60;
const STEP = 14; // px of cursor travel per speck

export function createHeat(canvas: HTMLCanvasElement, colors: string[]) {
  const ctx = canvas.getContext("2d")!;
  const pool = Array.from({ length: MAX }, () => ({ left: 0, ttl: 1, x: 0, y: 0, vx: 0, vy: 0, size: 0, color: "" }));
  let raf = 0, last = 0, next = 0, travel = 0, px = -1, py = 0, w = 0, h = 0, shown = -1; // w, h cached: reading them live forces layout

  const tick = (now: number) => {
    const dt = Math.min(50, now - last);
    last = now;
    let alive = 0;
    ctx.clearRect(0, 0, w, h);
    for (const s of pool) {
      if (s.left <= 0 || (s.left -= dt) <= 0) continue;
      alive++;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      ctx.globalAlpha = s.left / s.ttl;
      ctx.fillStyle = s.color;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
    }
    if (alive !== shown) canvas.dataset.live = String((shown = alive)); // read by scripts/qa/hero-motion-check.mjs
    raf = alive ? requestAnimationFrame(tick) : 0;
  };

  return {
    resize() {
      const dpr = Math.min(2, devicePixelRatio);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },
    /** x, y in canvas CSS px. Positions outside the canvas break the trail. */
    move(x: number, y: number) {
      if (x < 0 || y < 0 || x > w || y > h) { px = -1; return; }
      if (px >= 0) travel = Math.min(travel + Math.hypot(x - px, y - py), STEP * 4); // a jump never dumps the pool
      px = x; py = y;
      for (; travel >= STEP; travel -= STEP) {
        const s = pool[next++ % MAX];
        s.ttl = s.left = 400 + Math.random() * 300;
        s.x = x + (Math.random() - 0.5) * 18;
        s.y = y + (Math.random() - 0.5) * 18;
        s.vx = (Math.random() - 0.5) * 0.05;
        s.vy = -0.04 - Math.random() * 0.09; // heat rises
        s.size = 3 + Math.floor(Math.random() * 4);
        s.color = colors[next % colors.length];
        if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
      }
    },
    stop() { cancelAnimationFrame(raf); raf = 0; },
  };
}
