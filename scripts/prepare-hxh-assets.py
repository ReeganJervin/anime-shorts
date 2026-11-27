"""Prepare 1080x1920 PNG plates, exact Killua eye-socket masks, GrabCut hole-filled cutouts, and Morel wind-reaction plate."""
import json
import os
import cv2
import numpy as np

BRAIN_DIR = r"C:\Users\reega\.gemini\antigravity-cli\brain\9bc0ccac-834b-4d56-af59-3d6f2d2d7025"
OUT_DIR = os.environ.get(
    "HXH_ASSET_OUT",
    r"D:\Reegan\anime-shorts\public\assets\hxh-morel",
)
os.makedirs(OUT_DIR, exist_ok=True)

SOURCES = {
    "bg-clearing.png": "bg_clearing_1795600761757.jpg",
    "wide-establish.png": "courtyard_confrontation_wide_v2_1795600937524.jpg",
    "morel-challenge.png": "morel_challenge_v2_1795600793370.jpg",
    "gon-pose1.png": "pose1_keyframe_clearing_v2_1795600920219.jpg",
    "gon-pose2.png": "pose2_keyframe_clearing_1795600994984.jpg",
    "gon-pose3.png": "pose3_jajanken_charge_1795600995556.jpg",
    "gon-pose4.png": "pose4_jajanken_charge_1795601001478.jpg",
    "killua-closeup-calm.png": "killua_closeup_twilight_v2_1795600917485.jpg",
    "killua-closeup-gasp.png": "killua_closeup_twilight_v3_1795600943243.jpg",
}

W, H = 1080, 1920
loaded_bgr = {}
for out_name, src_name in SOURCES.items():
    src_path = os.path.join(BRAIN_DIR, src_name)
    bgr = cv2.imread(src_path, cv2.IMREAD_COLOR)
    bgr = cv2.resize(bgr, (W, H), interpolation=cv2.INTER_LANCZOS4)
    cv2.imwrite(os.path.join(OUT_DIR, out_name), bgr, [cv2.IMWRITE_PNG_COMPRESSION, 3])
    loaded_bgr[out_name] = bgr
print("Saved 9 base 1080x1920 PNGs")


def carve_killua_eyes(bgr: np.ndarray, out_name: str):
    """Carve crisp almond-shaped eye sockets strictly inside Killua's upper & lower lash lines."""
    rgba = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGBA)
    # Exact almond polygons fitted inside the painted lash contours on 1080x1920
    left_poly = np.array([
        [134, 1004], [190, 982], [268, 976], [340, 992], [386, 1036],
        [358, 1090], [285, 1114], [202, 1110], [148, 1072],
    ], dtype=np.int32)
    right_poly = np.array([
        [664, 1036], [710, 992], [782, 976], [860, 982], [916, 1004],
        [902, 1072], [848, 1110], [765, 1114], [692, 1090],
    ], dtype=np.int32)

    hole = np.zeros((H, W), dtype=np.uint8)
    cv2.fillPoly(hole, [left_poly], 255)
    cv2.fillPoly(hole, [right_poly], 255)

    # Keep painted dark upper/lower lash pixels opaque so original crisp Madhouse lashes remain intact
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    # Only preserve dark lash outline along the top/outer upper rim (never lower iris border)
    dist_from_center_l = np.hypot(np.arange(W)[None, :] - 270, np.arange(H)[:, None] - 1042)
    dist_from_center_r = np.hypot(np.arange(W)[None, :] - 788, np.arange(H)[:, None] - 1042)
    outer_rim = (dist_from_center_l > 84) & (dist_from_center_r > 84)
    top_lash_band = np.arange(H)[:, None] < 1018
    hole[(gray < 48) & outer_rim & top_lash_band] = 0

    hole = cv2.GaussianBlur(hole, (5, 5), 1.0)
    rgba[:, :, 3] = 255 - hole
    cv2.imwrite(os.path.join(OUT_DIR, out_name), cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_PNG_COMPRESSION, 3])
    eye_boxes = {
        "left": {"cx": 270, "cy": 1042, "x0": 134, "x1": 386, "y0": 976, "y1": 1114},
        "right": {"cx": 788, "cy": 1042, "x0": 664, "x1": 916, "y0": 976, "y1": 1114},
    }
    print(f"Carved {out_name}: {json.dumps(eye_boxes)}")
    return eye_boxes


calm_boxes = carve_killua_eyes(loaded_bgr["killua-closeup-calm.png"], "killua-closeup-calm-mask.png")
gasp_boxes = carve_killua_eyes(loaded_bgr["killua-closeup-gasp.png"], "killua-closeup-gasp-mask.png")
with open(os.path.join(OUT_DIR, "eye-coords.json"), "w") as f:
    json.dump({"calm": calm_boxes, "gasp": gasp_boxes}, f, indent=2)


