"""
56-Unique-Shot Cohesive 2.5D Retro-Cartoon Renderer ("Ex-15.mp4 / ZelvaStudio" style) for Pawn Shop #2: Wado Ichimonji.
- Combines all 24 original cohesive Flow shots + 32 new bespoke macro/OTS/cutaway Flow shots = 56 unique full-scene assets (0 credits!)
- Zero pasted character stickers: preserves natural scene lighting & perspective, reserving chroma-key ONLY for slamming/drawn katana props
- Aspect-preserving edge-trimmed upscaling + horizontal camera sweeps across 4:3 wide frames & vertical/push moves across 9:16 frames
- New visual cut every ~1.4-1.6s, cold open at 0.2s, Ex-15 yellow stroked captions, crisp ฿ price ticker, full-duration audio mastered to -14 LUFS

Usage: python scripts/render-pawn-56.py [--preview-frames]
"""
import argparse
import json
import math
import os
import shutil
import subprocess
import wave
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FLOW_OUT = r"C:\Users\reega\flow-mcp-out"
ART_OUT = os.path.join(ROOT, "public", "art", "pawn-zelva-56")
EP_DIR = os.path.join(ROOT, "videos", "pawn-02-wado-ichimonji-25d")
PUB_EP_DIR = os.path.join(ROOT, "public", "videos", "pawn-02-wado-ichimonji-25d")
OUT_MP4 = os.path.join(ROOT, "out", "pawn-02-wado-ichimonji-25d.mp4")

W, H, FPS = 1080, 1920, 30
VOICE_DELAY = 0.20

FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"
FONT_SERIF = r"C:\Windows\Fonts\georgiab.ttf" if os.path.exists(r"C:\Windows\Fonts\georgiab.ttf") else FONT_BOLD


def remove_corner_watermarks(bgr: np.ndarray) -> np.ndarray:
    """Cleanly remove Flow's bottom-right 4-point diamond star or AI pill."""
    h, w = bgr.shape[:2]
    sx, sy = w / 768.0, h / 1376.0
    # Diamond center scales slightly differently on 4:3 vs 9:16; handle both proportionally
    cx_off = 129.0 * (w / 768.0 if h > w else w / 1200.0 * 1.12)
    cy_off = 131.0 * (h / 1376.0 if h > w else h / 896.0 * 1.05)
    rx = 32.0 * (w / 768.0 if h > w else 1.25)
    ry = 32.0 * (h / 1376.0 if h > w else 1.25)
    cx, cy = w - cx_off, h - cy_off

    mask = np.zeros((h, w), dtype=np.uint8)
    y0, y1 = max(0, int(cy - ry - 4)), min(h, int(cy + ry + 5))
    x0, x1 = max(0, int(cx - rx - 4)), min(w, int(cx + rx + 5))
    if y1 > y0 and x1 > x0:
        yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        dist = (np.abs(xx - cx) / rx) ** 0.70 + (np.abs(yy - cy) / ry) ** 0.70
        star_roi = ((dist <= 1.0) & (np.abs(xx - cx) <= rx) & (np.abs(yy - cy) <= ry)).astype(np.uint8) * 255
        mask[y0:y1, x0:x1] = np.maximum(mask[y0:y1, x0:x1], cv2.dilate(star_roi, np.ones((3, 3), np.uint8), iterations=1))

    # Optional circular "AI" badge in bottom-right [h-64:h-8, w-64:w-8]
    ay0, ay1 = max(0, h - 75), max(0, h - 8)
    ax0, ax1 = max(0, w - 75), max(0, w - 8)
    roi = bgr[ay0:ay1, ax0:ax1]
    if roi.size > 0:
        hsv = cv2.cvtColor(roi, cv2.COLOR_BGR2HSV)
        pill = ((hsv[:, :, 1] < 40) & (hsv[:, :, 2] > 165)).astype(np.uint8) * 255
        if 40 < cv2.countNonZero(pill) < int(roi.shape[0] * roi.shape[1] * 0.72):
            mask[ay0:ay1, ax0:ax1] = np.maximum(mask[ay0:ay1, ax0:ax1], cv2.dilate(pill, np.ones((3, 3), np.uint8), iterations=1))

    # Also catch 4:3 fixed diamond location (~[h-125:h-50, w-125:w-50]) via local contrast spike
    if w > h:
        droi = bgr[max(0, h - 135) : max(0, h - 40), max(0, w - 135) : max(0, w - 40)]
        if droi.size > 0:
            gray = cv2.cvtColor(droi, cv2.COLOR_BGR2GRAY)
            med = cv2.medianBlur(gray, 25)
            wm = (gray.astype(np.int16) - med.astype(np.int16)) > 14
            if 50 < np.sum(wm) < int(gray.size * 0.35):
                dy0, dy1 = max(0, h - 135), max(0, h - 40)
                dx0, dx1 = max(0, w - 135), max(0, w - 40)
                mask[dy0:dy1, dx0:dx1] = np.maximum(
                    mask[dy0:dy1, dx0:dx1], cv2.dilate(wm.astype(np.uint8) * 255, np.ones((3, 3), np.uint8), iterations=1)
                )

    return cv2.inpaint(bgr, mask, 4, cv2.INPAINT_TELEA)


def key_greenscreen(src: str, dst: str) -> bool:
    bgr = cv2.imread(src)
    if bgr is None:
        return False
    bgr = remove_corner_watermarks(bgr)
    bgr = cv2.copyMakeBorder(bgr, 4, 4, 4, 4, cv2.BORDER_CONSTANT, value=(0, 255, 0))
    h, w = bgr.shape[:2]
    b, g, r = [bgr[:, :, i].astype(np.int16) for i in range(3)]
    green_excess = g - np.maximum(r, b)
    is_green = ((green_excess >= 32) & (g >= 100)).astype(np.uint8)

    num, labels = cv2.connectedComponents(is_green, connectivity=4)
    border = set(labels[0, :].tolist() + labels[h - 1, :].tolist() + labels[:, 0].tolist() + labels[:, w - 1].tolist())
    border.discard(0)
    ext_bg = np.isin(labels, list(border)) | ((green_excess >= 55) & (g >= 150))

    alpha = np.where(ext_bg, 0, 255).astype(np.uint8)
    dilated = cv2.dilate(ext_bg.astype(np.uint8), np.ones((5, 5), np.uint8), iterations=1).astype(bool)
    fringe = dilated & (~ext_bg)
    spill = np.clip((green_excess - 8) / 48.0, 0.0, 1.0)
    alpha = np.where(fringe & (green_excess > 12), np.minimum(alpha, np.clip((1.0 - spill) * 255.0, 0, 255).astype(np.uint8)), alpha)

    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.float32)
    mask_despill = fringe & (green_excess > 0)
    if np.any(mask_despill):
        max_rb = np.maximum(rgb[:, :, 0], rgb[:, :, 2])
        rgb[:, :, 1] = np.where(mask_despill, np.minimum(rgb[:, :, 1], max_rb), rgb[:, :, 1])

    rgba = np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), alpha])[4:-4, 4:-4]
    ys, xs = np.where(rgba[:, :, 3] > 8)
    if len(xs) and len(ys):
        pad = 6
        rgba = rgba[max(0, int(ys.min()) - pad) : min(rgba.shape[0], int(ys.max()) + 1 + pad),
                    max(0, int(xs.min()) - pad) : min(rgba.shape[1], int(xs.max()) + 1 + pad)]
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    Image.fromarray(rgba, "RGBA").save(dst)
    return True


