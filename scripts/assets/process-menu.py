"""Menu images -> WebP + AVIF at 800 and 400 px wide. Never upscales; a width larger than the
original is skipped and logged. Originals under 600 px wide are flagged low-res.
Usage: scripts/assets/.venv/bin/python scripts/assets/process-menu.py
Log: docs/qa/process-menu.log ; summary: docs/qa/process-menu.json"""
import json, os, glob
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SRC = os.path.join(ROOT, "public/source/originals/hussainabad")
OUT = os.path.join(ROOT, "public/images/menu")
os.makedirs(OUT, exist_ok=True)
log, summary = [], {}

for path in sorted(glob.glob(os.path.join(SRC, "*"))):
    item = os.path.splitext(os.path.basename(path))[0]
    im = Image.open(path).convert("RGB")
    w, h = im.size
    entry = {"original": os.path.relpath(path, ROOT), "w": w, "h": h, "kb": round(os.path.getsize(path)/1024, 1),
             "lowRes": w < 600, "outputs": []}
    targets = (800, 400) if w >= 400 else (w,)  # smaller than 400: keep native width only
    for target in targets:
        if target > w:
            log.append(f"SKIP {item} {target}px (original is {w}px; not upscaling)")
            continue
        out = im if target == w else im.resize((target, round(h*target/w)), Image.LANCZOS)
        for ext, kw in (("webp", {"quality": 82, "method": 6}), ("avif", {"quality": 60, "speed": 6})):
            fp = os.path.join(OUT, f"{item}-{target}.{ext}")
            out.save(fp, **kw)
            entry["outputs"].append({"file": os.path.relpath(fp, ROOT), "kb": round(os.path.getsize(fp)/1024, 1)})
            log.append(f"OK {item}-{target}.{ext} {entry['outputs'][-1]['kb']} KB")
    summary[item] = entry

json.dump(summary, open(os.path.join(ROOT, "docs/qa/process-menu.json"), "w"), indent=1)
open(os.path.join(ROOT, "docs/qa/process-menu.log"), "w").write("\n".join(log) + "\n")
print(len(summary), "items;", sum(len(e["outputs"]) for e in summary.values()), "files")
