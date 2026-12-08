"""Share of a full-page screenshot that is brand red, ink, cream, or other (photography, flame band). Nearest brand
swatch within a distance of 60 (RGB), else "other". Usage: colour-share.py page.png [...]"""
import sys
from PIL import Image
SW = {"red": [(221, 13, 1), (171, 10, 1), (252, 76, 2)], "ink": [(22, 0, 1)], "cream": [(250, 226, 190)]}
for path in sys.argv[1:]:
    im = Image.open(path).convert("RGB").reduce(4)
    n = {"red": 0, "ink": 0, "cream": 0, "other": 0}
    for px in im.get_flattened_data() if hasattr(im, "get_flattened_data") else im.getdata():
        best, d = "other", 60 ** 2
        for k, cs in SW.items():
            for c in cs:
                e = sum((a - b) ** 2 for a, b in zip(px, c))
                if e < d: best, d = k, e
        n[best] += 1
    t = sum(n.values())
    print(path, " ".join(f"{k} {round(100 * v / t)}%" for k, v in n.items()))
