"""Fit your Escanor-walk art onto the scene's canvases.

    python scripts/escanor-walk-fit.py

Reads any-size PNGs (transparent background) from art/escanor-walk/source/ and writes them, scaled and placed,
to public/art/escanor-walk/ where the scene picks them up. You don't need to match the templates by hand:

  escanor-body.png          eyes -> the glint points, boots -> the ground line (found automatically)
  escanor-cape.png          top centre -> behind the shoulders
  boot.png                  sole -> the ground, toe pointing left; the leg is extended off the top
  estarossa-back.png        bottom -> bottom edge, centred
  estarossa-eyes-calm.png   the eye strip before the shock (eye line found automatically)
  estarossa-eyes-shock.png  the eye strip after the shock (tiny pupils)
  estarossa-bangs.png       hair hanging over the strip (optional)

Silhouettes are turned solid black with clean edges. Missing files are skipped.
"""
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'art', 'escanor-walk', 'source')
OUT = os.path.join(ROOT, 'public', 'art', 'escanor-walk')

# Scene boxes (scene units) and canvas sizes (px); must match src/scenes/escanor-walk-test/drawn.tsx
BOX = {
    'escanor-body': ((-90, -260, 780, 1270), (1950, 3175)),
    'escanor-cape': ((-90, -260, 780, 1270), (1950, 3175)),
    'boot': ((-380, -1700, 740, 1720), (1480, 3440)),
    'estarossa-back': ((-60, 0, 720, 1000), (1440, 2000)),
    'estarossa-eyes-calm': ((-90, 760, 1260, 480), (2520, 960)),
    'estarossa-eyes-shock': ((-90, 760, 1260, 480), (2520, 960)),
    'estarossa-bangs': ((-90, 760, 1260, 480), (2520, 960)),
}
ESCANOR_EYE = (300, 102)  # midpoint of the two glint points (art.tsx ESCANOR_EYES)
FEET_Y = 1000


def load(name):
    path = os.path.join(SRC, name + '.png')
    if not os.path.exists(path):
        return None
    im = Image.open(path).convert('RGBA')
    a = np.array(im)
    # a white background (no transparency) becomes transparent
    if (a[..., 3] > 250).mean() > 0.97:
        white = a[..., :3].min(axis=2) > 235
        a[white, 3] = 0
    ys, xs = np.nonzero(a[..., 3] > 20)
    return Image.fromarray(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1])


def place(name, img, scale_px, left_px, top_px, silhouette):
    """paste img scaled by scale_px (canvas px per source px) with its top-left at (left_px, top_px)"""
    (_, (cw, ch)) = BOX[name]
    w, h = max(1, round(img.width * scale_px)), max(1, round(img.height * scale_px))
    big = img.resize((w, h), Image.LANCZOS)
    if silhouette:
        alpha = np.array(big)[..., 3].astype(float) / 255
        alpha = np.clip((alpha - 0.5) * 3 + 0.5, 0, 1)  # crisp edges after upscaling
        arr = np.zeros((h, w, 4), np.uint8)
        arr[..., 3] = (alpha * 255).astype(np.uint8)
        big = Image.fromarray(arr)
    else:
        big = big.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
    canvas = Image.new('RGBA', (cw, ch), (0, 0, 0, 0))
    # crop whatever falls outside the canvas, then composite (keeps soft edges exact)
    lx, ty = round(left_px), round(top_px)
    cx0, cy0 = max(0, -lx), max(0, -ty)
    cx1, cy1 = min(w, cw - lx), min(h, ch - ty)
    if cx1 > cx0 and cy1 > cy0:
        canvas.alpha_composite(big.crop((cx0, cy0, cx1, cy1)), (lx + cx0, ty + cy0))
    return canvas


def units_to_px(name):
    (x, y, w, h), (cw, ch) = BOX[name]
    k = cw / w
    return lambda ux, uy: ((ux - x) * k, (uy - y) * k), k


