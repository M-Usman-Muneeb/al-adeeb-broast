"""Hero front layer: whole-dish and small-item cutouts. No inpainting, no retouching.
Big four: rembg (u2net) on a crop of the campaign creative, then a hand-traced KEEP polygon (source px) trims off
neighbouring dishes and baked lettering. Small items: rembg on the existing menu images.
u2net reads red packaging on a red backdrop as background, so box walls are hand-traced (TRACE) and unioned with the
rembg matte; the nuggets tray is trace-only. Enclosed holes in a matte are filled. Pixels are always the source's own.
Shadow: solid #160001 silhouette offset down-right; offset in source px = CSS offset x trimmed width / max CSS width,
so every piece shows the same shadow on screen. Small items have it baked in. The big four do not: their canvas keeps the
same padding and the page draws the shadow as a CSS mask of the same file, so it can shift on hover (meta "off").
Outputs public/images/hero/layers/*.{avif,webp}, components/hero/layers.generated.ts, contact sheets in docs/qa/hero/.
Log: docs/qa/hero-layers.log
Run: scripts/assets/.venv/bin/python scripts/assets/hero-layers.py"""
import json, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
os.environ["U2NET_HOME"] = os.path.join(ROOT, "scripts/assets/.models")
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from rembg import remove, new_session
from scipy import ndimage

SRC = os.path.join(ROOT, "public/source/originals/brand/logo.jpeg")
OUT = os.path.join(ROOT, "public/images/hero/layers")
PREV = os.path.join(ROOT, "docs/qa/hero")
INK = (0x16, 0x00, 0x01)
os.makedirs(OUT, exist_ok=True); os.makedirs(PREV, exist_ok=True)

# id: (crop box, keep polygon, max CSS width on screen, CSS shadow offset). Polygons are in source-image px.
BIG = {
    "half-broast": ((190, 436, 895, 935),
        [(190,590),(358,568),(398,537),(428,512),(448,508),(466,506),(480,440),(700,448),(740,456),(763,469),(786,491),
         (797,522),(805,550),(807,576),(804,614),(798,641),(793,649),(822,663),(842,690),(880,729),(895,736),(895,935),(190,935)],
        600, 12),
    "monster-chick": ((70, 205, 505, 575),
        [(70,205),(505,205),(505,500),(466,506),(446,509),(426,520),(404,537),(380,549),(320,560),(70,560)],
        340, 10),
    "big-arabian": ((780, 460, 1262, 735),
        [(796,520),(815,499),(860,483),(890,479),(940,483),(1020,490),(1100,501),(1160,509),(1202,519),(1224,534),(1238,553),(1247,575),(1255,610),(1255,735),
         (960,735),(900,697),(841,683),(795,652),(804,614),(807,576),(805,550)],
        380, 10),
    "arabian-nuggets": ((655, 170, 1240, 525),
        [(665,343),(755,293),(850,251),(935,193),(968,181),(1000,193),(1030,185),(1106,237),(1236,362),(1240,420),
         (1240,525),(1160,509),(1100,501),(1020,490),(940,483),(890,479),(860,483),(815,499),(797,520),(786,491),(763,466),(700,440),(665,420)],
        420, 10),
}
# Hand-traced packaging walls, in the same px as the image each one is cut from.
TRACE = {
    "half-broast": [(208,666),(250,700),(360,740),(500,760),(690,735),(696,690),(710,668),(735,656),(770,653),(806,662),
                    (830,677),(841,693),(877,729),(838,831),(830,841),(590,884),(385,918),(374,913),(250,793),(240,771)],
    "arabian-nuggets": [(682,347),(761,294),(841,253),(940,214),(955,198),(966,189),(978,198),(1005,193),(1022,193),(1041,202),
                        (1100,240),(1160,289),(1221,361),(1196,405),(1165,455),(1140,478),(1110,493),(1090,501),(1020,490),
                        (940,483),(890,479),(860,483),(815,499),(797,520),(786,491),(763,470),(735,455)],
    "big-arabian": [(805,556),(868,568),(868,644),(805,640)],  # see-through gap in the filling at the hidden end
    "plain-fries": [(45,162),(97,152),(180,135),(290,119),(306,140),(347,195),(359,217),(337,251),(300,267),(240,287),
                    (189,298),(112,309),(99,284),(70,232)],
}
TRACE_ONLY = {"arabian-nuggets"}

