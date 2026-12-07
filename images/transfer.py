from PIL import Image, ImageOps

image = ImageOps.exif_transpose(Image.open("images/placeholder-800x450.png"))
image.thumbnail((1200, 1200), Image.Resampling.LANCZOS)
image = image.convert("RGBA" if "A" in image.getbands() else "RGB")
image.save("images/placeholder-800x450.webp", "WEBP", quality=84, method=6)