def fill_holes(binary_mask: np.ndarray) -> np.ndarray:
    """Fill all interior holes inside a 0/255 foreground mask using floodFill from (0,0)."""
    padded = cv2.copyMakeBorder(binary_mask, 2, 2, 2, 2, cv2.BORDER_CONSTANT, value=0)
    inv = cv2.bitwise_not(padded)
    h, w = inv.shape
    ff_mask = np.zeros((h + 2, w + 2), np.uint8)
    cv2.floodFill(inv, ff_mask, (0, 0), 0)
    holes = inv[2:-2, 2:-2]
    return cv2.bitwise_or(binary_mask, holes)


def fast_grabcut_cutout(bgr: np.ndarray, rect: tuple, out_name: str, fg_box=None):
    """Run GrabCut at 0.5x resolution, fill interior holes, and apply crisp feathered alpha at full 1080x1920."""
    small = cv2.resize(bgr, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    srect = tuple(v // 2 for v in rect)
    mask = np.zeros(small.shape[:2], np.uint8)
    bgdModel = np.zeros((1, 65), np.float64)
    fgdModel = np.zeros((1, 65), np.float64)
    cv2.grabCut(small, mask, srect, bgdModel, fgdModel, 5, cv2.GC_INIT_WITH_RECT)

    if fg_box is not None:
        fx0, fy0, fx1, fy1 = [v // 2 for v in fg_box]
        mask[fy0:fy1, fx0:fx1] = cv2.GC_FGD
        cv2.grabCut(small, mask, None, bgdModel, fgdModel, 3, cv2.GC_INIT_WITH_MASK)

    fg_mask = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(fg_mask)
    clean_small = np.zeros_like(fg_mask)
    for lbl in range(1, num_labels):
        if stats[lbl, cv2.CC_STAT_AREA] > 1200:
            clean_small[labels == lbl] = 255

    clean_small = fill_holes(clean_small)
    clean_full = cv2.resize(clean_small, (W, H), interpolation=cv2.INTER_LINEAR)
    clean_full = cv2.GaussianBlur(clean_full, (5, 5), 1.0)

    rgba = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGBA)
    rgba[:, :, 3] = clean_full
    cv2.imwrite(os.path.join(OUT_DIR, out_name), cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_PNG_COMPRESSION, 3])
    print(f"GrabCut saved {out_name}")


fast_grabcut_cutout(loaded_bgr["gon-pose1.png"], (300, 440, 460, 1460), "gon-pose1-cutout.png", fg_box=(440, 520, 620, 1340))
fast_grabcut_cutout(loaded_bgr["gon-pose4.png"], (110, 320, 840, 1540), "gon-pose4-cutout.png", fg_box=(420, 680, 600, 1260))
fast_grabcut_cutout(loaded_bgr["morel-challenge.png"], (55, 110, 965, 1810), "morel-cutout.png", fg_box=(440, 350, 660, 1400))

# Killua observer cutout from wide-establish
wide_bgr = loaded_bgr["wide-establish.png"]
kcrop = wide_bgr[740:1460, 30:290].copy()
km = np.zeros(kcrop.shape[:2], np.uint8)
bM, fM = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
cv2.grabCut(kcrop, km, (26, 32, 190, 650), bM, fM, 6, cv2.GC_INIT_WITH_RECT)
kfg = np.where((km == cv2.GC_FGD) | (km == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
n_lbl, lbls, st, _ = cv2.connectedComponentsWithStats(kfg)
if n_lbl > 1:
    biggest = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    kfg = np.where(lbls == biggest, 255, 0).astype(np.uint8)
kfg = fill_holes(kfg)
kfg = cv2.GaussianBlur(kfg, (3, 3), 0.8)
krgba = cv2.cvtColor(kcrop, cv2.COLOR_BGR2RGBA)
krgba[:, :, 3] = kfg
cv2.imwrite(os.path.join(OUT_DIR, "killua-observer-cutout.png"), cv2.cvtColor(krgba, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_PNG_COMPRESSION, 3])
print("GrabCut saved killua-observer-cutout.png")

# Synthesize golden wind-lit Morel Reaction plate directly from morel-challenge.png
morel_bgr = loaded_bgr["morel-challenge.png"].copy().astype(np.float32)
# Crop closer medium-close (chest-up hero reaction)
m_crop = cv2.resize(morel_bgr[60:1460, 90:920], (W, H), interpolation=cv2.INTER_LANCZOS4)
# Directional warm golden-amber light pouring from the left (Gon's Nen direction)
x_grad = np.linspace(1.0, 0.0, W, dtype=np.float32)[None, :, None]
gold_tint = np.array([45.0, 165.0, 255.0], dtype=np.float32)[None, None, :]  # BGR warm gold
# Enhance contrast slightly and wash left edge with warm Nen glow
m_lit = m_crop * (0.86 + 0.24 * x_grad) + gold_tint * (0.28 * (x_grad ** 1.7))
m_lit = np.clip(m_lit, 0, 255).astype(np.uint8)
cv2.imwrite(os.path.join(OUT_DIR, "morel-reaction.png"), m_lit, [cv2.IMWRITE_PNG_COMPRESSION, 3])
print("Saved morel-reaction.png")