def prepare_assets():
    os.makedirs(ART_OUT, exist_ok=True)
    scenes_map = {
        # Original 22 cohesive full-scene shots
        "01_alley.png":          ("pawn-02-zelva-batchA", "scene-01.png"),
        "02_door_pov.png":       ("pawn-02-zelva-batchA", "scene-02.png"),
        "03_owner_polish.png":   ("pawn-02-zelva-batchA", "scene-03.png"),
        "04_counter_bg.png":     ("pawn-02-zelva-batchA", "scene-04.png"),
        "06_owner_squint.png":   ("pawn-02-zelva-batchA", "scene-06.png"),
        "07_jack_lean.png":      ("pawn-02-zelva-batchB", "scene-01.png"),
        "08_hands_draw.png":     ("pawn-02-zelva-batchB", "scene-02.png"),
        "10_owner_eye.png":      ("pawn-02-zelva-batchB", "scene-04.png"),
        "11_fb_forge.png":       ("pawn-02-zelva-batchB", "scene-05.png"),
        "12_fb_duel.png":        ("pawn-02-zelva-batchB", "scene-06.png"),
        "13_fb_oath.png":        ("pawn-02-zelva-batchC", "scene-01.png"),
        "14_jack_100m.png":      ("pawn-02-zelva-batchC", "scene-02.png"),
        "15_owner_insane.png":   ("pawn-02-zelva-batchC", "scene-03.png"),
        "16_fb_zoro_hunt.png":   ("pawn-02-zelva-batchC", "scene-04.png"),
        "17_jack_smirk.png":     ("pawn-02-zelva-batchC", "scene-05.png"),
        "18_fb_marine.png":      ("pawn-02-zelva-batchC", "scene-06.png"),
        "19_owner_furious.png":  ("pawn-02-zelva-batchD", "scene-01.png"),
        "20_jack_door_turn.png": ("pawn-02-zelva-batchD", "scene-02.png"),
        "21_owner_desperate.png":("pawn-02-zelva-batchD", "scene-03.png"),
        "22_owner_point.png":    ("pawn-02-zelva-batchD", "scene-04.png"),
        "23_case_lock.png":      ("pawn-02-zelva-batchD", "scene-05.png"),
        "24_jack_exit.png":      ("pawn-02-zelva-batchD", "scene-06.png"),

        # 32 brand-new cohesive full-scene cuts (E01..E32)
        "e01_lantern_rain.png":  ("pawn-02-zelva-extra1", "scene-01.png"),
        "e02_door_bell.png":     ("pawn-02-zelva-extra1", "scene-02.png"),
        "e03_hands_loupe.png":   ("pawn-02-zelva-extra1b", "scene-01.png"),
        "e04_ots_coins.png":     ("pawn-02-zelva-extra1b", "scene-02.png"),
        "e05_macro_hamon.png":   ("pawn-02-zelva-extra1b", "scene-03.png"),
        "e06_owner_awe.png":     ("pawn-02-zelva-extra1b", "scene-04.png"),
        "e07_anvil_sparks.png":  ("pawn-02-zelva-extra1", "scene-07.png"),
        "e08_kuina_raise.png":   ("pawn-02-zelva-extra1", "scene-08.png"),
        "e09_bokken_strain.png": ("pawn-02-zelva-extra1b", "scene-05.png"),
        "e10_kuina_victory.png": ("pawn-02-zelva-extra1b", "scene-06.png"),
        "e11_shrine_rain.png":   ("pawn-02-zelva-extra1", "scene-11.png"),
        "e12_bruised_fists.png": ("pawn-02-zelva-extra1", "scene-12.png"),
        "e13_owner_dutch.png":   ("pawn-02-zelva-extra1b", "scene-07.png"),
        "e14_sword_ominous.png": ("pawn-02-zelva-extra1b", "scene-08.png"),
        "e15_zoro_eye.png":      ("pawn-02-zelva-extra1b", "scene-09.png"),
        "e16_owner_tray.png":    ("pawn-02-zelva-extra1b", "scene-10.png"),
        "e17_jack_tap.png":      ("pawn-02-zelva-extra2", "scene-01.png"),
        "e18_chest_coins.png":   ("pawn-02-zelva-extra2", "scene-02.png"),
        "e19_warship_deck.png":  ("pawn-02-zelva-extra2", "scene-03.png"),
        "e20_owner_smoke.png":   ("pawn-02-zelva-extra2", "scene-04.png"),
        "e21_shop_twoshot.png":  ("pawn-02-zelva-extra2", "scene-05.png"),
        "e22_jack_reach.png":    ("pawn-02-zelva-extra2", "scene-06.png"),
        "e23_knuckles_cloth.png":("pawn-02-zelva-extra2", "scene-07.png"),
        "e24_jack_pull_door.png":("pawn-02-zelva-extra2-08", "scene-01.png"),
        "e25_jack_eyes.png":     ("pawn-02-zelva-extra2", "scene-09.png"),
        "e26_owner_profile.png": ("pawn-02-zelva-extra2", "scene-10.png"),
        "e27_door_splinter.png": ("pawn-02-zelva-extra2", "scene-11.png"),
        "e28_owner_eyes.png":    ("pawn-02-zelva-extra2", "scene-12.png"),
        "e29_handshake_cash.png":("pawn-02-zelva-extra2", "scene-13.png"),
        "e30_oiled_cloth.png":   ("pawn-02-zelva-extra2", "scene-14.png"),
        "e31_case_doorway.png":  ("pawn-02-zelva-extra2", "scene-15.png"),
        "e32_storefront_rain.png":("pawn-02-zelva-extra2","scene-16.png"),
    }

    missing = []
    for out_name, (batch, sc) in scenes_map.items():
        src = os.path.join(FLOW_OUT, batch, sc)
        dst = os.path.join(ART_OUT, out_name)
        if not os.path.exists(src):
            missing.append(f"{batch}/{sc}")
            continue
        bgr = cv2.imread(src)
        bgr = remove_corner_watermarks(bgr)

        # Trim 3.2% outer border so any comic cream frame (extra1/02, extra2/13,14) never peeks in!
        h, w = bgr.shape[:2]
        my, mx = int(h * 0.032), int(w * 0.032)
        bgr = bgr[my : h - my, mx : w - mx]

        # Gentle Ex-15 bright matte shadow lift for mobile phone clarity
        f = bgr.astype(np.float32) / 255.0
        bgr = np.clip(np.power(f, 0.90) * 255.0, 0, 255).astype(np.uint8)

        # Aspect-preserving upscale so BOTH 9:16 and 4:3 frames have zero stretch & crisp zoom headroom
        th, tw = bgr.shape[:2]
        sc_up = max(1242.0 / tw, 2208.0 / th)
        nw, nh = int(round(tw * sc_up)), int(round(th * sc_up))
        bgr = cv2.resize(bgr, (nw, nh), interpolation=cv2.INTER_LANCZOS4)
        cv2.imwrite(dst, bgr)

    for out_name, (batch, sc) in [
        ("05_sword_sheathed.png", ("pawn-02-zelva-batchA", "scene-05.png")),
        ("09_sword_drawn.png", ("pawn-02-zelva-batchB", "scene-03.png")),
    ]:
        src = os.path.join(FLOW_OUT, batch, sc)
        dst = os.path.join(ART_OUT, out_name)
        if not key_greenscreen(src, dst):
            missing.append(out_name)

    if missing:
        raise RuntimeError(f"Missing Flow assets: {missing}")
    print(f"Prepared all {len(scenes_map) + 2} cohesive 56-cut assets in public/art/pawn-zelva-56/")


def prepare_assets_from_storyboard(sb: dict, ep_art_dir: str):
    """Stage both reused EP-2 assets and newly generated Flow scenes into art_dir."""
    os.makedirs(ep_art_dir, exist_ok=True)
    ep2_dir = os.path.join(ROOT, "public", "art", "pawn-zelva-56")
    sources = sb.get("sources", {})
    missing = []
    for out_name, spec in sources.items():
        dst = os.path.join(ep_art_dir, out_name)
        if spec.get("from") == "ep2":
            src_name = spec.get("file", out_name)
            src = os.path.join(ep2_dir, src_name)
            if not os.path.exists(src):
                missing.append(f"ep2/{src_name}")
                continue
            if os.path.abspath(src) != os.path.abspath(dst):
                if not (os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src)):
                    shutil.copyfile(src, dst)
        else:
            if spec.get("path"):
                src = spec["path"] if os.path.isabs(spec["path"]) else os.path.join(ROOT, spec["path"])
            else:
                batch, sc = spec["batch"], spec["scene"]
                src = os.path.join(FLOW_OUT, batch, sc)
            if not os.path.exists(src):
                missing.append(src)
                continue
            if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src):
                continue
            if spec.get("kind") == "prop":
                if not key_greenscreen(src, dst):
                    missing.append(out_name)
            else:
                bgr = cv2.imread(src)
                bgr = remove_corner_watermarks(bgr)
                h, w = bgr.shape[:2]
                my, mx = int(h * 0.032), int(w * 0.032)
                bgr = bgr[my : h - my, mx : w - mx]
                f = bgr.astype(np.float32) / 255.0
                bgr = np.clip(np.power(f, 0.90) * 255.0, 0, 255).astype(np.uint8)
                th, tw = bgr.shape[:2]
                sc_up = max(1242.0 / tw, 2208.0 / th)
                nw, nh = int(round(tw * sc_up)), int(round(th * sc_up))
                bgr = cv2.resize(bgr, (nw, nh), interpolation=cv2.INTER_LANCZOS4)
                cv2.imwrite(dst, bgr)
    if missing:
        raise RuntimeError(f"Missing assets for storyboard: {missing}")
    print(f"Prepared all {len(sources)} cohesive 56-cut assets in {os.path.relpath(ep_art_dir, ROOT)}")


