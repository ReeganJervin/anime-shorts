"""
Prepares Google Flow generated assets for the 2.5D Anime Pawn Shop pipeline:
- Cleans bottom-right AI watermark on full-bleed backgrounds & flashbacks
- Chroma-keys #00FF00 green-screen cutouts using border-connected component isolation + de-spill
  (preserves internal greens like Jack's eyes, scarf, and brooch)
- Outputs organized assets to public/art/pawn-25d/{env,items,flashbacks,chars}/
"""
import os
import shutil
import cv2
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FLOW_OUT = r"C:\Users\reega\flow-mcp-out"
OUT_ROOT = os.path.join(ROOT, "public", "art", "pawn-25d")


def remove_corner_star(bgr: np.ndarray) -> np.ndarray:
    """Inpaint the fixed bottom-right Gemini/Flow diamond watermark if present."""
    h, w = bgr.shape[:2]
    # Located in bottom-right ~84x84 corner on 768x1376 Flow outputs
    y1, y2 = max(0, h - 88), max(0, h - 18)
    x1, x2 = max(0, w - 88), max(0, w - 18)
    mask = np.zeros((h, w), dtype=np.uint8)
    # Build a focused diamond-region mask inside [y1:y2, x1:x2] where pixels deviate from smooth neighborhood
    roi = bgr[y1:y2, x1:x2]
    gray = cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY)
    med = cv2.medianBlur(gray, 25)
    diff = np.abs(gray.astype(np.int16) - med.astype(np.int16))
    wm = diff > 4
    if np.any(wm):
        mask[y1:y2, x1:x2] = cv2.dilate(wm.astype(np.uint8) * 255, np.ones((5, 5), np.uint8), iterations=2)
        bgr = cv2.inpaint(bgr, mask, 5, cv2.INPAINT_TELEA)
    return bgr


def clean_watermark_and_save(src: str, dst: str):
    if not os.path.exists(src):
        return False
    bgr = cv2.imread(src)
    if bgr is None:
        return False
    bgr = remove_corner_star(bgr)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    cv2.imwrite(dst, bgr)
    return True


