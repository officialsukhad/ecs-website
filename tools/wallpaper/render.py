"""Renders the desktop wallpaper: a small CPU path tracer over a terraced block landscape.

Everything in the picture is generated here, so the artwork carries no third-party licence.

    pip install numba numpy pillow
    python render.py --mood day   --width 2880 --height 1800 --spp 64 --out day.png
    python render.py --mood night --width 2880 --height 1800 --spp 96 --out night.png
"""

import argparse
import math

import numpy as np
from numba import njit, prange
from PIL import Image

N = 1024  # the world is N x N columns of blocks
WATER = 6.0


def fbm(rng, n, base, octaves, gain=0.5):
    """Tileable-enough value noise, summed over octaves and bicubically smoothed."""
    out = np.zeros((n, n), np.float32)
    amp, total, cells = 1.0, 0.0, base
    for _ in range(octaves):
        grid = rng.random((cells + 3, cells + 3)).astype(np.float32)
        img = Image.fromarray(grid, mode="F").resize((n, n), Image.Resampling.BICUBIC)
        out += amp * np.asarray(img)
        total += amp
        amp *= gain
        cells *= 2
    return out / total


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def build_world(seed):
    rng = np.random.default_rng(seed)
    y, x = np.mgrid[0:N, 0:N].astype(np.float32)
    hills = fbm(rng, N, 5, 5)
    ridges = 1 - np.abs(2 * fbm(rng, N, 4, 5) - 1)
    warp = (fbm(rng, N, 4, 3) - 0.5) * 190

    # A lake runs from the foreground towards the horizon, curving as it goes.
    centre = 560 + 120 * np.sin(y / 210.0) + warp * 0.55
    dist = np.abs(x - centre)
    valley = smooth(26, 330, dist)
    depth = smooth(120, 900, y)
    height = 2 + valley * (18 + 62 * hills) + valley**2 * depth * 175 * np.clip(ridges - 0.32, 0, 1) ** 1.25
    height += (hills - 0.5) * 10
    # Near ground stays low so the camera looks over it.
    height = np.where(y < 150, np.minimum(height, 10 + (y / 150) * 44), height)

    step = np.where(height > 60, 4.0, 2.0)
    height = np.round(height / step) * step
    height = np.maximum(height, 1.0).astype(np.float32)

    tone = fbm(rng, N, 24, 3).astype(np.float32)
    jitter = rng.random((N, N)).astype(np.float32)

    # Lanterns: small lit settlements that hug the shoreline.
    lamp = np.zeros((N, N), np.uint8)
    shore = (height > WATER) & (height <= 24)
    cluster = fbm(rng, N, 26, 2)
    chance = np.where(cluster > 0.60, 0.016, 0.0007)
    lamp[shore & (rng.random((N, N)) < chance) & (y > 60)] = 1
    return height, tone, jitter, lamp


@njit(fastmath=True)
def trace(H, ox, oy, oz, dx, dy, dz, tmax):
    """March a ray through the columns. Returns t, axis hit (0 x, 1 y, 2 top, 3 water, -1 miss), cell."""
    hmax = 215.0
    t0 = 0.0
    if oz > hmax:
        if dz >= 0:
            return 1e9, -1, 0, 0
        t0 = (hmax - oz) / dz
    for o, d in ((ox, dx), (oy, dy)):
        if abs(d) < 1e-9:
            if o < 0 or o >= N:
                return 1e9, -1, 0, 0
        else:
            a, b = (0 - o) / d, (N - 1e-3 - o) / d
            if a > b:
                a, b = b, a
            t0 = max(t0, a)
            tmax = min(tmax, b)
    if t0 >= tmax:
        return 1e9, -1, 0, 0
    t0 += 1e-4
    px, py = ox + dx * t0, oy + dy * t0
    ix, iy = min(max(int(px), 0), N - 1), min(max(int(py), 0), N - 1)
    sx = 1 if dx > 0 else -1
    sy = 1 if dy > 0 else -1
    tdx = abs(1 / dx) if abs(dx) > 1e-9 else 1e18
    tdy = abs(1 / dy) if abs(dy) > 1e-9 else 1e18
    tx = ((ix + (sx > 0)) - ox) / dx if abs(dx) > 1e-9 else 1e18
    ty = ((iy + (sy > 0)) - oy) / dy if abs(dy) > 1e-9 else 1e18
    t, axis = t0, 2
    while t < tmax:
        z = oz + dz * t
        h = H[iy, ix]
        ground = h if h > WATER else WATER
        if z < ground - 1e-4 and axis != 2:
            return t, axis, ix, iy
        tn = min(tx, ty)
        if dz < 0:
            tt = (ground - oz) / dz
            if tt >= t - 1e-4 and tt <= tn:
                return tt, (2 if h > WATER else 3), ix, iy
        elif z > hmax:
            return 1e9, -1, 0, 0
        t = tn
        if tx < ty:
            tx += tdx
            ix += sx
            axis = 0
        else:
            ty += tdy
            iy += sy
            axis = 1
        if ix < 0 or iy < 0 or ix >= N or iy >= N:
            return 1e9, -1, 0, 0
    return 1e9, -1, 0, 0