def load_voice_envelope(wav_path: str, total_frames: int) -> np.ndarray:
    env = np.zeros(total_frames, dtype=np.float32)
    if not os.path.exists(wav_path):
        return env
    with wave.open(wav_path, "rb") as wf:
        sr = wf.getframerate()
        ch = wf.getnchannels()
        raw = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32)
        if ch > 1:
            raw = raw.reshape(-1, ch).mean(axis=1)
        raw = np.abs(raw) / 32768.0
    delay_samples = int(VOICE_DELAY * sr)
    spf = sr / FPS
    for f in range(total_frames):
        s0 = int(f * spf) - delay_samples
        s1 = int((f + 1) * spf) - delay_samples
        if s1 <= 0 or s0 >= len(raw):
            continue
        seg = raw[max(0, s0) : min(len(raw), s1)]
        if len(seg):
            env[f] = float(np.sqrt(np.mean(seg * seg)))
    if env.max() > 0:
        env = np.clip(env / (env.max() * 0.65), 0.0, 1.0)
    return env


def ease_in_out(k: float) -> float:
    k = max(0.0, min(1.0, k))
    return 4 * k * k * k if k < 0.5 else 1.0 - pow(-2 * k + 2, 3) / 2.0


def ease_out(k: float) -> float:
    k = max(0.0, min(1.0, k))
    return 1.0 - pow(1.0 - k, 3)


def eval_curve(k: float, mode: str) -> float:
    """Motivated camera velocity curves so cuts never feel like stop-start slideshow slides."""
    k = max(0.0, min(1.0, k))
    if mode == "cont":
        return k
    if mode == "accel":
        return 0.35 * k + 0.65 * (k * k)
    if mode == "snap":
        # Fast 0.25s lens punch followed by subtle tense creep
        return 0.78 * (1.0 - pow(1.0 - k, 3.8)) + 0.22 * k
    if mode == "pull":
        return 1.0 - pow(1.0 - k, 1.8)
    return ease_in_out(k)


def directional_blur(img: np.ndarray, dx: float, dy: float, strength: int = 23) -> np.ndarray:
    """Fast 1D directional smear blur for real whip-pan / tilt camera transitions."""
    k = np.zeros((strength, strength), dtype=np.float32)
    mid = strength // 2
    ang = math.atan2(dy, dx)
    ca, sa = math.cos(ang), math.sin(ang)
    for t in np.linspace(-mid, mid, strength * 2):
        ix = int(round(mid + t * ca))
        iy = int(round(mid + t * sa))
        if 0 <= ix < strength and 0 <= iy < strength:
            k[iy, ix] = 1.0
    s = k.sum()
    if s > 0:
        k /= s
    return cv2.filter2D(img, -1, k)


def radial_zoom_blur(img: np.ndarray, frac: float = 0.08) -> np.ndarray:
    """3-tap radial speed-zoom blur for match-push transitions."""
    out = img.astype(np.float32) * 0.45
    for sc, w in [(1.0 + frac * 0.6, 0.32), (1.0 + frac * 1.2, 0.23)]:
        M = cv2.getRotationMatrix2D((W / 2.0, H / 2.0), 0.0, sc)
        out += cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101).astype(np.float32) * w
    return np.clip(out, 0, 255).astype(np.uint8)


def add_lantern_glow(frame: np.ndarray, abs_f: int, warm: bool = True):
    """Subtle continuous warm shop lamp atmosphere so cuts feel inside the same physical room."""
    flicker = 0.055 + 0.015 * math.sin(abs_f / 7.5)
    yy, xx = np.mgrid[0:H:4, 0:W:4].astype(np.float32)
    nx = (xx - W * 0.78) / W
    ny = (yy - H * 0.34) / H
    g_small = np.exp(-(nx * nx * 2.2 + ny * ny * 1.8)) * flicker
    g = cv2.resize(g_small, (W, H), interpolation=cv2.INTER_LINEAR)[:, :, None]
    col = np.array([45.0, 145.0, 255.0], dtype=np.float32) if warm else np.array([255.0, 180.0, 90.0], dtype=np.float32)
    res = frame.astype(np.float32) + g * col
    np.clip(res, 0, 255, out=res)
    frame[:] = res.astype(np.uint8)


def warp_camera(img_bgr: np.ndarray, zoom: float, pan_x: float, pan_y: float, rot_deg: float) -> np.ndarray:
    """Aspect-preserving affine camera transform from either 9:16 (1242x2225) or 4:3 (2957x2208) source to 1080x1920."""
    ih, iw = img_bgr.shape[:2]
    base = max(W / iw, H / ih) * zoom
    # Clamp pan safely so edge never shows outside border
    max_px = max(0.0, (iw * base - W) / (2.0 * base) - 10.0)
    max_py = max(0.0, (ih * base - H) / (2.0 * base) - 10.0)
    px = max(-max_px, min(max_px, pan_x))
    py = max(-max_py, min(max_py, pan_y))

    M = cv2.getRotationMatrix2D((iw / 2.0 + px, ih / 2.0 + py), rot_deg, base)
    M[0, 2] += W / 2.0 - (iw / 2.0 + px)
    M[1, 2] += H / 2.0 - (ih / 2.0 + py)
    return cv2.warpAffine(img_bgr, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)


def composite_rgba(dst_bgr: np.ndarray, rgba: np.ndarray, cx: float, cy: float, scale: float, rot_deg: float = 0.0, gleam_u: float = -1.0):
    rh, rw = rgba.shape[:2]
    M = cv2.getRotationMatrix2D((rw / 2.0, rh / 2.0), rot_deg, scale)
    cos_a, sin_a = abs(M[0, 0]), abs(M[0, 1])
    nw = int(rh * sin_a + rw * cos_a) + 4
    nh = int(rh * cos_a + rw * sin_a) + 4
    M[0, 2] += nw / 2.0 - rw / 2.0
    M[1, 2] += nh / 2.0 - rh / 2.0
    warped = cv2.warpAffine(rgba, M, (nw, nh), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))

    x0, y0 = int(cx - nw / 2.0), int(cy - nh / 2.0)
    sx0, sy0 = max(0, -x0), max(0, -y0)
    dx0, dy0 = max(0, x0), max(0, y0)
    cw, ch = min(nw - sx0, W - dx0), min(nh - sy0, H - dy0)
    if cw <= 0 or ch <= 0:
        return

    patch = warped[sy0 : sy0 + ch, sx0 : sx0 + cw]
    a = patch[:, :, 3:4].astype(np.float32) / 255.0
    fg_bgr = patch[:, :, :3][:, :, ::-1].astype(np.float32)

    if 0.0 <= gleam_u <= 1.2:
        yy, xx = np.mgrid[0:ch, 0:cw].astype(np.float32)
        diag = (xx / max(1, cw)) * 0.7 + (yy / max(1, ch)) * 0.3
        band = np.exp(-((diag - gleam_u) / 0.06) ** 2) * 175.0
        fg_bgr = np.clip(fg_bgr + band[:, :, None], 0, 255)

    roi = dst_bgr[dy0 : dy0 + ch, dx0 : dx0 + cw].astype(np.float32)
    dst_bgr[dy0 : dy0 + ch, dx0 : dx0 + cw] = np.clip(fg_bgr * a + roi * (1.0 - a), 0, 255).astype(np.uint8)


def add_rain(frame: np.ndarray, abs_f: int, count: int = 75, alpha: float = 0.40):
    overlay = frame.copy()
    rng = np.random.default_rng(42)
    xs = rng.uniform(-120, W + 120, count)
    ys0 = rng.uniform(0, H, count)
    spds = rng.uniform(35, 60, count)
    lens = rng.uniform(55, 115, count)
    for i in range(count):
        y1 = int((ys0[i] + abs_f * spds[i]) % (H + 200) - 100)
        x1 = int(xs[i] - (y1 * 0.14)) % (W + 120) - 60
        x2 = int(x1 - lens[i] * 0.15)
        y2 = int(y1 + lens[i])
        cv2.line(overlay, (x1, y1), (x2, y2), (255, 225, 195), 2, cv2.LINE_AA)
    cv2.addWeighted(overlay, alpha, frame, 1.0 - alpha, 0, frame)