def key_greenscreen_and_save(src: str, dst: str, feather_bottom: int = 0, global_pure_green: bool = False):
    if not os.path.exists(src):
        return False
    bgr = cv2.imread(src)
    if bgr is None:
        return False
    bgr = remove_corner_star(bgr)
    # Pad 4px green border so components touching edges are unified
    bgr = cv2.copyMakeBorder(bgr, 4, 4, 4, 4, cv2.BORDER_CONSTANT, value=(0, 255, 0))
    h, w = bgr.shape[:2]
    b = bgr[:, :, 0].astype(np.int16)
    g = bgr[:, :, 1].astype(np.int16)
    r = bgr[:, :, 2].astype(np.int16)

    # Strong neon green candidate: G dominates both R and B
    green_excess = g - np.maximum(r, b)
    is_green = ((green_excess >= 32) & (g >= 100)).astype(np.uint8)

    # Keep only border-connected green background (protects internal green eyes/gem/scarf)
    num, labels = cv2.connectedComponents(is_green, connectivity=4)
    border_labels = set()
    border_labels.update(labels[0, :].tolist())
    border_labels.update(labels[h - 1, :].tolist())
    border_labels.update(labels[:, 0].tolist())
    border_labels.update(labels[:, w - 1].tolist())
    border_labels.discard(0)

    ext_bg = np.isin(labels, list(border_labels))
    if global_pure_green:
        # For items with no green colors (like white/gold katanas), also drop enclosed green loops
        ext_bg = ext_bg | ((green_excess >= 45) & (g >= 135))
    alpha = np.where(ext_bg, 0, 255).astype(np.uint8)

    # Soften 2px fringe bordering external green & suppress green spill
    dilated = cv2.dilate(ext_bg.astype(np.uint8), np.ones((5, 5), np.uint8), iterations=1).astype(bool)
    fringe = dilated & (~ext_bg)
    spill = np.clip((green_excess - 8) / 48.0, 0.0, 1.0)
    fringe_alpha = np.clip((1.0 - spill) * 255.0, 0, 255).astype(np.uint8)
    alpha = np.where(fringe & (green_excess > 12), np.minimum(alpha, fringe_alpha), alpha)

    # De-spill green tint on fringe pixels
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.float32)
    mask_despill = fringe & (green_excess > 0)
    if np.any(mask_despill):
        max_rb = np.maximum(rgb[:, :, 0], rgb[:, :, 2])
        rgb[:, :, 1] = np.where(mask_despill, np.minimum(rgb[:, :, 1], max_rb), rgb[:, :, 1])

    rgba = np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), alpha])
    # Remove 4px border padding
    rgba = rgba[4:-4, 4:-4]

    # Drop tiny isolated green-corner watermark artifacts if any remain
    fg = (rgba[:, :, 3] > 20).astype(np.uint8)
    closed = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    num2, labels2, stats2, _ = cv2.connectedComponentsWithStats(closed, connectivity=8)
    if num2 > 1:
        areas = stats2[1:, cv2.CC_STAT_AREA]
        main_id = int(np.argmax(areas)) + 1
        keep = labels2 == main_id
        for i in range(1, num2):
            if i == main_id:
                continue
            if stats2[i, cv2.CC_STAT_AREA] >= 1200:
                keep |= (labels2 == i)
        rgba[~keep & (rgba[:, :, 3] > 0), 3] = 0

    # Tighten crop to non-transparent bounding box
    ys, xs = np.where(rgba[:, :, 3] > 8)
    if len(xs) and len(ys):
        pad = 6
        x1 = max(0, int(xs.min()) - pad)
        y1 = max(0, int(ys.min()) - pad)
        x2 = min(rgba.shape[1], int(xs.max()) + 1 + pad)
        y2 = min(rgba.shape[0], int(ys.max()) + 1 + pad)
        rgba = rgba[y1:y2, x1:x2]

    if feather_bottom > 0 and rgba.shape[0] > feather_bottom:
        h_c = rgba.shape[0]
        for row in range(h_c - feather_bottom, h_c):
            k = (h_c - row) / float(feather_bottom)
            rgba[row, :, 3] = (rgba[row, :, 3].astype(np.float32) * k).astype(np.uint8)

    os.makedirs(os.path.dirname(dst), exist_ok=True)
    Image.fromarray(rgba, "RGBA").save(dst)
    return True


