"""Grades the raw renders and writes the web versions.

    python export.py --renders ./renders --out ../../public/wallpapers

Expects day.png, night.png, day-portrait.png and night-portrait.png in the renders folder.
"""

import argparse
from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance

LANDSCAPE = [("1920", 1920), ("2880", 2880), ("thumb", 360)]


def grade(image, mood):
    """Deepens the upper sky and lifts saturation, in display space."""
    pixels = np.asarray(image.convert("RGB")).astype(np.float32) / 255
    height = np.linspace(1, 0, pixels.shape[0])[:, None, None] ** 1.6
    tint = np.array([0.60, 0.86, 1.0] if mood == "day" else [0.50, 0.56, 0.82], np.float32)
    strength = 0.75 if mood == "day" else 0.9
    pixels *= 1 - strength * height * (1 - tint)
    graded = Image.fromarray((np.clip(pixels, 0, 1) * 255 + 0.5).astype(np.uint8))
    graded = ImageEnhance.Color(graded).enhance(1.22 if mood == "day" else 1.08)
    return ImageEnhance.Contrast(graded).enhance(1.07)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--renders", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    for mood in ("day", "night"):
        source = args.renders / f"{mood}.png"
        if source.exists():
            graded = grade(Image.open(source), mood)
            for name, width in LANDSCAPE:
                size = (width, round(graded.height * width / graded.width))
                graded.resize(size, Image.Resampling.LANCZOS).save(args.out / f"terraces-{mood}-{name}.avif", quality=58, speed=4)
        source = args.renders / f"{mood}-portrait.png"
        if source.exists():
            graded = grade(Image.open(source), mood)
            graded.save(args.out / f"terraces-{mood}-portrait.avif", quality=52, speed=4)


if __name__ == "__main__":
    main()
