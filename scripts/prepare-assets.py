from pathlib import Path
from PIL import Image, ImageEnhance, ImageOps

ROOT = Path(__file__).resolve().parents[1]
GEN = ROOT / "assets/images/generated"
OUT = ROOT / "assets/images"
RIGS = OUT / "rigs"
RIGS.mkdir(parents=True, exist_ok=True)

SOURCES = {
    "drillship": GEN / "media-generation-16-9-widescreen-cinematic-indu-0-112140e2-fc99-42c7-aa23-f4cc9b782fc1.webp",
    "semi": GEN / "media-generation-4-3-landscape-cinematic-indust-0-a5913a22-4c53-4401-96ca-a7eec274d44f.webp",
    "jackup": GEN / "media-generation-4-3-landscape-cinematic-indust-0-2bccbba0-db89-4d51-afb5-f51756d30602.webp",
    "land": GEN / "media-generation-4-3-landscape-cinematic-indust-0-12ceb961-7849-4598-830b-b975bf04f069.webp",
}


def crop_ratio(image, ratio, focal_x=0.5, focal_y=0.5, zoom=1.0):
    width, height = image.size
    current = width / height
    if current > ratio:
        crop_w = int(height * ratio / zoom)
        crop_h = int(height / zoom)
    else:
        crop_w = int(width / zoom)
        crop_h = int(width / ratio / zoom)
    left = int((width - crop_w) * focal_x)
    top = int((height - crop_h) * focal_y)
    left = max(0, min(left, width - crop_w))
    top = max(0, min(top, height - crop_h))
    return image.crop((left, top, left + crop_w, top + crop_h))


def grade(image, brightness=1.0, color=1.0, contrast=1.0, overlay=None, alpha=0.0):
    result = image.convert("RGB")
    result = ImageEnhance.Brightness(result).enhance(brightness)
    result = ImageEnhance.Color(result).enhance(color)
    result = ImageEnhance.Contrast(result).enhance(contrast)
    if overlay and alpha:
        tint = Image.new("RGB", result.size, overlay)
        result = Image.blend(result, tint, alpha)
    return result


def save_variant(source_key, destination, size, focal=(0.5, 0.5), zoom=1.0,
                 mirror=False, **grade_kwargs):
    with Image.open(SOURCES[source_key]) as source:
        image = ImageOps.mirror(source) if mirror else source.copy()
        image = crop_ratio(image, size[0] / size[1], focal[0], focal[1], zoom)
        image = image.resize(size, Image.Resampling.LANCZOS)
        image = grade(image, **grade_kwargs)
        image.save(destination, "WEBP", quality=82, method=6)
    print(destination.relative_to(ROOT), destination.stat().st_size)


save_variant("drillship", OUT / "hero-drillship.webp", (1920, 1080),
             focal=(0.56, 0.46), contrast=1.03)
save_variant("drillship", RIGS / "apex-voyager.webp", (1200, 900),
             focal=(0.58, 0.48), zoom=1.04, contrast=1.04)
save_variant("drillship", RIGS / "apex-horizon.webp", (1200, 900),
             focal=(0.42, 0.44), zoom=1.12, mirror=True,
             brightness=1.13, color=0.9, contrast=1.02,
             overlay=(37, 99, 235), alpha=0.08)

save_variant("semi", RIGS / "apex-sentinel.webp", (1200, 900),
             focal=(0.56, 0.48), contrast=1.04)
save_variant("semi", RIGS / "apex-tempest.webp", (1200, 900),
             focal=(0.46, 0.5), zoom=1.1, mirror=True,
             brightness=1.1, color=0.86, contrast=1.01,
             overlay=(13, 148, 136), alpha=0.1)

save_variant("jackup", RIGS / "apex-falcon.webp", (1200, 900),
             focal=(0.52, 0.48), contrast=1.03)
save_variant("jackup", RIGS / "apex-osprey.webp", (1200, 900),
             focal=(0.48, 0.46), zoom=1.12, mirror=True,
             brightness=0.88, color=0.7, contrast=1.09,
             overlay=(30, 58, 95), alpha=0.16)

save_variant("land", RIGS / "apex-titan-7.webp", (1200, 900),
             focal=(0.58, 0.5), contrast=1.04)
save_variant("land", RIGS / "apex-nomad-12.webp", (1200, 900),
             focal=(0.44, 0.52), zoom=1.12, mirror=True,
             brightness=1.04, color=1.06, contrast=1.02,
             overlay=(22, 101, 52), alpha=0.09)