def main():
    b1 = os.path.join(FLOW_OUT, "pawn-02-wado-25d-batch1")
    b2 = os.path.join(FLOW_OUT, "pawn-02-wado-25d-batch2")

    envs = [
        (os.path.join(b1, "scene-01.png"), os.path.join(OUT_ROOT, "env", "alley.png")),
        (os.path.join(b1, "scene-02.png"), os.path.join(OUT_ROOT, "env", "door-open.png")),
        (os.path.join(b1, "scene-03.png"), os.path.join(OUT_ROOT, "env", "shop-wall.png")),
        (os.path.join(b1, "scene-04.png"), os.path.join(OUT_ROOT, "env", "counter-lamp.png")),
        (os.path.join(b1, "scene-05.png"), os.path.join(OUT_ROOT, "env", "glass-case.png")),
    ]
    for s, d in envs:
        ok = clean_watermark_and_save(s, d)
        print(f"env {os.path.basename(d)}: {'OK' if ok else 'MISSING'}")

    items = [
        (os.path.join(b1, "scene-06.png"), os.path.join(OUT_ROOT, "items", "wado-sheathed.png")),
        (os.path.join(b1, "scene-07.png"), os.path.join(OUT_ROOT, "items", "wado-drawn.png")),
    ]
    for s, d in items:
        ok = key_greenscreen_and_save(s, d, global_pure_green=True)
        print(f"item {os.path.basename(d)}: {'OK' if ok else 'MISSING'}")

    fbs = [
        (os.path.join(b2, "scene-01.png"), os.path.join(OUT_ROOT, "flashbacks", "forge.png")),
        (os.path.join(b2, "scene-02.png"), os.path.join(OUT_ROOT, "flashbacks", "duel.png")),
        (os.path.join(b2, "scene-03.png"), os.path.join(OUT_ROOT, "flashbacks", "oath.png")),
        (os.path.join(b2, "scene-04.png"), os.path.join(OUT_ROOT, "flashbacks", "zoro-threat.png")),
        (os.path.join(b2, "scene-05.png"), os.path.join(OUT_ROOT, "flashbacks", "marine-deal.png")),
    ]
    for s, d in fbs:
        ok = clean_watermark_and_save(s, d)
        print(f"flashback {os.path.basename(d)}: {'OK' if ok else 'MISSING'}")

    chars = [
        (os.path.join(b2, "scene-06.png"), os.path.join(OUT_ROOT, "chars", "owner-appraise.png"), 28, True),
        (os.path.join(b2, "scene-07.png"), os.path.join(OUT_ROOT, "chars", "jack-turn.png"), 28, False),
    ]
    for s, d, fb, gp in chars:
        ok = key_greenscreen_and_save(s, d, feather_bottom=fb, global_pure_green=gp)
        print(f"char {os.path.basename(d)}: {'OK' if ok else 'MISSING'}")

    # Create a foreground counter + crimson velvet slab from counter-lamp.png (bottom 38% with soft top edge)
    cl_path = os.path.join(OUT_ROOT, "env", "counter-lamp.png")
    if os.path.exists(cl_path):
        bgr = cv2.imread(cl_path)
        h, w = bgr.shape[:2]
        rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
        alpha = np.zeros((h, w), dtype=np.uint8)
        y_top = int(h * 0.62)
        fade = int(h * 0.05)
        alpha[y_top + fade :, :] = 255
        for row in range(y_top, y_top + fade):
            k = (row - y_top) / float(fade)
            alpha[row, :] = int(255 * k * k)
        rgba = np.dstack([rgb, alpha])
        Image.fromarray(rgba[y_top:, :], "RGBA").save(os.path.join(OUT_ROOT, "env", "counter-fg.png"))
        print("env counter-fg.png: OK")

    # Pre-bake softly blurred backgrounds so Remotion never runs CSS filter: blur() per frame
    for name in ("shop-wall.png", "door-open.png", "counter-lamp.png", "alley.png"):
        src_p = os.path.join(OUT_ROOT, "env", name)
        if os.path.exists(src_p):
            img = cv2.imread(src_p)
            blurred = cv2.GaussianBlur(img, (0, 0), sigmaX=3.2, sigmaY=3.2)
            out_name = name.replace(".png", "-blur.png")
            cv2.imwrite(os.path.join(OUT_ROOT, "env", out_name), blurred)
            print(f"env {out_name}: OK")

    # Pre-bake soft horizontal side-feathering on square-cropped sheet expressions into pawn-25d/chars/
    sheet_char_dir = os.path.join(ROOT, "public", "art", "pawn-shop", "characters")
    for sub, fname in [
        ("owner", "bust-main.png"),
        ("owner", "bust-shock.png"),
        ("owner", "expr-think.png"),
        ("owner", "expr-angry.png"),
        ("owner", "expr-point.png"),
        ("jack", "bust-main.png"),
        ("jack", "expr-smirk.png"),
        ("jack", "back-full.png"),
    ]:
        sp = os.path.join(sheet_char_dir, sub, fname)
        if not os.path.exists(sp):
            continue
        im = Image.open(sp).convert("RGBA")
        arr = np.array(im)
        if fname.startswith("expr-") or fname == "bust-shock.png":
            w_c = arr.shape[1]
            fade_w = max(12, int(w_c * 0.11))
            ramp_x = np.ones(w_c, dtype=np.float32)
            ramp_x[:fade_w] = np.linspace(0.0, 1.0, fade_w)
            ramp_x[-fade_w:] = np.linspace(1.0, 0.0, fade_w)
            arr[:, :, 3] = (arr[:, :, 3].astype(np.float32) * ramp_x[None, :]).astype(np.uint8)
        dst_p = os.path.join(OUT_ROOT, "chars", f"{sub}-{fname}")
        Image.fromarray(arr, "RGBA").save(dst_p)
        print(f"char {sub}-{fname}: OK")


if __name__ == "__main__":
    main()
