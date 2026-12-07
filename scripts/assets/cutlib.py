"""Shared cutout helpers (hero-layers.py, menu-cutouts.py). rembg u2net matte, firmed; no inpainting, no retouching.
Pixels are always the source's own. Import after setting U2NET_HOME (done here)."""
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
os.environ["U2NET_HOME"] = os.path.join(ROOT, "scripts/assets/.models")
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from rembg import remove, new_session
from scipy import ndimage

INK = (0x16, 0x00, 0x01)
CREAM = (0xfa, 0xe2, 0xbe)
_sess = None


def session():
    global _sess
    if _sess is None:
        _sess = new_session("u2net")
    return _sess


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


def cut(rgb, keep=None, trace=None, trace_only=False, alpha=None):
    """rembg matte (or a given alpha), firmed, optionally unioned with a hand trace and limited to a keep mask;
    islands dropped, enclosed holes filled, cropped to the subject."""
    a = alpha.astype(float) if alpha is not None else np.asarray(remove(rgb, session=session()).convert("RGBA"))[..., 3].astype(float)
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
    """Hard ink offset shadow down-right (the silhouette, not a blur), baked into a canvas padded by `off`."""
    w, h = img.size
    sil = img.getchannel("A").point(lambda v: 255 if v > 128 else 0).filter(ImageFilter.GaussianBlur(0.6))
    canvas = Image.new("RGBA", (w + off, h + off), (0, 0, 0, 0))
    if bake:
        canvas.paste(Image.new("RGBA", (w, h), INK + (255,)), (off, off), sil)
    canvas.alpha_composite(img, (0, 0))
    return canvas
