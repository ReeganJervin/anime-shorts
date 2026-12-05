"""
Extracts transparent-background anime character sprites from the two Flow character sheets in Pawn-shop-art/.
Outputs clean RGBA PNGs into public/art/pawn-shop/characters/{jack,owner}/ for reversible use in Jack.tsx / Owner.tsx.

Usage: python scripts/extract-pawn-art.py
"""
import os
import cv2
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "art", "pawn-shop", "characters")


def flood_bg_alpha(bgr: np.ndarray, tol: int = 240) -> np.ndarray:
    """Compute an RGBA array where only exterior near-white background connected to borders is transparent."""
    h, w = bgr.shape[:2]
    # Background pixels are bright & low-saturation
    is_bright = (bgr[:, :, 0] >= tol) & (bgr[:, :, 1] >= tol) & (bgr[:, :, 2] >= tol)
    maxc = bgr.max(axis=2).astype(np.int16)
    minc = bgr.min(axis=2).astype(np.int16)
    is_bg_cand = (is_bright & ((maxc - minc) <= 18)).astype(np.uint8)

    # Connected components of background candidates; keep only components touching the outer border
    num, labels = cv2.connectedComponents(is_bg_cand, connectivity=4)
    border_labels = set()
    border_labels.update(labels[0, :].tolist())
    border_labels.update(labels[h - 1, :].tolist())
    border_labels.update(labels[:, 0].tolist())
    border_labels.update(labels[:, w - 1].tolist())
    border_labels.discard(0)

    ext_bg = np.isin(labels, list(border_labels))

    # Build smooth anti-aliased alpha: 0 on ext_bg, clean de-haloed transition on 1px fringe bordering ext_bg
    alpha = np.where(ext_bg, 0, 255).astype(np.uint8)
    dilated_bg = cv2.dilate(ext_bg.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=1).astype(bool)
    fringe = dilated_bg & (~ext_bg)
    # Feather anti-aliased neutral fringe pixels against white ink edge (eliminates grey halo on dark backgrounds)
    lum = (0.114 * bgr[:, :, 0] + 0.587 * bgr[:, :, 1] + 0.299 * bgr[:, :, 2])
    low_sat = (maxc - minc) <= 28
    fringe_alpha = np.clip((248.0 - lum) * (255.0 / 138.0), 0, 255).astype(np.uint8)
    alpha = np.where(fringe & low_sat & (lum > 110), fringe_alpha, alpha)

    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
    # Remove white halo on partially transparent fringe pixels
    mask_fringe = (alpha > 0) & (alpha < 255)
    if np.any(mask_fringe):
        a = alpha[mask_fringe][:, None] / 255.0
        # Un-premultiply from white background: fg = (px - 255*(1-a)) / a
        fg = (rgb[mask_fringe].astype(np.float32) - 255.0 * (1.0 - a)) / np.maximum(a, 0.15)
        rgb[mask_fringe] = np.clip(fg, 0, 255).astype(np.uint8)

    rgba = np.dstack([rgb, alpha])
    return rgba


def feather_bottom_rgba(rgba: np.ndarray, fade_h: int = 28) -> np.ndarray:
    """Soft-feather the bottom fade_h rows of opaque foreground pixels so busts blend smoothly."""
    ys = np.where(rgba[:, :, 3] > 8)[0]
    if len(ys) == 0:
        return rgba
    bottom_y = int(ys.max()) + 1
    top_y = max(0, bottom_y - fade_h)
    if bottom_y > top_y:
        for row in range(top_y, bottom_y):
            k = (bottom_y - row) / float(fade_h)
            rgba[row, :, 3] = (rgba[row, :, 3].astype(np.float32) * k).astype(np.uint8)
    return rgba