def add_particles(frame: np.ndarray, abs_f: int, count: int, color_bgr: tuple, rise_speed: float = 1.6, alpha: float = 0.65):
    overlay = frame.copy()
    rng = np.random.default_rng(101 if color_bgr[2] > 200 else 77)
    xs = rng.uniform(0, W, count)
    ys0 = rng.uniform(0, H, count)
    rs = rng.integers(2, 6, count)
    spds = rng.uniform(0.6, 1.6, count) * rise_speed
    for i in range(count):
        x = int((xs[i] + math.sin(abs_f / 22.0 + i) * 26) % W)
        y = int((ys0[i] - abs_f * spds[i]) % H)
        pulse = 0.5 + 0.5 * math.sin(abs_f / 10.0 + i * 1.3)
        r = max(1, int(rs[i] * (0.7 + 0.4 * pulse)))
        cv2.circle(overlay, (x, y), r, color_bgr, -1, cv2.LINE_AA)
    cv2.addWeighted(overlay, alpha, frame, 1.0 - alpha, 0, frame)


def make_vignette() -> np.ndarray:
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    nx = (xx - W / 2.0) / (W / 2.0)
    ny = (yy - H / 2.0) / (H / 2.0)
    dist = np.sqrt(nx * nx * 0.85 + ny * ny * 0.9)
    vig = np.clip(1.0 - np.clip((dist - 0.58) / 0.72, 0.0, 1.0) ** 1.6 * 0.48, 0.45, 1.0)
    return vig[:, :, None].astype(np.float32)


def build_caption_chunks(timing: dict) -> list[dict]:
    chunks = []
    cur = []
    for w in timing["words"]:
        if cur and cur[-1]["line"] != w["line"]:
            chunks.append(cur)
            cur = []
        cur.append(w)
        txt = " ".join(x["text"] for x in cur)
        ends_punc = w["text"].endswith((".", ",", "!", "?", "—", "..."))
        if len(cur) >= 4 or len(txt) >= 22 or (len(cur) >= 2 and ends_punc):
            chunks.append(cur)
            cur = []
    if cur:
        chunks.append(cur)

    out = []
    for i, c in enumerate(chunks):
        start_t = c[0]["start"] + VOICE_DELAY - 0.04
        end_t = c[-1]["end"] + VOICE_DELAY + 0.08
        if i + 1 < len(chunks):
            next_start = chunks[i + 1][0]["start"] + VOICE_DELAY - 0.05
            end_t = min(end_t, next_start)
        out.append({
            "text": " ".join(x["text"] for x in c),
            "start": max(0.0, start_t),
            "end": max(start_t + 0.12, end_t),
        })
    return out


