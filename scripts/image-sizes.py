"""
Makes the smaller copies of every site photo that phones and small slots load
(public/images/site/<name>.webp -> public/images/site/sized/<name>-<width>.webp).
Run after adding or replacing a photo:  python3 scripts/image-sizes.py
The widths must match lib/image-loader.ts.
"""
from pathlib import Path
from PIL import Image

WIDTHS = [160, 320, 480, 768, 1080, 1536]
SRC = Path(__file__).resolve().parent.parent / "public" / "images" / "site"
OUT = SRC / "sized"
OUT.mkdir(exist_ok=True)
for f in sorted(SRC.glob("*.webp")):
    im = Image.open(f).convert("RGB")
    for w in WIDTHS:
        tw = min(w, im.width)
        th = round(im.height * tw / im.width)
        # Line drawings compress badly: a lower setting keeps them light without visible loss
        q = 46 if "drawing" in f.stem else 62 if w >= 1080 else 68
        im.resize((tw, th), Image.LANCZOS).save(OUT / f"{f.stem}-{w}.webp", "WEBP", quality=q, method=6)
    print(f.name, [round((OUT / f"{f.stem}-{w}.webp").stat().st_size / 1024) for w in WIDTHS])