def save_largest_component(rgba: np.ndarray, box: tuple[int, int, int, int], out_path: str, pad: int = 4, feather_h: int = 0):
    """Crop box (x1,y1,x2,y2), isolate the primary foreground sprite (removes adjacent corner bleed), and save."""
    x1, y1, x2, y2 = box
    crop = rgba[y1:y2, x1:x2].copy()
    fg = (crop[:, :, 3] > 20).astype(np.uint8)
    # Bridge tiny 1-2px anti-aliased gaps so one character stays a single component
    closed = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    num, labels, stats, _ = cv2.connectedComponentsWithStats(closed, connectivity=8)
    if num > 1:
        # Keep the largest component (plus any components well inside its bounding box)
        areas = stats[1:, cv2.CC_STAT_AREA]
        main_id = int(np.argmax(areas)) + 1
        mx, my, mw, mh, _ = stats[main_id]
        keep = labels == main_id
        for i in range(1, num):
            if i == main_id:
                continue
            ix, iy, iw, ih, iarea = stats[i]
            # Keep small floating details (e.g. sweat drop) strictly inside main sprite, drop anything touching panel edge
            touches_edge = ix <= 2 or iy <= 2 or (ix + iw) >= crop.shape[1] - 2 or (iy + ih) >= crop.shape[0] - 2
            if not touches_edge:
                if ix >= mx - 30 and iy >= my - 30 and ix + iw <= mx + mw + 30 and iy + ih <= my + mh + 30:
                    keep |= (labels == i)
        crop[~keep & (crop[:, :, 3] > 0), 3] = 0

    # Tighten crop to non-transparent bounding box + pad
    ys, xs = np.where(crop[:, :, 3] > 8)
    if len(xs) and len(ys):
        cx1 = max(0, int(xs.min()) - pad)
        cy1 = max(0, int(ys.min()) - pad)
        cx2 = min(crop.shape[1], int(xs.max()) + 1 + pad)
        cy2 = min(crop.shape[0], int(ys.max()) + 1 + pad)
        crop = crop[cy1:cy2, cx1:cx2]

    if feather_h > 0:
        crop = feather_bottom_rgba(crop, feather_h)

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    Image.fromarray(crop, "RGBA").save(out_path)
    return crop.shape[1], crop.shape[0]


