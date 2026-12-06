"""Sample brand colours from the creative in public/source/originals/brand/logo.jpeg.
Each role = median colour of the extreme pixels inside a hand-picked region. Log: docs/qa/palette.log"""
import os, numpy as np
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
im = np.asarray(Image.open(os.path.join(ROOT, "public/source/originals/brand/logo.jpeg")).convert("RGB")).astype(float)
lum = lambda a: a @ np.array([.2126, .7152, .0722])
def region(x0, y0, x1, y1): return im[y0:y1, x0:x1].reshape(-1, 3)
def hexs(c): return "#%02x%02x%02x" % tuple(int(round(v)) for v in c)
def pick(px, mode, q=0.15):
    l = lum(px); k = max(1, int(len(px) * q))
    idx = np.argsort(l)[:k] if mode == "dark" else np.argsort(l)[-k:] if mode == "light" else np.arange(len(px))
    return np.median(px[idx], axis=0)
rows = []
def add(role, name, reg, mode="all"):
    c = pick(region(*reg), mode); rows.append(f"{role:14s} {hexs(c)}  region={name} {reg} mode={mode}")
add("red-bg-1", "background lower-left", (20, 780, 180, 900))
add("red-bg-2", "background top-centre", (420, 20, 600, 100))
add("red-bg-3", "background right mid", (1150, 560, 1270, 700))
add("red-box-side", "packaging wall left", (225, 690, 330, 740))
add("near-black", "BROAST letters (darkest 15%)", (225, 125, 540, 260), "dark")
add("cream", "KA BOSS letters (lightest 15%)", (590, 130, 1000, 215), "light")
add("cream-sesame-bun", "bun (reference only)", (850, 500, 1150, 530), "light")
open(os.path.join(ROOT, "docs/qa/palette.log"), "w").write("\n".join(rows) + "\n")
print("\n".join(rows))
