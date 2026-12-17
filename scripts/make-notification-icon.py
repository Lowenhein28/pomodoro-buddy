# Makes the small notification icon (white tomato, eyes and smile cut out) from icons/icon-512.png.
# Android only uses the shape of this icon. Run: python scripts/make-notification-icon.py
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parent.parent
src = Image.open(root / "icons" / "icon-512.png").convert("RGBA")
px = src.load()
for y in range(src.height):
    for x in range(src.width):
        r, g, b, a = px[x, y]
        dark = (r + g + b) / 3 < 55 and r > b  # eyes and smile (brown), not the green stem
        px[x, y] = (255, 255, 255, 0 if (a < 128 or dark) else 255)

sizes = {"mdpi": 24, "hdpi": 36, "xhdpi": 48, "xxhdpi": 72, "xxxhdpi": 96}
for name, size in sizes.items():
    out = root / "android" / "app" / "src" / "main" / "res" / f"drawable-{name}"
    out.mkdir(parents=True, exist_ok=True)
    src.resize((size, size), Image.LANCZOS).save(out / "ic_stat_kamatis.png")
print("wrote ic_stat_kamatis.png in", len(sizes), "sizes")