# id: (menu image, max CSS width, CSS shadow offset). Display sizes are capped to the trimmed (native) size below.
SMALL = {
    "plain-fries": ("plain-fries-400", 220, 7),
    "garlic-dip": ("garlic-dip-400", 130, 6),
    "add-meal": ("add-meal-400", 140, 7),
    "dew": ("dew-400", 66, 6),
    "extra-bun": ("extra-bun-400", 220, 7),
    "pepsi": ("pepsi-225", 66, 6),  # beat 2's add-on drink (sold at both branches; Dew is DHA only since 2026-12-07)
}
# Beat 2 "open" box: the half-broast cutout with its two buns masked away (canvas px of that cutout), so the buns can fly
# out as their own layer without appearing twice. The mask follows real object edges (chicken crust, dip cup rim); the
# dip stays in the box because removing it would leave a hole. Masking only: no pixel is painted.
BUNS = [(366,0),(367,33),(385,52),(383,68),(374,84),(372,110),(374,128),(379,143),(393,138),(407,134),(418,134),(424,141),
        (423,147),(437,152),(452,160),(461,172),(473,182),(480,196),(485,212),(489,227),(495,217),(502,211),(514,205),
        (536,200),(560,199),(583,203),(601,209),(614,214),(640,190),(640,0)]

sess = new_session("u2net")
log = ["model=u2net"]

def main_blobs(alpha, min_frac=0.04):
    """Drop stray islands: keep components at least min_frac of the largest, with a 3px soft rim."""
    lab, n = ndimage.label(alpha > 110)
    if n == 0:
        return alpha
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= sizes.max() * min_frac])
    keep = ndimage.binary_dilation(keep, iterations=3)
    return np.where(keep, alpha, 0).astype(np.uint8)

def poly_mask(size, pts, ox, oy):
    s = 4  # supersample for an antialiased cut line
    m = Image.new("L", (size[0] * s, size[1] * s), 0)
    ImageDraw.Draw(m).polygon([((x - ox) * s, (y - oy) * s) for x, y in pts], fill=255)
    return np.asarray(m.resize(size, Image.LANCZOS))

def cut(rgb, keep=None, trace=None, trace_only=False):
    a = np.asarray(remove(rgb, session=sess).convert("RGBA"))[..., 3].astype(float)
    # firm up the matte: u2net leaves a faint halo of backdrop colour
    a = np.clip((a - 40) * (255.0 / 190), 0, 255)
    if trace is not None:
        a = trace.astype(float) if trace_only else np.maximum(a, trace)
    if keep is not None:
        a = a * (keep / 255.0)
    a = main_blobs(a.astype(np.uint8))
    a = np.where(ndimage.binary_fill_holes(a > 128) & (a <= 128), 255, a).astype(np.uint8)
    rgba = rgb.convert("RGBA")
    rgba.putalpha(Image.fromarray(a))
    return rgba.crop(Image.fromarray(a).point(lambda v: 255 if v > 16 else 0).getbbox())

def shadowed(img, off, bake=True):
    w, h = img.size
    sil = img.getchannel("A").point(lambda v: 255 if v > 128 else 0).filter(ImageFilter.GaussianBlur(0.6))
    canvas = Image.new("RGBA", (w + off, h + off), (0, 0, 0, 0))
    if bake:
        canvas.paste(Image.new("RGBA", (w, h), INK + (255,)), (off, off), sil)
    canvas.alpha_composite(img, (0, 0))
    return canvas

meta, pieces = {}, {"big": [], "small": []}

