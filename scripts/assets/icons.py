"""App icons: a plain "AA" in the self-hosted Big Shoulders Display 900, cream (#fae2be) on signboard red (#dd0d01),
both sampled from brand images (DESIGN.md). Not an imitation of the real logo. Writes app/icon.png (512),
app/apple-icon.png (180) and app/favicon.ico (16/32/48). Run: scripts/assets/.venv/bin/python scripts/assets/icons.py"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
FONT = ROOT / "app/fonts/BigShouldersDisplay-900.woff"
RED, CREAM = (0xDD, 0x0D, 0x01), (0xFA, 0xE2, 0xBE)

def draw(size: int, pad: float = 0.16) -> Image.Image:
    big = size * 4  # draw large, downsample for clean edges
    im = Image.new("RGB", (big, big), RED)
    d = ImageDraw.Draw(im)
    target = big * (1 - 2 * pad)
    fs = int(target)
    while fs > 8:
        f = ImageFont.truetype(str(FONT), fs)
        l, t, r, b = d.textbbox((0, 0), "AA", font=f)
        if r - l <= target and b - t <= target: break
        fs -= 4
    l, t, r, b = d.textbbox((0, 0), "AA", font=f)
    d.text(((big - (r - l)) / 2 - l, (big - (b - t)) / 2 - t), "AA", font=f, fill=CREAM)
    return im.resize((size, size), Image.LANCZOS)

draw(512).save(ROOT / "app/icon.png", optimize=True)
draw(180).save(ROOT / "app/apple-icon.png", optimize=True)
draw(48, pad=0.1).convert("RGBA").save(ROOT / "app/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
print("icons written")
