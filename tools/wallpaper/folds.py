"""Draws the default wallpaper: broad folds of light, in day and night versions.

Everything is computed here, so the artwork carries no third-party licence.

    pip install numpy pillow
    python folds.py --out ../../public/wallpapers
"""

import argparse
from pathlib import Path

import numpy as np
from PIL import Image

# Each fold: height at the left, tilt, then waves as (size, frequency, phase), then its colours
# from the lit crest down into the valley.
FOLDS = [
    (0.30, -0.10, [(0.085, 0.95, 0.4), (0.022, 2.3, 1.9)], ["#8fd3ff", "#3c8df0", "#2350c8"]),
    (0.47, -0.17, [(0.110, 0.80, 2.2), (0.026, 2.1, 0.3)], ["#a7b4ff", "#6a5cf0", "#3a2bb4"]),
    (0.60, -0.10, [(0.120, 0.90, 3.9), (0.022, 2.6, 2.5)], ["#ffb3e6", "#d44fc9", "#7a2bb0"]),
    (0.79, -0.20, [(0.100, 0.85, 5.2), (0.024, 2.2, 4.1)], ["#ffc7a0", "#ff6f7d", "#c42a86"]),
    (0.97, -0.21, [(0.090, 1.05, 0.9), (0.018, 2.9, 0.8)], ["#ffe3a8", "#ffa04f", "#ee4d5f"]),
]
SKY = {"day": ["#0f3f9e", "#2f86e6", "#9fdcff"], "night": ["#040818", "#0b1b46", "#1c3f86"]}


def rgb(value):
    channels = [int(value[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return np.array(channels, np.float32) ** 2.2


def ramp(colours, t):
    """Smooth blend through three colours, in linear light."""
    a, b, c = (rgb(colour) for colour in colours)
    t = np.clip(t, 0, 1)[..., None]
    return (1 - t) ** 2 * a + 2 * t * (1 - t) * (2 * b - (a + c) / 2) + t**2 * c


def draw(width, height, mood):
    aspect = width / height
    y, x = np.mgrid[0:height, 0:width].astype(np.float32)
    # Portrait shows the middle of the same picture, so the folds keep their proportions.
    u = 0.5 + (x / width - 0.5) * aspect / 1.6
    v = y / height
    image = ramp(SKY[mood], v * 1.5)
    pixel = 1 / height

    for top, tilt, waves, colours in FOLDS:
        edge = top + tilt * (u - 0.15)
        slope = np.full_like(u, tilt)
        for size, frequency, phase in waves:
            angle = 2 * np.pi * frequency * u + phase
            edge += size * np.sin(angle)
            slope += size * 2 * np.pi * frequency * np.cos(angle)
        depth = (v - edge) / np.sqrt(1 + (slope * 0.55) ** 2)

        # The fold in front darkens what is behind it, close to its edge.
        image *= (1 - 0.42 * np.exp(-np.clip(-depth, 0, None) / 0.075))[..., None]

        body = ramp(colours, 0.02 + depth * 2.5 + 0.10 * np.sin(2 * np.pi * (u * 0.7 + depth * 1.3)))
        facing = 0.5 - 0.5 * np.tanh(slope * 2.2)
        body *= (0.74 + 0.5 * facing)[..., None]
        crest = np.exp(-np.clip(depth, 0, None) / 0.010) * (0.12 + 0.5 * facing)
        glow = np.exp(-np.clip(depth, 0, None) / 0.07) * 0.22 * facing
        body += (crest + glow)[..., None] * (0.35 + 0.65 * rgb(colours[0]))
        if mood == "night":
            shade = np.exp(-np.clip(depth, 0, None) / 0.16)
            grey = body.mean(axis=-1, keepdims=True)
            moonlit = 0.45 * body + 0.55 * grey * np.array([0.62, 0.55, 1.6], np.float32)
            body = moonlit * (0.04 + 0.34 * shade)[..., None]

        cover = np.clip(depth / (1.5 * pixel) + 0.5, 0, 1)[..., None]
        image = image * (1 - cover) + body * cover

    shown = np.clip(image, 0, 1) ** (1 / 2.2)
    shown += np.random.default_rng(3).normal(0, 0.0045, shown.shape[:2])[..., None]  # hides banding
    return Image.fromarray((np.clip(shown, 0, 1) * 255 + 0.5).astype(np.uint8))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", type=Path, required=True)
    out = parser.parse_args().out
    out.mkdir(parents=True, exist_ok=True)
    for mood in ("day", "night"):
        picture = draw(2880, 1800, mood)
        for name, size in (("2880", (2880, 1800)), ("1920", (1920, 1200)), ("thumb", (360, 225))):
            picture.resize(size, Image.Resampling.LANCZOS).save(out / f"folds-{mood}-{name}.avif", quality=68, speed=4)
        draw(1170, 2532, mood).save(out / f"folds-{mood}-portrait.avif", quality=64, speed=4)


if __name__ == "__main__":
    main()