def fit_body(img):
    m = np.array(img)[..., 3] > 128
    rows = [np.nonzero(r)[0] for r in m]
    widths = np.array([len(r) for r in rows])
    top = int(np.argmax(widths > 0))
    # the neck: narrowest row between 4% and 15% of the height, below the head
    lo, hi = top + int(0.04 * len(m)), top + int(0.15 * len(m))
    neck = lo + int(np.argmin(widths[lo:hi]))
    eye_y = top + 0.62 * (neck - top)
    r = rows[int(eye_y)]
    head_x = (r.min() + r.max()) / 2
    # feet: lowest row with solid body near the head's column (ignores a weapon hanging lower at the side)
    W = m.shape[1]
    band = m[:, int(max(0, head_x - 0.3 * W)):int(min(W, head_x + 0.3 * W))]
    feet = int(np.nonzero(band.sum(axis=1) > 0.04 * W)[0].max())
    to_px, k = units_to_px('escanor-body')
    scale_units = (FEET_Y - ESCANOR_EYE[1]) / (feet - eye_y)
    s = scale_units * k
    ex, ey = to_px(*ESCANOR_EYE)
    print(f'    head x {head_x:.0f}, eyes y {eye_y:.0f}, feet y {feet} (source px)')
    return place('escanor-body', img, s, ex - head_x * s, ey - eye_y * s, True)


def fit_cape(img):
    to_px, k = units_to_px('escanor-cape')
    s = 560 / img.width * k
    x, y = to_px(300, 196)
    return place('escanor-cape', img, s, x - img.width * s / 2, y, True)


def fit_boot(img):
    to_px, k = units_to_px('boot')
    s = 600 / img.width * k
    x0, y0 = to_px(-350, 0)
    canvas = place('boot', img, s, x0, y0 - img.height * s, True)
    # extend the leg straight up to the top of the canvas
    a = np.array(canvas)
    filled = np.nonzero(a[..., 3].max(axis=1) > 0)[0]
    if len(filled):
        first = filled.min()
        a[:first] = a[first + 6]
    return Image.fromarray(a)


def fit_back(img):
    to_px, k = units_to_px('estarossa-back')
    s = 760 / img.width * k
    x, y = to_px(300, 1000)
    return place('estarossa-back', img, s, x - img.width * s / 2, y - img.height * s, True)


def eye_line(img):
    a = np.array(img).astype(float)
    lum = a[..., :3].mean(axis=2)
    dark = (lum < 70) & (a[..., 3] > 200)
    W = dark.shape[1]
    dark[:, :int(0.1 * W)] = False
    dark[:, int(0.9 * W):] = False
    ys = np.nonzero(dark)[0]
    return float(np.median(ys)) if len(ys) else img.height / 2


def fit_strip(name, img, ref_eye=None):
    to_px, k = units_to_px(name)
    s = 1320 / img.width * k
    ey = eye_line(img) if ref_eye is None else ref_eye
    x, y = to_px(540, 1000)
    print(f'    eye line y {ey:.0f} (source px)')
    return place(name, img, s, x - img.width * s / 2, y - ey * s, False)


def fit_bangs(img, face_img):
    to_px, k = units_to_px('estarossa-bangs')
    s = 1320 * 1.05 / img.width * k
    x, y = to_px(540, 1000)
    # the tips hang to just above the eyes
    return place('estarossa-bangs', img, s, x - img.width * s / 2, y - 70 * k - img.height * s, False)


def main():
    os.makedirs(OUT, exist_ok=True)
    jobs = [
        ('escanor-body', fit_body),
        ('escanor-cape', fit_cape),
        ('boot', fit_boot),
        ('estarossa-back', fit_back),
        ('estarossa-eyes-calm', lambda im: fit_strip('estarossa-eyes-calm', im)),
        ('estarossa-eyes-shock', lambda im: fit_strip('estarossa-eyes-shock', im)),
        ('estarossa-bangs', lambda im: fit_bangs(im, None)),
    ]
    for name, fn in jobs:
        img = load(name)
        if img is None:
            print(f'  skip   {name} (no art/escanor-walk/source/{name}.png)')
            continue
        print(f'  fit    {name}  ({img.width} x {img.height} source)')
        fn(img).save(os.path.join(OUT, name + '.png'))
    print(f'\n-> {os.path.relpath(OUT, ROOT)}  (refresh Studio with F5)')


if __name__ == '__main__':
    sys.exit(main())