def emit(group, name, img, css_max, css_off):
    w, h = img.size
    css_max = min(css_max, w)  # never above native
    off = max(2, round(css_off * w / css_max))
    out = shadowed(img, off, bake=group != "big")
    out.save(os.path.join(OUT, f"{name}.avif"), quality=48, speed=4)
    out.save(os.path.join(OUT, f"{name}.webp"), quality=82, method=6)
    kb = {e: os.path.getsize(os.path.join(OUT, f"{name}.{e}")) / 1024 for e in ("avif", "webp")}
    meta[name] = {"w": out.width, "h": out.height, "max": round(css_max * out.width / w), "off": off}
    pieces[group].append((name, out))
    log.append(f"{name}: food {w}x{h}, canvas {out.width}x{out.height}, shadow {off}px, max CSS {css_max}px food width; "
               f"avif {kb['avif']:.1f} KB webp {kb['webp']:.1f} KB")

src = Image.open(SRC).convert("RGB")
for name, (box, pts, css_max, css_off) in BIG.items():
    crop = src.crop(box)
    trace = poly_mask(crop.size, TRACE[name], box[0], box[1]) if name in TRACE else None
    img = cut(crop, poly_mask(crop.size, pts, box[0], box[1]), trace, name in TRACE_ONLY)
    # leftover lettering check: opaque pixels matching the baked ink / cream, in the rows the lettering occupies
    a = np.asarray(img).astype(int); solid = a[..., 3] > 128
    for label, c, tol in (("ink", INK, 60), ("cream", (0xfa, 0xe2, 0xbe), 30)):
        n = int(((np.abs(a[..., :3] - np.array(c)).sum(-1) < tol) & solid)[:60].sum())
        log.append(f"  {name}: {label}-like opaque px in top 60 rows: {n}")
    emit("big", name, img, css_max, css_off)

for name, (file, css_max, css_off) in SMALL.items():
    rgb = Image.open(os.path.join(ROOT, f"public/images/menu/{file}.webp")).convert("RGB")
    trace = poly_mask(rgb.size, TRACE[name], 0, 0) if name in TRACE else None
    emit("small", name, cut(rgb, trace=trace), css_max, css_off)

full = dict(pieces["big"])["half-broast"]
a = np.asarray(full).copy()
a[..., 3] = (a[..., 3] * (1 - poly_mask(full.size, BUNS, 0, 0) / 255.0)).astype(np.uint8)
a[..., 3] = main_blobs(a[..., 3])
opened = Image.fromarray(a)
opened.save(os.path.join(OUT, "half-broast-open.avif"), quality=48, speed=4)
opened.save(os.path.join(OUT, "half-broast-open.webp"), quality=82, method=6)
meta["half-broast-open"] = meta["half-broast"]
log.append(f"half-broast-open: buns masked; avif {os.path.getsize(os.path.join(OUT, 'half-broast-open.avif')) / 1024:.1f} KB")

# contact sheets: every cutout on cream, where any red backdrop fringe shows
for group, cell in (("big", 700), ("small", 400)):
    items = pieces[group]
    cols = 2 if group == "big" else 5
    rows = (len(items) + cols - 1) // cols
    sheet = Image.new("RGB", (cell * cols, cell * rows), (0xfa, 0xe2, 0xbe))
    d = ImageDraw.Draw(sheet)
    for i, (name, im) in enumerate(items):
        x, y = (i % cols) * cell, (i // cols) * cell
        t = im.copy(); t.thumbnail((cell - 20, cell - 40))
        sheet.paste(t, (x + 10, y + 30), t)
        d.text((x + 10, y + 8), name, fill=INK)
    sheet.save(os.path.join(PREV, f"cutouts-{group}.png"))

with open(os.path.join(ROOT, "components/hero/layers.generated.ts"), "w") as f:
    f.write("// GENERATED by scripts/assets/hero-layers.py. Do not edit. w/h = file px (shadow padding included); max = widest CSS px allowed; off = shadow offset in file px.\n")
    f.write("export const LAYERS = " + json.dumps(meta, separators=(",", ":")) + " as const;\n")
open(os.path.join(ROOT, "docs/qa/hero-layers.log"), "w").write("\n".join(log) + "\n")
print("\n".join(log))
