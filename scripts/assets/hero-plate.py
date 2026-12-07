"""A1/A2: hero plate crops from the campaign creative (public/source/originals/brand/logo.jpeg).
Desktop: x 90-1245 (the food extents), y 280-936 (1155x656). Mobile: x 90-890, y 280-936 (800x656). Pure crops: no resampling, no retouching.
Automated check: counts pixels in the top rows of the crop (and the band above it) that match the lettering colours
(BROAST ink #160001, KA BOSS cream #fae2be). It cannot see the packaging slogans, so a visual check is still required.
Writes AVIF + WebP to public/images/hero/ and PNG previews to docs/qa/hero/. Log: docs/qa/hero-plate.log
Run: scripts/assets/.venv/bin/python scripts/assets/hero-plate.py"""
import os, numpy as np
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SRC = os.path.join(ROOT, "public/source/originals/brand/logo.jpeg")
OUT = os.path.join(ROOT, "public/images/hero"); PREV = os.path.join(ROOT, "docs/qa/hero")
os.makedirs(OUT, exist_ok=True); os.makedirs(PREV, exist_ok=True)
im = Image.open(SRC).convert("RGB"); arr = np.asarray(im).astype(int)
print("source", im.size)
INK, CREAM = np.array([0x16, 0x00, 0x01]), np.array([0xfa, 0xe2, 0xbe])
def near(a, c, tol): return (np.abs(a - c).sum(axis=-1) < tol)
log = [f"source {SRC} {im.size}"]
# where does the lettering end? BROAST ink in x 225-545, KA BOSS cream in x 590-930 (clear of the nuggets box), scanning up from y=300
for label, c, tol, x0, x1 in (("BROAST ink", INK, 60, 225, 545), ("KA BOSS cream", CREAM, 40, 590, 930)):
    for y in range(300, 100, -1):
        if near(arr[y, x0:x1, :], c, tol).sum() >= 8:
            log.append(f"lowest {label} row (>=8 px in x {x0}-{x1}): y={y}"); break
SPECS = {"desktop": (90, 280, 1245, 936), "mobile": (90, 280, 890, 936)}
for name, box in SPECS.items():
    crop = im.crop(box); w, h = crop.size
    a = np.asarray(crop).astype(int)
    top = a[:12]
    n_ink, n_cream = int(near(top, INK, 60).sum()), int(near(top, CREAM, 40).sum())
    log.append(f"{name}: box {box} -> {w}x{h}; top 12 rows: {n_ink} ink-like px, {n_cream} cream-like px (food also contains cream: judge visually)")
    crop.save(os.path.join(PREV, f"plate-{name}-crop.png"))
    for ext, kw in (("avif", {"quality": 52, "speed": 4}), ("webp", {"quality": 80, "method": 6})):
        fp = os.path.join(OUT, f"hero-plate-{name}.{ext}"); crop.save(fp, **kw)
        log.append(f"  wrote {os.path.relpath(fp, ROOT)} {os.path.getsize(fp)/1024:.1f} KB")
open(os.path.join(ROOT, "docs/qa/hero-plate.log"), "w").write("\n".join(log) + "\n")
print("\n".join(log))
