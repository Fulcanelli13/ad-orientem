"""Optimize oversized raster-in-SVG and PNG icons in app/assets/mass-live-icons/.
Downscales embedded PNGs > 128px to crisp 128x128 (4x retina for 32px rails)
8-bit quantized RGBA PNGs while preserving exact filenames and SVG wrappers.
"""
import base64
import io
import os
import re
from PIL import Image

ICON_DIR = os.path.join("app", "assets", "mass-live-icons")
MAX_DIM = 128
DATA_RE = re.compile(r"(data:image/png;base64,)([A-Za-z0-9+/=\s]+)")

def shrink_png_bytes(raw: bytes, max_dim: int = MAX_DIM) -> bytes:
    im = Image.open(io.BytesIO(raw)).convert("RGBA")
    if im.width > max_dim or im.height > max_dim:
        im.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
    # Quantize with alpha-preserving FASTOCTREE (256 colors max)
    q = im.quantize(colors=128, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    out = io.BytesIO()
    q.save(out, format="PNG", optimize=True)
    best = out.getvalue()
    if len(best) < len(raw):
        return best
    return raw

before_total = 0
after_total = 0
changed = 0

for fname in sorted(os.listdir(ICON_DIR)):
    fpath = os.path.join(ICON_DIR, fname)
    if not os.path.isfile(fpath):
        continue
    sz = os.path.getsize(fpath)
    before_total += sz
    if fname.endswith(".svg"):
        txt = open(fpath, "r", encoding="utf-8").read()
        if "data:image/png;base64," not in txt:
            after_total += sz
            continue
        def repl(m):
            prefix, b64 = m.group(1), re.sub(r"\s+", "", m.group(2))
            raw = base64.b64decode(b64)
            shrunk = shrink_png_bytes(raw)
            return prefix + base64.b64encode(shrunk).decode("ascii")
        new_txt = DATA_RE.sub(repl, txt)
        if len(new_txt.encode("utf-8")) < sz:
            with open(fpath, "w", encoding="utf-8", newline="\n") as f:
                f.write(new_txt)
            changed += 1
            after_total += len(new_txt.encode("utf-8"))
        else:
            after_total += sz
    elif fname.endswith(".png") and sz > 12_000:
        raw = open(fpath, "rb").read()
        shrunk = shrink_png_bytes(raw)
        if len(shrunk) < sz:
            with open(fpath, "wb") as f:
                f.write(shrunk)
            changed += 1
            after_total += len(shrunk)
        else:
            after_total += sz
    else:
        after_total += sz

print(f"Optimized {changed} icon files: {before_total/1024:.1f} KB -> {after_total/1024:.1f} KB ({100*(1 - after_total/before_total):.1f}% reduction)")
