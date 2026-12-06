"""Background-removed cutouts (rembg) for the chosen hero picks. No retouching.
Usage: scripts/assets/.venv/bin/python scripts/assets/cutouts.py [model]
Model files are cached in scripts/assets/.models (gitignored). Log: docs/qa/cutouts.log"""
import os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
os.environ["U2NET_HOME"] = os.path.join(ROOT, "scripts/assets/.models")
from PIL import Image
from rembg import remove, new_session

MODEL = sys.argv[1] if len(sys.argv) > 1 else "u2net"
PICKS = {"full-broast": "jpeg", "monster-chick": "jpeg", "arabian-nuggets": "jpeg"}
sess = new_session(MODEL)
os.makedirs(os.path.join(ROOT, "public/images/cutouts"), exist_ok=True)
log = [f"model={MODEL}"]
for item, ext in PICKS.items():
    src = os.path.join(ROOT, f"public/source/originals/hussainabad/{item}.{ext}")
    out = remove(Image.open(src).convert("RGB"), session=sess)
    base = os.path.join(ROOT, f"public/images/cutouts/{item}")
    out.save(base + ".png", optimize=True)
    out.save(base + ".webp", lossless=True, method=6)
    log.append(f"OK {item} {out.size} png={os.path.getsize(base+'.png')//1024}KB webp={os.path.getsize(base+'.webp')//1024}KB")
open(os.path.join(ROOT, "docs/qa/cutouts.log"), "w").write("\n".join(log) + "\n")
print("\n".join(log))
