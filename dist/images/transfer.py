from pathlib import Path

from PIL import Image, ImageOps

image_dir = Path(__file__).resolve().parent

for source in sorted(image_dir.rglob("*")):
    if source.suffix.lower() not in {".png", ".jpg", ".jpeg"}:
        continue

    target = source.with_suffix(".webp")
    if target.exists():
        continue

    image = ImageOps.exif_transpose(Image.open(source))
    image.thumbnail((1200, 1200), Image.Resampling.LANCZOS)
    image = image.convert("RGBA" if "A" in image.getbands() else "RGB")
    image.save(target, "WEBP", quality=84, method=6)
    print(f"[√] {source.name} -> {target.name}")