def draw_ex15_caption(pil_img: Image.Image, text: str, age_sec: float, font_cap: ImageFont.FreeTypeFont):
    draw = ImageDraw.Draw(pil_img)
    pop = 1.0 + 0.08 * max(0.0, 1.0 - age_sec / 0.1)
    bbox = draw.textbbox((0, 0), text, font=font_cap, stroke_width=8)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    cx, cy = W // 2, 1450
    if pop > 1.005:
        pad = 24
        tmp = Image.new("RGBA", (tw + pad * 2, th + pad * 2), (0, 0, 0, 0))
        td = ImageDraw.Draw(tmp)
        td.text((pad, pad), text, font=font_cap, fill=(246, 195, 61, 255), stroke_width=8, stroke_fill=(14, 14, 18, 255))
        nw, nh = int(tmp.width * pop), int(tmp.height * pop)
        tmp = tmp.resize((nw, nh), Image.Resampling.BILINEAR)
        pil_img.paste(tmp, (cx - nw // 2, cy - nh // 2), tmp)
    else:
        draw.text((cx - tw // 2 + 3, cy - th // 2 + 5), text, font=font_cap, fill=(0, 0, 0, 180))
        draw.text((cx - tw // 2, cy - th // 2), text, font=font_cap, fill=(246, 195, 61, 255), stroke_width=8, stroke_fill=(14, 14, 18, 255))


def draw_price_pill(pil_img: Image.Image, who: str, amount: int, currency: str, age_frames: int, sold: bool,
                    font_sm: ImageFont.FreeTypeFont, font_big: ImageFont.FreeTypeFont):
    draw = ImageDraw.Draw(pil_img, "RGBA")
    is_jack = who.startswith("JACK")
    accent = (255, 77, 94) if sold else (127, 212, 152) if is_jack else (245, 197, 56)
    pop = 1.0 + 0.18 * max(0.0, 1.0 - age_frames / 8.0)
    label = "SOLD!" if sold else who
    val_str = f"{currency}{amount:,}"
    vb = draw.textbbox((0, 0), val_str, font=font_big)
    lb = draw.textbbox((0, 0), label, font=font_sm)
    base_w = max(340, (vb[2] - vb[0]) + 48, (lb[2] - lb[0]) + 48)
    pw, ph = int(base_w * pop), int(124 * pop)
    x2, y1 = W - 36, 78
    x1, y2 = x2 - pw, y1 + ph
    draw.rounded_rectangle([x1, y1, x2, y2], radius=16, fill=(14, 12, 18, 222), outline=(*accent, 240), width=4)
    draw.text((x1 + 22, y1 + 14), label, font=font_sm, fill=(*accent, 255))
    draw.text((x1 + 22, y1 + 48), val_str, font=font_big, fill=(252, 240, 212, 255))


def resolve_anchor(spec, wf, ls, le, total_frames: int) -> int:
    """Resolve storyboard timing anchors ('ls', 'le', 'wf', 'frame', 'end') cleanly."""
    if isinstance(spec, int):
        return max(0, spec)
    kind = spec.get("type", "frame")
    off = int(spec.get("offset", 0))
    if kind == "frame":
        return max(0, int(spec.get("value", 0)) + off)
    if kind == "ls":
        return max(0, ls(int(spec["line"])) + off)
    if kind == "le":
        return max(0, le(int(spec["line"])) + off)
    if kind == "wf":
        return max(0, wf(spec["word"], int(spec["line"]), float(spec.get("fb", 0.0))) + off)
    if kind == "end":
        return max(0, total_frames + off)
    return max(0, off)


def main():
    global VOICE_DELAY
    parser = argparse.ArgumentParser()
    parser.add_argument("--slug", default=None, help="Video slug under videos/<slug>/ with storyboard.json")
    parser.add_argument("--out", default=None, help="Output MP4 path (relative to repo root or absolute)")
    parser.add_argument("--preview-frames", action="store_true")
    args = parser.parse_args()

    if args.slug:
        ep_dir = os.path.join(ROOT, "videos", args.slug)
        pub_ep_dir = os.path.join(ROOT, "public", "videos", args.slug)
        sb = json.load(open(os.path.join(ep_dir, "storyboard.json"), encoding="utf-8"))
        cfg = json.load(open(os.path.join(ep_dir, "config.json"), encoding="utf-8")) if os.path.exists(os.path.join(ep_dir, "config.json")) else {}
        VOICE_DELAY = float(sb.get("voice_delay", cfg.get("voiceDelay", 0.20)))
        art_out = os.path.join(ROOT, sb.get("art_dir", f"public/art/{args.slug}"))
        out_mp4 = args.out if args.out else os.path.join(ROOT, "out", f"{args.slug}.mp4")
        if not os.path.isabs(out_mp4):
            out_mp4 = os.path.join(ROOT, out_mp4)
        prepare_assets_from_storyboard(sb, art_out)
    else:
        ep_dir = EP_DIR
        pub_ep_dir = PUB_EP_DIR
        sb = None
        art_out = ART_OUT
        out_mp4 = OUT_MP4
        prepare_assets()

    timing = json.load(open(os.path.join(ep_dir, "timing.json"), encoding="utf-8"))
    ep = json.load(open(os.path.join(ep_dir, "episode.json"), encoding="utf-8"))

    def wf(word_sub: str, line_idx: int, fb_sec: float = 0.0) -> int:
        target = word_sub.lower().strip(".,!?—")
        for w in timing["words"]:
            if w["line"] == line_idx and target in w["text"].lower():
                return max(0, round((w["start"] + VOICE_DELAY) * FPS) - 2)
        return max(0, round((fb_sec + VOICE_DELAY) * FPS))

    def ls(line_idx: int) -> int:
        ws = [w for w in timing["words"] if w["line"] == line_idx]
        return max(0, round((ws[0]["start"] + VOICE_DELAY) * FPS) - 2)

    def le(line_idx: int) -> int:
        ws = [w for w in timing["words"] if w["line"] == line_idx]
        return round((ws[-1]["end"] + VOICE_DELAY) * FPS)

    tail_pad = float(sb.get("tail_pad", 2.8)) if sb else 2.8
    total_frames = round((timing["words"][-1]["end"] + VOICE_DELAY + tail_pad) * FPS)
    voice_env = load_voice_envelope(os.path.join(pub_ep_dir, "voice.wav"), total_frames)

    if sb is not None:
        shots = []
        for idx_sh, sh in enumerate(sb["shots"]):
            f_val = resolve_anchor(sh["at"], wf, ls, le, total_frames)
            if idx_sh > 0:
                f_val = max(shots[-1][0] + 2, f_val)
            shots.append((
                f_val,
                sh["asset"],
                tuple(sh["from"]),
                tuple(sh["to"]),
                sh.get("fx", "dust"),
                int(sh.get("shake", 0)),
                sh.get("curve", "cont"),
                sh.get("trans", "hard"),
                bool(sh.get("rack", False)),
            ))
        f_53 = shots[-2][0] if len(shots) >= 2 else max(0, total_frames - 90)
        f_54 = shots[-1][0] if shots else max(0, total_frames - 60)
        co = sb.get("counter_overlay")
        duel_word_f = resolve_anchor(co["at"], wf, ls, le, total_frames) if co else total_frames + 999
        counter_cfg = co
        endcard_cfg = sb.get("endcard", {})
        prop_cfg = sb.get("props", {})
        zoro_end_f = f_54
    else:
        counter_cfg = {"fx_mode": "duel_2001", "start_num": 1, "end_num": 2001, "suffix": "DUELS", "y": 320}
        endcard_cfg = {
            "title": "THE ANIME PAWN SHOP",
            "tagline": "EVERY LEGEND HAS A PRICE",
            "question": "WHICH ITEM SHOULD JACK BRING NEXT?",
        }
        prop_cfg = {"sheathed": "05_sword_sheathed.png", "drawn": "09_sword_drawn.png"}

    if sb is None:
        # Exact timestamps for all 56 unique full-scene cuts (~1.5s average!)
        f_01 = 0
        f_02 = wf("there's", 0, 1.88)
        f_03 = wf("what", 0, 3.36)
        f_04 = le(0) + 4
        f_05 = ls(1)
        f_06 = ls(2) - 2                # Sword SLAM!
        f_07 = wf("Looks", 2, 9.47)      # Macro hands + loupe
        f_08 = wf("dojo", 2, 10.52)      # Squint
        f_09 = wf("Fifty", 2, 11.98)     # OTS coin toss (4:3 pan)
        f_10 = ls(3)                     # Jack lean-in
        f_11 = wf("Look", 3, 16.14)      # Hands draw
        f_12 = le(3) + 2                 # Macro hamon gleaming steel!
        f_13 = ls(4)                     # Glasses reflecting blade
        f_14 = wf("Ichimonji", 4, 18.97) # Awed close-up
        f_15 = ls(5)                     # Hammer sparks on anvil!
        f_16 = wf("Kozaburo", 5, 21.23)  # Kozaburo wide forge
        f_17 = ls(6)                     # Kuina bokken raise
        f_18 = ls(7)                     # Dojo wide duel
        f_19 = wf("two", 7, 26.10)       # Straining bokken clash (4:3 pan)
        f_20 = wf("one", 7, 27.01)       # Kuina standing over fallen Zoro
        f_21 = ls(8)                     # Twilight shrine graveyard rain
        f_22 = wf("sword", 8, 29.86)     # Young Zoro oath in rain
        f_23 = wf("promise", 8, 31.18)   # Macro bruised fists on white hilt
        f_24 = ls(9)                     # OTS Jack smirk
        f_25 = wf("One", 9, 34.16)       # Jack finger-up 100M
        f_26 = ls(10)                    # Shocked glasses grab
        f_27 = wf("Are", 10, 38.40)      # Extreme Dutch shouting over lamp
        f_28 = ls(11)                    # White blade lying ominous on counter
        f_29 = wf("Zoro", 11, 41.60)     # Zoro 3-sword crimson phantom
        f_30 = wf("down", 11, 42.58)     # Zoro glowing scarred crimson eye
        f_31 = wf("Twenty", 11, 43.48)   # Pawnbroker sliding lacquer tray (20M)
        f_32 = ls(12)                    # Jack tapping scabbard relaxed
        f_33 = ls(13)                    # Marine Captain on harbor pier
        f_34 = wf("ninety", 13, 50.22)   # Macro overflowing gold chest & bills (90M)
        f_35 = wf("trap", 13, 52.80)     # Stern Marine silhouette on stormy deck
        f_36 = ls(14)                    # Pawnbroker slamming desk
        f_37 = wf("Marines", 14, 57.08)  # Smoke-lit low angle disbelief
        f_38 = wf("Marines", 14, 57.08) + 22 # Wide two-shot across pawn shop!
        f_39 = ls(15)                    # Half-shadow Jack reaching for hilt
        f_40 = wf("Unless", 15, 60.35)   # Jack back-turn at door
        f_41 = ls(16)                    # Knuckles crushing red velvet
        f_42 = wf("Forty", 16, 63.83)    # Sweating desperate grip (45M)
        f_43 = ls(17)                    # Jack pulling door open into blue rain (80M)
        f_44 = wf("respect", 17, 68.39)  # Jack eyes in warm/cool split light
        f_45 = ls(18)                    # Pawnbroker pointing straight at camera (65M)
        f_46 = wf("Final", 18, 72.69)    # Profile fist pounding counter
        f_47 = wf("kicks", 18, 74.43)    # Door splintering crimson lightning 3-sword shadow!
        f_48 = wf("point", 18, 76.13)    # Fierce squinting eyes under spectacles
        f_49 = ls(19)                    # Firm handshake over cash bundles! (SOLD!)
        f_50 = wf("keep", 19, 79.16)     # Oiled cloth polishing mirror steel
        f_51 = wf("rust", 19, 80.83)     # Locked glass case key turn
        f_52 = ls(20)                    # Low-angle past case to empty rainy doorway
        f_53 = wf("more", 20, 84.67)     # Jack walking up rainy stairs
        f_54 = le(20) + 12               # Cozy rainy pawn shop storefront farewell!

        duel_word_f = f_19
        zoro_end_f = f_47

        # (at, asset_file, cam_from(zoom,px,py,rot), cam_to(zoom,px,py,rot), fx_mode, shake_len, curve, trans_in, rack)
        shots = [
            # ACT 1: Continuous push from dark rainy stairs -> lantern -> doorway -> bell entrance
            (f_01, "01_alley.png",           (1.06,   0,-110, 0.0), (1.28,   0,  40, 0.0), "rain",       0, "accel",  "hard",   False),
            (f_02, "e01_lantern_rain.png",   (1.06, -20,  25, 0.0), (1.28,  20, -25, 0.0), "rain_warm",  0, "cont",   "zoom_in",False),
            (f_03, "02_door_pov.png",        (1.06,   0,  20, 0.0), (1.26,   0, -20, 0.0), "rain_warm",  0, "accel",  "zoom_in",False),
            (f_04, "e02_door_bell.png",      (1.08, -20, -20, 0.0), (1.24,  25,  15, 0.0), "rain_warm",  6, "snap",   "whip_L", False),
            (f_05, "03_owner_polish.png",    (1.10,  30, -10, 0.0), (1.20, -20,   5, 0.0), "dust",       0, "snap",   "whip_R", False),

            # ACT 2: Slam + appraisal + 50k fakeout
            (f_06, "04_counter_bg.png",      (1.06,   0, -15,-0.6), (1.20,   0,  15, 0.0), "slam_prop", 12, "snap",   "whip_D", False),
            (f_07, "e03_hands_loupe.png",    (1.10,-260,  15, 0.0), (1.22, 190, -15, 0.0), "dust",       0, "cont",   "zoom_in",True),
            (f_08, "06_owner_squint.png",    (1.08, -15,  15, 0.0), (1.22,  15, -10, 0.0), "dust",       0, "cont",   "whip_U", False),
            (f_09, "e04_ots_coins.png",      (1.08,-260,  10, 0.0), (1.16, 360, -10, 0.0), "dust_cold",  0, "accel",  "whip_L", False),
            (f_10, "07_jack_lean.png",       (1.06,  20,  15,-2.2), (1.24, -15, -15, 0.0), "dust_cold",  0, "snap",   "whip_R", False),

            # ACT 3: Draw -> Hamon -> Glasses Reflection -> Wado Ichimonji!
            (f_11, "08_hands_draw.png",      (1.06, -25,  30,-0.8), (1.28,  25, -30, 0.4), "draw_gleam", 6, "accel",  "whip_D", True),
            (f_12, "e05_macro_hamon.png",    (1.08,-320,  20,-0.4), (1.24, 340, -20, 0.2), "cold_flash", 6, "cont",   "zoom_in",True),
            (f_13, "10_owner_eye.png",       (1.06,   0,  10, 0.0), (1.28,   0, -15, 0.0), "cold_flash", 8, "snap",   "flash_w",False),
            (f_14, "e06_owner_awe.png",      (1.08,-260,  15, 0.0), (1.22, 240, -15, 0.0), "dust_cold",  0, "cont",   "zoom_in",False),

            # ACT 4: Legend Flashback (Forge -> Kuina -> 2001 Duels -> Rain Oath)
            (f_15, "e07_anvil_sparks.png",   (1.08, -15,  25, 0.0), (1.26,  15, -20, 0.0), "sparks",    10, "snap",   "whip_U", True),
            (f_16, "11_fb_forge.png",        (1.12, -25,  20, 0.0), (1.22,  25, -15, 0.0), "sparks",     0, "pull",   "zoom_in",False),
            (f_17, "e08_kuina_raise.png",    (1.08,  25,  15,-0.5), (1.22, -25, -15, 0.3), "dust",       0, "accel",  "whip_R", False),
            (f_18, "12_fb_duel.png",         (1.08,  35, -10, 0.5), (1.24, -35,  15,-0.5), "sparks",     8, "cont",   "whip_L", False),
            (f_19, "e09_bokken_strain.png",  (1.08,-320,   0,-0.4), (1.20, 360,   0, 0.4), "duel_2001", 10, "snap",   "zoom_in",False),
            (f_20, "e10_kuina_victory.png",  (1.06,-380,  10, 0.0), (1.16, 380, -10, 0.0), "duel_2001",  0, "pull",   "whip_R", False),
            (f_21, "e11_shrine_rain.png",    (1.06, -20, -15, 0.0), (1.22,  20,  15, 0.0), "rain",       0, "cont",   "whip_D", False),
            (f_22, "13_fb_oath.png",         (1.08,   0, -15, 0.0), (1.26,   0,  20, 0.0), "rain",       0, "accel",  "zoom_in",False),
            (f_23, "e12_bruised_fists.png",  (1.08,   0,  30, 0.0), (1.26,   0, -30, 0.0), "rain",       0, "cont",   "zoom_in",True),

            # ACT 5: 100M Ask + Zoro Hunts Them Down
            (f_24, "14_jack_100m.png",       (1.08, -30,  10, 0.0), (1.22,  25, -10, 0.0), "dust",       0, "cont",   "whip_R", False),
            (f_25, "17_jack_smirk.png",      (1.08,  20,  10,-0.6), (1.24, -20, -10, 0.4), "dust_cold",  0, "snap",   "zoom_in",False),
            (f_26, "15_owner_insane.png",    (1.06,   0,  20, 0.0), (1.26,   0, -20, 0.0), "warm_flash", 9, "snap",   "whip_L", False),
            (f_27, "e13_owner_dutch.png",    (1.08,-360,   0,-2.4), (1.22, 200, -15,-1.0), "warm_flash", 8, "cont",   "whip_L", False),
            (f_28, "e14_sword_ominous.png",  (1.08,-280,  15, 0.0), (1.22, 280, -15, 0.0), "dust",       0, "accel",  "whip_D", False),
            (f_29, "16_fb_zoro_hunt.png",    (1.06,   0,  30, 0.0), (1.28,   0, -25, 0.0), "crimson",   14, "snap",   "flash_r",False),
            (f_30, "e15_zoro_eye.png",       (1.08,-180,  10, 0.0), (1.26, 160, -10, 0.0), "crimson",    8, "cont",   "zoom_in",True),
            (f_31, "e16_owner_tray.png",     (1.08, -80,  15, 0.0), (1.18, 100, -15, 0.0), "dust",       0, "snap",   "whip_R", False),

            # ACT 6: Marine Captain Bluff
            (f_32, "e17_jack_tap.png",       (1.08,-200,  15, 0.0), (1.20, 140, -15, 0.0), "dust_cold",  0, "cont",   "whip_R", False),
            (f_33, "18_fb_marine.png",       (1.08, -30,  30, 0.0), (1.24,  30, -25, 0.0), "dust_gold",  0, "accel",  "whip_U", False),
            (f_34, "e18_chest_coins.png",    (1.08,-180,  20, 0.0), (1.24, 280, -15, 0.0), "dust_gold",  0, "cont",   "zoom_in",True),
            (f_35, "e19_warship_deck.png",   (1.06,-320,   0, 0.0), (1.18, 320, -15, 0.0), "rain",       0, "pull",   "whip_L", False),
            (f_36, "19_owner_furious.png",   (1.06,   0,  25, 0.0), (1.26,   0, -20, 0.0), "warm_flash",10, "snap",   "whip_D", False),
            (f_37, "e20_owner_smoke.png",    (1.08,-180,  15, 0.0), (1.22, 180, -15, 0.0), "dust",       0, "cont",   "zoom_in",False),
            (f_38, "e21_shop_twoshot.png",   (1.06,-420,   0, 0.0), (1.12, 420,   0, 0.0), "dust",       0, "pull",   "whip_R", False),

            # ACT 7: Walkout Bluff & Climax
            (f_39, "e22_jack_reach.png",     (1.08,-160,  15, 0.0), (1.24, 160, -15, 0.0), "dust_cold",  0, "accel",  "zoom_in",False),
            (f_40, "20_jack_door_turn.png",  (1.08, -25,  15, 0.0), (1.22,  25, -15, 0.0), "rain_warm",  0, "cont",   "whip_R", False),
            (f_41, "e23_knuckles_cloth.png", (1.08,-140,  20, 0.0), (1.24, 140, -15, 0.0), "dust",       8, "snap",   "whip_L", True),
            (f_42, "21_owner_desperate.png", (1.08,  20,  10, 0.0), (1.24, -20, -15, 0.0), "dust",       6, "cont",   "zoom_in",False),
            (f_43, "e24_jack_pull_door.png", (1.06, -25,  15, 0.0), (1.22,  25, -15, 0.0), "rain_warm",  0, "cont",   "whip_R", False),
            (f_44, "e25_jack_eyes.png",      (1.08,-180,  10, 0.0), (1.24, 180, -10, 0.0), "dust_cold",  0, "accel",  "zoom_in",True),
            (f_45, "22_owner_point.png",     (1.06,   0,  20, 0.0), (1.24,   0, -20, 0.0), "dust",       8, "snap",   "whip_L", False),
            (f_46, "e26_owner_profile.png",  (1.08,-220,  10, 0.0), (1.24, 120, -10, 0.0), "warm_flash", 8, "accel",  "zoom_in",False),
            (f_47, "e27_door_splinter.png",  (1.06,-280,  15,-1.5), (1.26, 280, -15, 1.0), "crimson",   14, "snap",   "flash_r",False),
            (f_48, "e28_owner_eyes.png",     (1.08,-140,   0, 0.0), (1.24, 140, -10, 0.0), "dust",       0, "cont",   "zoom_in",True),

            # ACT 8: Deal Sealed & Exit
            (f_49, "e29_handshake_cash.png", (1.08,-240,  10, 0.0), (1.18, 280, -10, 0.0), "dust_gold",  0, "snap",   "whip_D", False),
            (f_50, "e30_oiled_cloth.png",    (1.08,-220,  15, 0.0), (1.22, 220, -15, 0.0), "dust_gold",  0, "cont",   "zoom_in",True),
            (f_51, "23_case_lock.png",       (1.06,   0,  20, 0.0), (1.22,   0, -15, 0.0), "dust_gold",  8, "snap",   "whip_R", False),
            (f_52, "e31_case_doorway.png",   (1.06,-380,  10, 0.0), (1.16, 400, -10, 0.0), "rain_warm",  0, "pull",   "whip_L", False),
            (f_53, "24_jack_exit.png",       (1.08,   0,  15, 0.0), (1.24,   0, -20, 0.0), "rain_warm",  0, "cont",   "zoom_in",False),
            (f_54, "e32_storefront_rain.png",(1.12,-420,   0, 0.0), (1.04, 360,  15, 0.0), "endcard",    0, "pull",   "whip_R", False),
        ]

    imgs = {}
    for _, key, *_ in shots:
        if key not in imgs:
            imgs[key] = cv2.imread(os.path.join(art_out, key))
    sword_sheathed = np.array(Image.open(os.path.join(art_out, prop_cfg["sheathed"])).convert("RGBA")) if prop_cfg.get("sheathed") else None
    sword_drawn = np.array(Image.open(os.path.join(art_out, prop_cfg["drawn"])).convert("RGBA")) if prop_cfg.get("drawn") else None
    vig = make_vignette()
    captions = build_caption_chunks(timing)

    price_hits = []
    for k, p in ep["prices"].items():
        line_idx = p.get("line", 0)
        price_hits.append({"k": k, "who": p["who"], "amount": p["amount"], "at": wf(p["word"], line_idx, 0)})
    price_hits.sort(key=lambda x: x["at"])

    font_cap = ImageFont.truetype(FONT_BOLD, 62)
    font_price_sm = ImageFont.truetype(FONT_BOLD, 24)
    font_price_big = ImageFont.truetype(FONT_BOLD, 42)
    font_title = ImageFont.truetype(FONT_SERIF, 58)
    font_sub = ImageFont.truetype(FONT_BOLD, 28)

    if args.preview_frames:
        prev_name = f"{args.slug}_preview" if args.slug else "v56_preview"
        sc = os.path.join(r"C:\Users\reega\.gemini\antigravity\brain\b4bfd0df-8cf6-4657-8680-542df590d418\scratch", prev_name)
        os.makedirs(sc, exist_ok=True)
        if sb is not None:
            idxs = [min(len(shots) - 1, max(0, round(i * (len(shots) - 1) / 9.0))) for i in range(10)]
            frame_indices = [min(total_frames - 1, shots[i][0] + 12) for i in idxs]
        else:
            frame_indices = [
                12,          # 01_alley cold open
                f_07 + 12,   # e03_hands_loupe (4:3 pan)
                f_09 + 18,   # e04_ots_coins (4:3 pan + 50k pill)
                f_12 + 12,   # e05_macro_hamon + drawn_prop sweep
                f_19 + 16,   # e09_bokken_strain + 2001 duels
                f_30 + 12,   # e15_zoro_eye crimson
                f_38 + 14,   # e21_shop_twoshot pan
                f_47 + 12,   # e27_door_splinter crimson
                f_49 + 14,   # e29_handshake_cash + SOLD 65M
                f_54 + 22,   # e32_storefront_rain endcard
            ]
        pipe = None
    else:
        os.makedirs(os.path.dirname(out_mp4), exist_ok=True)
        tmp_vid = os.path.join(os.path.dirname(out_mp4), f"._tmp_{args.slug or 'zelva'}.mp4")
        pipe = subprocess.Popen(
            [
                "ffmpeg", "-v", "error", "-y",
                "-f", "rawvideo", "-vcodec", "rawvideo",
                "-s", f"{W}x{H}", "-pix_fmt", "bgr24", "-r", str(FPS), "-i", "-",
                "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
                tmp_vid,
            ],
            stdin=subprocess.PIPE,
        )
        frame_indices = range(total_frames)

    def render_shot_layer(idx: int, fr: int) -> tuple[np.ndarray, str, int, int]:
        s_start, img_key, c_from, c_to, fx_mode, shake_len, curve, trans_in, rack = shots[idx]
        s_next = shots[idx + 1][0] if idx + 1 < len(shots) else total_frames
        dur = max(1, s_next - s_start)
        lf = fr - s_start
        u = eval_curve(lf / dur, curve)

        # Subtle organic handheld float (two incommensurate frequencies; feels human, not robotic)
        hh_x = (math.sin(fr / 19.0) * 4.0 + math.sin(fr / 37.0) * 4.5)
        hh_y = (math.cos(fr / 16.0) * 3.5 + math.sin(fr / 29.0) * 3.0) + voice_env[fr] * 6.0
        zoom = c_from[0] + (c_to[0] - c_from[0]) * u
        px = c_from[1] + (c_to[1] - c_from[1]) * u + hh_x
        py = c_from[2] + (c_to[2] - c_from[2]) * u + hh_y
        rot = c_from[3] + (c_to[3] - c_from[3]) * u + math.sin(fr / 41.0) * 0.18

        if shake_len > 0 and lf < shake_len:
            mag = 19.0 * (1.0 - lf / float(shake_len))
            px += math.sin(fr * 2.9) * mag
            py += math.cos(fr * 3.7) * mag

        out = warp_camera(imgs[img_key], zoom, px, py, rot)

        # Cinema lens rack focus on macro inserts (soft -> crisp over first 5 frames)
        if rack and 0 <= lf < 5:
            b_k = 1.0 - lf / 5.0
            ks = 7 if b_k > 0.5 else 5
            soft = cv2.GaussianBlur(out, (ks, ks), 2.2 * b_k)
            out = cv2.addWeighted(soft, 0.75 * b_k, out, 1.0 - 0.75 * b_k, 0)

        if fx_mode == "slam_prop" and sword_sheathed is not None:
            drop_t = min(1.0, max(0.0, (lf - 2) / 5.0))
            bounce = math.sin(max(0.0, lf - 7) * 0.8) * 14.0 * math.exp(-max(0.0, lf - 7) * 0.45) if lf >= 7 else 0.0
            sy = -280.0 * (1.0 - ease_out(drop_t)) + 1060.0 + bounce
            composite_rgba(out, sword_sheathed, W * 0.52, sy, scale=0.88, rot_deg=-12.0 + (1.0 - drop_t) * 6.0)
        elif fx_mode == "drawn_prop" and sword_drawn is not None:
            gleam_u = (lf / max(1.0, dur * 0.75)) * 1.15
            composite_rgba(out, sword_drawn, W * 0.50, H * 0.56, scale=0.92, rot_deg=-2.0, gleam_u=gleam_u)

        return out, fx_mode, lf, dur

    for fr in frame_indices:
        s_idx = 0
        for idx, sh in enumerate(shots):
            if fr >= sh[0]:
                s_idx = idx
            else:
                break

        frame, fx_mode, lf, dur = render_shot_layer(s_idx, fr)
        s_start = shots[s_idx][0]
        trans_in = shots[s_idx][7]

        # Physical camera transitions across first 4 frames (non-ghosting whip-pan, zoom surge, flash cut)
        TR = 4 if trans_in.startswith("whip_") else 3
        if s_idx > 0 and 0 <= lf < TR and trans_in != "hard":
            p = (lf + 1) / float(TR + 1)
            prev_frame, *_ = render_shot_layer(s_idx - 1, fr)
            if trans_in in ("whip_L", "whip_R", "whip_U", "whip_D"):
                u_w = ease_in_out(p)
                st = 29 if 0 < lf < TR - 1 else 15
                if trans_in == "whip_L":
                    slid = np.hstack([prev_frame, frame])[:, int(u_w * W) : int(u_w * W) + W]
                    frame = directional_blur(slid, 1.0, 0.0, strength=st)
                elif trans_in == "whip_R":
                    x0 = int((1.0 - u_w) * W)
                    slid = np.hstack([frame, prev_frame])[:, x0 : x0 + W]
                    frame = directional_blur(slid, 1.0, 0.0, strength=st)
                elif trans_in == "whip_U":
                    slid = np.vstack([prev_frame, frame])[int(u_w * H) : int(u_w * H) + H, :]
                    frame = directional_blur(slid, 0.01, 1.0, strength=st)
                elif trans_in == "whip_D":
                    y0 = int((1.0 - u_w) * H)
                    slid = np.vstack([frame, prev_frame])[y0 : y0 + H, :]
                    frame = directional_blur(slid, 0.01, 1.0, strength=st)
            elif trans_in == "zoom_in":
                cur_b = radial_zoom_blur(frame, frac=0.06 * (1.0 - p))
                prv_b = radial_zoom_blur(prev_frame, frac=0.10 * p)
                w_cur = pow(p, 1.2)
                frame = cv2.addWeighted(prv_b, 1.0 - w_cur, cur_b, w_cur, 0)
            elif trans_in in ("flash_w", "flash_r"):
                flash_k = 0.72 * (1.0 - lf / float(TR))
                col = np.array([255, 248, 238] if trans_in == "flash_w" else [55, 45, 255], dtype=np.float32)
                frame = np.clip(frame.astype(np.float32) * (1.0 - flash_k) + col * flash_k, 0, 255).astype(np.uint8)

        # Warm shop lamp atmosphere inside interiors (skip cold exteriors & crimson flash)
        if fx_mode in ("dust", "dust_gold", "slam_prop", "warm_flash"):
            add_lantern_glow(frame, fr, warm=True)

        if fx_mode in ("rain", "rain_warm", "endcard"):
            add_rain(frame, fr, count=70, alpha=0.38 if fx_mode != "endcard" else 0.24)
        if fx_mode in ("dust", "rain_warm", "dust_gold"):
            add_particles(frame, fr, 26, (150, 215, 255), rise_speed=0.9, alpha=0.52)
        elif fx_mode == "dust_cold":
            add_particles(frame, fr, 22, (255, 225, 165), rise_speed=0.8, alpha=0.45)
        elif fx_mode == "sparks":
            add_particles(frame, fr, 46, (80, 175, 255), rise_speed=3.4, alpha=0.78)
        elif fx_mode == "crimson":
            add_particles(frame, fr, 42, (85, 70, 255), rise_speed=2.6, alpha=0.75)

        if fx_mode in ("cold_flash", "warm_flash", "crimson"):
            if 0 <= lf < 7:
                k = 0.42 * (1.0 - lf / 7.0)
                col = np.array([255, 235, 200] if fx_mode == "cold_flash" else [60, 50, 255] if fx_mode == "crimson" else [160, 215, 255], dtype=np.float32)
                frame = np.clip(frame.astype(np.float32) * (1.0 - k) + col * k, 0, 255).astype(np.uint8)

        frame = np.clip(frame.astype(np.float32) * vig, 0, 255).astype(np.uint8)
        if fx_mode == "endcard":
            dim = 0.55 * min(1.0, lf / 16.0)
            frame = (frame.astype(np.float32) * (1.0 - dim)).astype(np.uint8)

        pil_img = Image.fromarray(frame[:, :, ::-1])
        draw = ImageDraw.Draw(pil_img, "RGBA")

        if counter_cfg and fx_mode == counter_cfg.get("fx_mode") and fr >= duel_word_f - 4:
            s_n = int(counter_cfg.get("start_num", 1))
            e_n = int(counter_cfg.get("end_num", 100))
            dn = int(s_n + (e_n - s_n) * min(1.0, max(0.0, (fr - duel_word_f) / 30.0)))
            d_txt = f"{dn:,} {counter_cfg.get('suffix', 'BATTLES')}".strip()
            db = draw.textbbox((0, 0), d_txt, font=font_title, stroke_width=6)
            draw.text((W // 2 - (db[2] - db[0]) // 2, int(counter_cfg.get("y", 320))), d_txt, font=font_title, fill=(255, 224, 130, 255), stroke_width=6, stroke_fill=(20, 14, 10, 255))

        active_price = None
        for idx_p, phit in enumerate(price_hits):
            if fr >= phit["at"]:
                next_at = price_hits[idx_p + 1]["at"] if idx_p + 1 < len(price_hits) else total_frames
                end_p = min(next_at, phit["at"] + (75 if phit["k"] == "deal" else 62), f_53 + 6)
                if fr <= end_p:
                    active_price = phit
        if active_price:
            draw_price_pill(pil_img, active_price["who"], active_price["amount"], ep.get("currency", "฿"),
                            fr - active_price["at"], active_price["k"] == "deal", font_price_sm, font_price_big)

        t_sec = fr / float(FPS)
        if fr < f_54:
            active_cap = None
            for cap in captions:
                if cap["start"] <= t_sec <= cap["end"]:
                    active_cap = cap
            if active_cap:
                draw_ex15_caption(pil_img, active_cap["text"], t_sec - active_cap["start"], font_cap)

        if fx_mode == "endcard":
            op = int(255 * min(1.0, lf / 16.0))
            ec_title = endcard_cfg.get("title", "THE ANIME PAWN SHOP")
            ec_tag = endcard_cfg.get("tagline", " ".join(ep.get("tagline", ["EVERY LEGEND", "HAS A PRICE"])))
            ec_q = endcard_cfg.get("question", ep.get("question", "WHICH ITEM SHOULD JACK BRING NEXT?"))
            for txt, y_pos, fnt, col in [
                (ec_title, 760, font_title, (245, 214, 140, op)),
                (ec_tag, 850, font_sub, (246, 195, 61, op)),
                (ec_q, 980, font_sub, (255, 255, 255, op)),
            ]:
                b = draw.textbbox((0, 0), txt, font=fnt, stroke_width=5)
                draw.text((W // 2 - (b[2] - b[0]) // 2, y_pos), txt, font=fnt, fill=col, stroke_width=5, stroke_fill=(10, 10, 14, op))

        out_bgr = np.array(pil_img)[:, :, ::-1]
        if args.preview_frames:
            cv2.imwrite(os.path.join(sc, f"z56_{fr:04d}.png"), out_bgr)
        else:
            pipe.stdin.write(out_bgr.tobytes())

    if args.preview_frames:
        print("Saved 56-cut preview frames.")
        return

    pipe.stdin.close()
    rc = pipe.wait()
    if rc != 0:
        raise RuntimeError(f"FFmpeg encode failed with exit {rc}")

    if sb is not None:
        sfx_events = []
        for s_item in sb.get("sfx", []):
            sfx_events.append((resolve_anchor(s_item["at"], wf, ls, le, total_frames), s_item["file"], float(s_item.get("vol", 0.7))))
        for sh_idx, sh_tup in enumerate(shots):
            if sh_idx > 0 and sh_tup[7].startswith("whip_") and sh_idx not in sb.get("skip_whip_sfx", []):
                sfx_events.append((max(0, sh_tup[0] - 2), "sfx/whoosh.wav", 0.22))
    else:
        sfx_events = [
            (max(0, f_04 - 3), "sfx/repair-shop/bell.wav", 0.55),        # J-cut bell leads doorway reveal
            (f_06 + 1,         "sfx/pawn-25d/sword-slam.wav", 0.85),
            (max(0, f_11 - 3), "sfx/pawn-25d/sword-draw.wav", 0.88),      # J-cut steel draw pull
            (f_13,             "sfx/boom.wav", 0.58),
            (max(0, f_15 - 2), "sfx/op-pika-pika/sword-clash.wav", 0.55), # J-cut anvil strike
            (f_19 + 4,         "sfx/op-pika-pika/sword-clash.wav", 0.58),
            (max(0, f_29 - 3), "sfx/pawn-25d/threat-slash.wav", 0.90),    # J-cut Zoro threat
            (max(0, f_33 - 2), "sfx/whoosh.wav", 0.42),
            (f_36,             "sfx/repair-shop/thump.wav", 0.65),
            (f_42,             "sfx/repair-shop/thump.wav", 0.60),
            (max(0, f_47 - 3), "sfx/pawn-25d/threat-slash.wav", 0.84),
            (max(0, f_49 - 2), "sfx/pawn-25d/cash-register.wav", 0.80),
            (f_51 + 4,         "sfx/pawn-25d/case-lock.wav", 0.78),
            (f_51 + 12,        "sfx/pawn-25d/stamp.wav", 0.85),
            (f_54 - 6,         "sfx/repair-shop/bell.wav", 0.48),
        ]
        # Subtle soft whip whoosh on major spatial whip jumps
        for wf_at in [f_09, f_15, f_26, f_31, f_40, f_49]:
            sfx_events.append((max(0, wf_at - 2), "sfx/whoosh.wav", 0.24))
    for phit in price_hits:
        if phit["k"] != "deal":
            sfx_events.append((phit["at"], "sfx/repair-shop/click.wav", 0.55))

    total_sec = total_frames / float(FPS)
    inputs = [
        "-i", tmp_vid,
        "-i", os.path.join(pub_ep_dir, "voice.wav"),
        "-stream_loop", "-1", "-i", os.path.join(ROOT, "public", "sfx", "pawn-anime", "rain.wav"),
        "-stream_loop", "-1", "-i", os.path.join(ROOT, "public", "sfx", "repair-shop", "room.wav"),
    ]
    filter_parts = [
        f"[1:a]adelay={int(VOICE_DELAY*1000)}|{int(VOICE_DELAY*1000)},apad=whole_dur={total_sec:.2f},volume=1.15[v]",
        f"[2:a]atrim=0:{total_sec:.2f},afade=t=out:st={total_sec-1.2:.2f}:d=1.2,volume=0.18[rain]",
        f"[3:a]atrim=0:{total_sec:.2f},afade=t=out:st={total_sec-1.2:.2f}:d=1.2,volume=0.28[room]",
    ]
    mix_labels = ["[v]", "[rain]", "[room]"]
    for idx_s, (f_at, rel_p, vol) in enumerate(sfx_events):
        abs_p = os.path.join(ROOT, "public", rel_p)
        if not os.path.exists(abs_p):
            continue
        in_idx = 4 + len(mix_labels) - 3
        inputs.extend(["-i", abs_p])
        ms = max(0, int(round((f_at / float(FPS)) * 1000)))
        lbl = f"s{idx_s}"
        filter_parts.append(f"[{in_idx}:a]adelay={ms}|{ms},volume={vol:.2f}[{lbl}]")
        mix_labels.append(f"[{lbl}]")

    fc = ";".join(filter_parts) + f";{''.join(mix_labels)}amix=inputs={len(mix_labels)}:duration=first:normalize=0,loudnorm=I=-14:TP=-1:LRA=11[aout]"
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", fc,
         "-map", "0:v", "-map", "[aout]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", out_mp4],
        check=True,
    )
    os.remove(tmp_vid)
    print(f"Rendered & mastered 56-cut cohesive MP4 -> {out_mp4}")


if __name__ == "__main__":
    main()