@njit(fastmath=True)
def mix3(a, b, t):
    return a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t


@njit(fastmath=True)
def sky(P, dx, dy, dz):
    up = max(dz, 0.0)
    r, g, b = mix3(P[0], P[1], 1 - math.exp(-2.4 * up**0.85))
    c = dx * P[3, 0] + dy * P[3, 1] + dz * P[3, 2]
    c = max(c, 0.0)
    glow = 0.55 * c**6 + 0.9 * c**40
    r, g, b = r + P[4, 0] * glow, g + P[4, 1] * glow, b + P[4, 2] * glow
    return r, g, b


@njit(fastmath=True)
def albedo(P, axis, h, tone, jit, z):
    v = 0.86 + 0.28 * jit
    if axis == 2:
        t = min(1.0, max(0.0, (h - 10) / 120 + (tone - 0.5) * 1.5))
        if t < 0.42:
            r, g, b = mix3(P[5], P[6], t / 0.42)
        else:
            r, g, b = mix3(P[6], P[7], (t - 0.42) / 0.58)
    else:
        band = 0.80 + 0.2 * (int(z / 2) % 2)
        r, g, b = P[8, 0] * band, P[8, 1] * band, P[8, 2] * band
    return r * v, g * v, b * v


@njit(fastmath=True)
def shade(H, T, J, L, P, lamps, starts, ox, oy, oz, dx, dy, dz, night):
    """Radiance along one path: primary hit, sun, sky bounce, and an optional water reflection."""
    r = g = b = 0.0
    wr = wg = wb = 1.0
    first = True
    for bounce in range(4):
        t, axis, ix, iy = trace(H, ox, oy, oz, dx, dy, dz, 5000.0)
        if axis < 0:
            sr, sg, sb = sky(P, dx, dy, dz)
            return r + wr * sr, g + wg * sg, b + wb * sb
        px, py, pz = ox + dx * t, oy + dy * t, oz + dz * t

        # Distance haze, denser close to the water.
        if first:
            dens = P[9, 0] * (0.42 + 0.58 * math.exp(-max(pz - WATER, 0) / P[9, 1]))
            f = 1 - math.exp(-((t * dens) ** 1.35))
            fr, fg, fb = sky(P, dx, dy, max(dz, 0.015))
            r += wr * f * fr
            g += wg * f * fg
            b += wb * f * fb
            wr, wg, wb = wr * (1 - f), wg * (1 - f), wb * (1 - f)

        if axis == 3:
            # Water: mirror with a light ripple, tinted by depth.
            cosv = min(1.0, max(0.0, -dz))
            fres = 0.06 + 0.94 * (1 - cosv) ** 4
            r += wr * (1 - fres) * P[10, 0]
            g += wg * (1 - fres) * P[10, 1]
            b += wb * (1 - fres) * P[10, 2]
            wr, wg, wb = wr * fres, wg * fres, wb * fres
            rough = 0.016
            dx += rough * (np.random.random() - 0.5)
            dy += rough * (np.random.random() - 0.5)
            dz = abs(dz) + 0.02 * np.random.random()
            n = math.sqrt(dx * dx + dy * dy + dz * dz)
            dx, dy, dz = dx / n, dy / n, dz / n
            ox, oy, oz = px, py, WATER + 1e-3
            continue
        first = False

        if L[iy, ix] and night > 0:
            glow = 7.0 if bounce == 0 else 5.0
            return r + wr * glow * P[11, 0], g + wg * glow * P[11, 1], b + wb * glow * P[11, 2]

        nx = ny = nz = 0.0
        if axis == 0:
            nx = -1.0 if dx > 0 else 1.0
        elif axis == 1:
            ny = -1.0 if dy > 0 else 1.0
        else:
            nz = 1.0
        ar, ag, ab = albedo(P, axis, H[iy, ix], T[iy, ix], J[iy, ix], pz)
        wr, wg, wb = wr * ar, wg * ag, wb * ab
        ox, oy, oz = px + nx * 2e-3, py + ny * 2e-3, pz + nz * 2e-3

        # Sun or moon, with a soft edge.
        s = P[9, 2]
        lx = P[3, 0] + s * (np.random.random() - 0.5)
        ly = P[3, 1] + s * (np.random.random() - 0.5)
        lz = P[3, 2] + s * (np.random.random() - 0.5)
        n = math.sqrt(lx * lx + ly * ly + lz * lz)
        lx, ly, lz = lx / n, ly / n, lz / n
        nl = nx * lx + ny * ly + nz * lz
        if nl > 0:
            if trace(H, ox, oy, oz, lx, ly, lz, 900.0)[1] < 0:
                r += wr * P[2, 0] * nl
                g += wg * P[2, 1] * nl
                b += wb * P[2, 2] * nl

        # One lantern picked from the surrounding tiles.
        if night > 0:
            cx, cy = int(px) // 16, int(py) // 16
            total = 0
            for yy in range(max(cy - 1, 0), min(cy + 2, N // 16)):
                for xx in range(max(cx - 1, 0), min(cx + 2, N // 16)):
                    k = yy * (N // 16) + xx
                    total += starts[k + 1] - starts[k]
            if total > 0:
                pick = int(np.random.random() * total)
                for yy in range(max(cy - 1, 0), min(cy + 2, N // 16)):
                    for xx in range(max(cx - 1, 0), min(cx + 2, N // 16)):
                        k = yy * (N // 16) + xx
                        c = starts[k + 1] - starts[k]
                        if 0 <= pick < c:
                            q = lamps[starts[k] + pick]
                            vx = q[0] + 0.5 - ox
                            vy = q[1] + 0.5 - oy
                            vz = q[2] + 0.6 - oz
                            d2 = vx * vx + vy * vy + vz * vz + 0.6
                            d = math.sqrt(d2)
                            cl = max(0.0, (nx * vx + ny * vy + nz * vz) / d)
                            e = night * total * cl / d2
                            if e > 0 and d > 1.2:
                                tt = trace(H, ox, oy, oz, vx / d, vy / d, vz / d, d - 0.9)
                                if tt[1] >= 0:
                                    e = 0.0
                            r += wr * e * P[11, 0]
                            g += wg * e * P[11, 1]
                            b += wb * e * P[11, 2]
                        pick -= c

        if bounce >= 2:
            break
        # Cosine-weighted bounce towards the sky.
        a = 2 * math.pi * np.random.random()
        u = 2 * np.random.random() - 1
        q = math.sqrt(1 - u * u)
        dx, dy, dz = nx + q * math.cos(a), ny + q * math.sin(a), nz + u
        n = math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9
        dx, dy, dz = dx / n, dy / n, dz / n
    return r, g, b


@njit(parallel=True, fastmath=True)
def render(H, T, J, L, P, lamps, starts, cam, W, Ht, spp, night):
    out = np.zeros((Ht, W, 3), np.float32)
    cy, sy = math.cos(cam[3]), math.sin(cam[3])
    cp, sp = math.cos(cam[4]), math.sin(cam[4])
    for j in prange(Ht):
        np.random.seed(j * 7919 + 13)
        for i in range(W):
            r = g = b = 0.0
            for _ in range(spp):
                u = ((i + np.random.random()) / W - 0.5) * cam[5]
                v = (0.5 - (j + np.random.random()) / Ht) * cam[5] * Ht / W
                dy, dz = cp - v * sp, sp + v * cp
                dx = u
                dx, dy = dx * cy + dy * sy, -dx * sy + dy * cy
                n = math.sqrt(dx * dx + dy * dy + dz * dz)
                q = shade(H, T, J, L, P, lamps, starts, cam[0], cam[1], cam[2], dx / n, dy / n, dz / n, night)
                r += min(q[0], 9.0)
                g += min(q[1], 9.0)
                b += min(q[2], 9.0)
            out[j, i, 0], out[j, i, 1], out[j, i, 2] = r / spp, g / spp, b / spp
    return out


def unit(v):
    v = np.array(v, np.float64)
    return v / np.linalg.norm(v)


MOODS = {
    # horizon, zenith, sun colour, sun direction, glow, low, mid, high, cliff, (fog, fog height, sun size), water, lamp
    "day": [
        (0.86, 0.71, 0.55), (0.13, 0.33, 0.50), (3.5, 2.45, 1.35), unit((-0.80, 0.40, 0.27)), (0.60, 0.33, 0.10),
        (0.085, 0.165, 0.060), (0.37, 0.25, 0.060), (0.50, 0.37, 0.24), (0.27, 0.165, 0.105),
        (0.00080, 55, 0.05), (0.012, 0.055, 0.070), (1.0, 0.58, 0.2),
    ],
    "night": [
        (0.040, 0.082, 0.100), (0.005, 0.011, 0.024), (0.17, 0.25, 0.32), unit((0.55, 0.30, 0.42)), (0.030, 0.052, 0.062),
        (0.12, 0.22, 0.13), (0.30, 0.27, 0.13), (0.50, 0.48, 0.42), (0.25, 0.21, 0.18),
        (0.00085, 50, 0.05), (0.002, 0.009, 0.014), (1.0, 0.47, 0.12),
    ],
}


def tonemap(x, exposure):
    x = x * exposure
    x = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)
    return np.clip(x, 0, 1) ** (1 / 2.2)


def bloom(img, amount):
    bright = np.clip(img - 0.9, 0, 6)
    out = img.copy()
    for radius, k in ((3, 0.5), (14, 0.30), (48, 0.20)):
        sigma = radius * img.shape[1] / 2880
        out += amount * k * np.stack([blur(bright[..., c], sigma) for c in range(3)], -1)
    return out


def blur(a, sigma):
    """Gaussian blur through the FFT (Pillow cannot blur float images), padded so edges do not wrap."""
    pad = int(sigma * 4) + 1
    a = np.pad(a, pad)
    fy = np.fft.fftfreq(a.shape[0])[:, None]
    fx = np.fft.rfftfreq(a.shape[1])[None]
    k = np.exp(-2 * (math.pi * sigma) ** 2 * (fx**2 + fy**2))
    out = np.fft.irfft2(np.fft.rfft2(a) * k, s=a.shape)
    return out[pad:-pad, pad:-pad].astype(np.float32)


def add_stars(img, seed):
    """A sparse field that fades out towards the horizon."""
    rng = np.random.default_rng(seed)
    h, w = img.shape[:2]
    for _ in range(170):
        x, y = int(rng.integers(0, w)), int(rng.random() ** 1.5 * h * 0.36)
        size = max(1, round(w / 1900))
        if img[y, x].sum() < 0.25:
            img[y : y + size, x : x + size] += 0.05 + 0.34 * rng.random() ** 3 * (1 - y / (h * 0.40))
    return img


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--mood", choices=MOODS, default="day")
    ap.add_argument("--width", type=int, default=960)
    ap.add_argument("--height", type=int, default=600)
    ap.add_argument("--spp", type=int, default=16)
    ap.add_argument("--seed", type=int, default=37)
    ap.add_argument("--fov", type=float, default=1.25)
    ap.add_argument("--x", type=float, default=600)
    ap.add_argument("--z", type=float, default=92)
    ap.add_argument("--yaw", type=float, default=-0.06)
    ap.add_argument("--pitch", type=float, default=-0.02)
    ap.add_argument("--out", default="wallpaper.png")
    a = ap.parse_args()

    H, T, J, L = build_world(a.seed)
    P = np.zeros((12, 3))
    for i, row in enumerate(MOODS[a.mood]):
        P[i] = row
    ys, xs = np.nonzero(L)
    tile = (ys // 16) * (N // 16) + xs // 16
    order = np.argsort(tile, kind="stable")
    lamps = np.stack([xs, ys, H[ys, xs]], 1)[order].astype(np.float64)
    starts = np.searchsorted(tile[order], np.arange((N // 16) ** 2 + 1))
    night = 3.0 if a.mood == "night" else 0.0
    cam = np.array([a.x, 4.0, a.z, a.yaw, a.pitch, a.fov], np.float64)
    img = render(H, T, J, L, P, lamps, starts, cam, a.width, a.height, a.spp, night)
    if a.mood == "night":
        img = add_stars(bloom(img, 0.8), 3)
    img = tonemap(img, 0.82 if a.mood == "day" else 1.7)
    grain = np.random.default_rng(1).normal(0, 0.006, img.shape[:2])[..., None]
    Image.fromarray((np.clip(img + grain, 0, 1) * 255 + 0.5).astype(np.uint8)).save(a.out)


if __name__ == "__main__":
    main()