def main():
    jack_bgr = cv2.imread(os.path.join(ROOT, "Pawn-shop-art", "Jack_ Hooded Anime Character Sheet.png"))
    owner_bgr = cv2.imread(os.path.join(ROOT, "Pawn-shop-art", "Elderly Samurai Shopkeeper Character Sheet.png"))

    # Add 4px white border before flood-fill so sprites touching the outer image edge still get outer transparency
    def process_sheet(bgr, boxes, subdir, feather_names=()):
        print(f"\n=== {subdir} ===")
        for name, (x1, y1, x2, y2) in boxes.items():
            # Use local flood-fill inside padded panel too so enclosed interior white gaps between limbs stay clear
            panel = bgr[y1:y2, x1:x2]
            p_b = cv2.copyMakeBorder(panel, 4, 4, 4, 4, cv2.BORDER_CONSTANT, value=(255, 255, 255))
            p_rgba = flood_bg_alpha(p_b)[4:-4, 4:-4]
            fh = 28 if name in feather_names else 0
            w, h = save_largest_component(p_rgba, (0, 0, p_rgba.shape[1], p_rgba.shape[0]), os.path.join(OUT_DIR, subdir, f"{name}.png"), feather_h=fh)
            print(f"  {name:18s} -> {w}x{h}")

    jack_boxes = {
        "bust-main": (0, 0, 482, 612),
        "back-full": (474, 6, 708, 608),
        "back-turn": (708, 4, 968, 612),
        "hand-drop": (964, 44, 1230, 608),
        "expr-neutral": (0, 614, 261, 932),
        "expr-talk-low": (261, 614, 512, 932),
        "expr-talk-wide": (512, 614, 754, 932),
        "expr-smirk": (754, 614, 990, 932),
        "expr-blink": (990, 614, 1230, 932),
        "hand-point": (0, 986, 286, 1270),
        "hand-open": (218, 976, 530, 1272),
        "hand-raise": (460, 954, 700, 1266),
        "hand-fist": (660, 962, 938, 1266),
        "bust-crossed": (932, 926, 1230, 1278),
    }

    owner_boxes = {
        "bust-main": (0, 6, 520, 454),
        "full-front": (552, 0, 748, 480),
        "full-back": (790, 0, 1002, 486),
        "bust-turn": (1006, 10, 1294, 452),
        "bust-shock": (1280, 74, 1536, 452),
        "expr-laugh": (0, 454, 316, 816),
        "expr-angry": (308, 456, 654, 816),
        "expr-think": (652, 466, 946, 818),
        "expr-blink": (946, 466, 1194, 818),
        "expr-point": (1192, 466, 1536, 816),
        "hand-offer": (0, 820, 264, 1020),
        "hand-hold": (282, 824, 484, 1020),
        "hand-fist": (520, 834, 742, 1020),
        "hand-point": (774, 826, 1008, 1020),
        "hand-drop": (1030, 840, 1280, 1020),
        "hand-waist": (1330, 820, 1518, 1020),
    }

    process_sheet(jack_bgr, jack_boxes, "jack", feather_names=("bust-main",))
    process_sheet(
        owner_bgr,
        owner_boxes,
        "owner",
        feather_names=("bust-main", "bust-shock", "expr-laugh", "expr-angry", "expr-think", "expr-blink", "expr-point"),
    )

    # Normalize Jack's 5 expression sprites onto a uniform 280x325 canvas registered to expr-neutral
    # so swapping mouth/blink frames produces zero head jitter.
    jdir = os.path.join(OUT_DIR, "jack")
    ref = cv2.imread(os.path.join(jdir, "expr-neutral.png"), cv2.IMREAD_UNCHANGED)
    tmpl = ref[30:150, 70:210, :3]
    cw, ch = 280, 325
    base_ox, base_oy = 10, 10
    for f in ["expr-neutral.png", "expr-talk-low.png", "expr-talk-wide.png", "expr-smirk.png", "expr-blink.png"]:
        p = os.path.join(jdir, f)
        im = cv2.imread(p, cv2.IMREAD_UNCHANGED)
        res = cv2.matchTemplate(im[:, :, :3], tmpl, cv2.TM_CCOEFF_NORMED)
        _, _, _, loc = cv2.minMaxLoc(res)
        dx = base_ox + (70 - loc[0])
        dy = base_oy + (30 - loc[1])
        canvas = np.zeros((ch, cw, 4), dtype=np.uint8)
        sx0 = max(0, -dx)
        sy0 = max(0, -dy)
        dx0 = max(0, dx)
        dy0 = max(0, dy)
        copy_w = min(im.shape[1] - sx0, cw - dx0)
        copy_h = min(im.shape[0] - sy0, ch - dy0)
        if copy_w > 0 and copy_h > 0:
            canvas[dy0 : dy0 + copy_h, dx0 : dx0 + copy_w] = im[sy0 : sy0 + copy_h, sx0 : sx0 + copy_w]
        # Soft-feather the bottom 22px so expr-* blends smoothly onto the lower cloak without a flat edge
        bottom_y = min(ch, dy0 + copy_h)
        fade_h = 22
        if bottom_y > fade_h:
            for row in range(bottom_y - fade_h, bottom_y):
                k = (bottom_y - row) / float(fade_h)
                canvas[row, :, 3] = (canvas[row, :, 3].astype(np.float32) * k).astype(np.uint8)
        # Convert BGRA -> RGBA before saving with PIL!
        rgba_out = cv2.cvtColor(canvas, cv2.COLOR_BGRA2RGBA)
        Image.fromarray(rgba_out, "RGBA").save(p)
    print("\nAligned Jack expr-* sprites to 280x325 (RGBA fixed + soft bottom feather).")


if __name__ == "__main__":
    main()
