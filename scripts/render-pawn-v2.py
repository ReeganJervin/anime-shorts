"""
Full YouTube-Standard Multi-Plane 2.5D Renderer ("Ex-15.mp4 / -v377FB3qu0" method) for Pawn Shop #2: Wado Ichimonji.
- Uses separated Flow backgrounds + green-screen character/prop cutouts (0 credits)
- 3 independent 3D depth planes on every dialogue & action shot:
    Plane 0: Background set (0.42x camera parallax + optional DoF softness)
    Plane 1: Midground character actor(s) (1.00x parallax + weight-shift sway + breathing + speaker emphasis + multi-actor clash)
    Plane 2: Foreground counter rail / lamp / slamming & drawn katana props (1.48x parallax)
- Rapid 1.0-2.0s cuts mapped to exact narration/dialogue clauses (40+ shots, cold hook at 0.2s, no blocking title)
- Ex-15.mp4 bright matte readability grade, yellow stroked captions, sleek top-right price ticker
- Seamless full-duration rain/room ambience + timed SFX mastered to -14 LUFS -> out/pawn-02-wado-ichimonji-25d.mp4

Usage: python scripts/render-pawn-v2.py [--preview-frames]
"""
import argparse
import json
import math
import os
import subprocess
import wave
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FLOW_OUT = r"C:\Users\reega\flow-mcp-out"
ART_BG = os.path.join(ROOT, "public", "art", "pawn-v2", "bg")
ART_FG = os.path.join(ROOT, "public", "art", "pawn-v2", "fg")
EP_DIR = os.path.join(ROOT, "videos", "pawn-02-wado-ichimonji-25d")
PUB_EP_DIR = os.path.join(ROOT, "public", "videos", "pawn-02-wado-ichimonji-25d")
OUT_MP4 = os.path.join(ROOT, "out", "pawn-02-wado-ichimonji-25d.mp4")

W, H, FPS = 1080, 1920, 30
VOICE_DELAY = 0.20

FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"
FONT_SERIF = r"C:\Windows\Fonts\georgiab.ttf" if os.path.exists(r"C:\Windows\Fonts\georgiab.ttf") else FONT_BOLD


def remove_corner_watermarks(bgr: np.ndarray) -> np.ndarray:
    """Cleanly remove Flow's bottom-right 4-point diamond star and/or AI pill without smudging scene art."""
    h, w = bgr.shape[:2]
    sx, sy = w / 768.0, h / 1376.0
    mask = np.zeros((h, w), dtype=np.uint8)

    # 1) Fixed 4-point Gemini/Flow diamond star at (w - 129, h - 131)
    cx, cy = w - 129.0 * sx, h - 131.0 * sy
    rx, ry = 30.0 * sx, 30.0 * sy
    y0, y1 = max(0, int(cy - ry - 4)), min(h, int(cy + ry + 5))
    x0, x1 = max(0, int(cx - rx - 4)), min(w, int(cx + rx + 5))
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    dist = (np.abs(xx - cx) / rx) ** 0.70 + (np.abs(yy - cy) / ry) ** 0.70
    star_roi = ((dist <= 1.0) & (np.abs(xx - cx) <= rx) & (np.abs(yy - cy) <= ry)).astype(np.uint8) * 255
    mask[y0:y1, x0:x1] = np.maximum(mask[y0:y1, x0:x1], cv2.dilate(star_roi, np.ones((3, 3), np.uint8), iterations=1))

    # 2) Optional circular "AI" pill in [h-64:h-10, w-64:w-10] (seen on a few gens)
    ay0, ay1 = max(0, int(h - 62 * sy)), max(0, int(h - 10 * sy))
    ax0, ax1 = max(0, int(w - 62 * sx)), max(0, int(w - 10 * sx))
    roi = bgr[ay0:ay1, ax0:ax1]
    if roi.size > 0:
        hsv = cv2.cvtColor(roi, cv2.COLOR_BGR2HSV)
        # Bright desaturated grey/white pill
        pill = ((hsv[:, :, 1] < 38) & (hsv[:, :, 2] > 165)).astype(np.uint8) * 255
        if 40 < cv2.countNonZero(pill) < int(roi.shape[0] * roi.shape[1] * 0.72):
            mask[ay0:ay1, ax0:ax1] = np.maximum(mask[ay0:ay1, ax0:ax1], cv2.dilate(pill, np.ones((3, 3), np.uint8), iterations=1))

    return cv2.inpaint(bgr, mask, 4, cv2.INPAINT_TELEA)


def apply_ex15_grade(bgr: np.ndarray) -> np.ndarray:
    """Gentle Ex-15.mp4 matte readability lift: brightens crushed shadows while keeping crisp black ink."""
    f = bgr.astype(np.float32) / 255.0
    # Lift deep shadows cleanly (keeps 0 ink black, lifts 0.08-0.35 dark tones for phone clarity)
    lifted = np.power(f, 0.88)
    # Slight warm saturation pop
    out = np.clip(lifted * 255.0, 0, 255).astype(np.uint8)
    return out


def key_greenscreen(src: str, dst: str, crop_tight: bool = True) -> bool:
    bgr = cv2.imread(src)
    if bgr is None:
        return False
    bgr = remove_corner_watermarks(bgr)
    bgr = cv2.copyMakeBorder(bgr, 4, 4, 4, 4, cv2.BORDER_CONSTANT, value=(0, 255, 0))
    h, w = bgr.shape[:2]
    b, g, r = [bgr[:, :, i].astype(np.int16) for i in range(3)]
    green_excess = g - np.maximum(r, b)
    is_green = ((green_excess >= 28) & (g >= 95)).astype(np.uint8)

    num, labels = cv2.connectedComponents(is_green, connectivity=4)
    border = set(labels[0, :].tolist() + labels[h - 1, :].tolist() + labels[:, 0].tolist() + labels[:, w - 1].tolist())
    border.discard(0)
    # Only punch pure neon chroma green in interior holes (protects Zoro's dark pine-green hair!)
    ext_bg = np.isin(labels, list(border)) | ((green_excess >= 75) & (g >= 185))

    alpha = np.where(ext_bg, 0, 255).astype(np.uint8)
    dilated = cv2.dilate(ext_bg.astype(np.uint8), np.ones((5, 5), np.uint8), iterations=1).astype(bool)
    fringe = dilated & (~ext_bg)
    spill = np.clip((green_excess - 8) / 46.0, 0.0, 1.0)
    alpha = np.where(fringe & (green_excess > 10), np.minimum(alpha, np.clip((1.0 - spill) * 255.0, 0, 255).astype(np.uint8)), alpha)

    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.float32)
    mask_despill = fringe & (green_excess > 0)
    if np.any(mask_despill):
        max_rb = np.maximum(rgb[:, :, 0], rgb[:, :, 2])
        rgb[:, :, 1] = np.where(mask_despill, np.minimum(rgb[:, :, 1], max_rb), rgb[:, :, 1])

    rgba = np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), alpha])[4:-4, 4:-4]

    # Remove tiny disconnected floating speckles (< 250 px area) e.g. stray watermark fragments
    fg_bin = (rgba[:, :, 3] > 24).astype(np.uint8)
    nf, lab_fg, stats, _ = cv2.connectedComponentsWithStats(fg_bin, connectivity=8)
    for k in range(1, nf):
        if stats[k, cv2.CC_STAT_AREA] < 250:
            rgba[lab_fg == k, 3] = 0

    if crop_tight:
        ys, xs = np.where(rgba[:, :, 3] > 8)
        if len(xs) and len(ys):
            pad = 8
            rgba = rgba[max(0, int(ys.min()) - pad) : min(rgba.shape[0], int(ys.max()) + 1 + pad),
                        max(0, int(xs.min()) - pad) : min(rgba.shape[1], int(xs.max()) + 1 + pad)]
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    Image.fromarray(rgba, "RGBA").save(dst)
    return True


def prepare_assets():
    os.makedirs(ART_BG, exist_ok=True)
    os.makedirs(ART_FG, exist_ok=True)

    bgs = {
        "bg_alley.png":        ("pawn-02-zelva-batchA", "scene-01.png"),
        "bg_door_pov.png":     ("pawn-02-wado-25d-batch1", "scene-02.png"),
        "bg_shop_wall.png":    ("pawn-02-layers-bgs", "scene-08.png"),
        "bg_counter.png":      ("pawn-02-zelva-batchA", "scene-04.png"),
        "bg_hands_draw.png":   ("pawn-02-zelva-batchB", "scene-02.png"),
        "bg_forge.png":        ("pawn-02-layers-bgs", "scene-02.png"),
        "bg_dojo.png":         ("pawn-02-layers-bgs", "scene-01.png"),
        "bg_courtyard.png":    ("pawn-02-layers-bgs", "scene-05.png"),
        "bg_crimson_zoro.png": ("pawn-02-layers-bgs", "scene-05.png"),  # Tinted crimson storm mist in renderer (no double Zoro!)
        "bg_harbor.png":       ("pawn-02-layers-bgs", "scene-06.png"),
        "bg_case_lock.png":    ("pawn-02-zelva-batchD", "scene-05.png"),
        "bg_jack_exit.png":    ("pawn-02-zelva-batchD", "scene-06.png"),
    }
    missing = []
    for out_name, (batch, sc) in bgs.items():
        src = os.path.join(FLOW_OUT, batch, sc)
        if not os.path.exists(src):
            missing.append(f"BG:{batch}/{sc}")
            continue
        bgr = cv2.imread(src)
        bgr = remove_corner_watermarks(bgr)
        bgr = apply_ex15_grade(bgr)
        bgr = cv2.resize(bgr, (1296, 2304), interpolation=cv2.INTER_LANCZOS4)
        cv2.imwrite(os.path.join(ART_BG, out_name), bgr)

    fgs = {
        "fg_owner_calm.png":     ("pawn-02-layers-chars", "scene-01.png", True),
        "fg_owner_squint.png":   ("pawn-02-layers-chars", "scene-02.png", True),
        "fg_owner_shock.png":    ("pawn-02-layers-chars", "scene-03.png", True),
        "fg_owner_furious.png":  ("pawn-02-layers-chars", "scene-04.png", True),
        "fg_owner_point.png":    ("pawn-02-layers-chars", "scene-05.png", True),
        "fg_jack_lean.png":      ("pawn-02-layers-chars", "scene-06.png", True),
        "fg_jack_finger.png":    ("pawn-02-layers-chars", "scene-07.png", True),
        "fg_jack_backturn.png":  ("pawn-02-layers-chars", "scene-08.png", True),
        "fg_counter_rail.png":   ("pawn-02-layers-chars", "scene-09.png", False),
        "fg_kuina_lunge.png":    ("pawn-02-layers-chars", "scene-10.png", True),
        "fg_zoro_kid_lunge.png": ("pawn-02-layers-chars", "scene-11.png", True),
        "fg_zoro_adult.png":     ("pawn-02-layers-chars", "scene-12.png", True),
        "fg_kozaburo.png":       ("pawn-02-layers-bgs", "scene-03.png", True),
        "fg_zoro_oath.png":      ("pawn-02-layers-bgs", "scene-04.png", True),
        "fg_marine_chest.png":   ("pawn-02-layers-bgs", "scene-07.png", True),
        "fg_sword_sheathed.png": ("pawn-02-zelva-batchA", "scene-05.png", True),
        "fg_sword_drawn.png":    ("pawn-02-zelva-batchB", "scene-03.png", True),
    }
    for out_name, (batch, sc, tight) in fgs.items():
        src = os.path.join(FLOW_OUT, batch, sc)
        if not os.path.exists(src):
            missing.append(f"FG:{batch}/{sc}")
            continue
        if not key_greenscreen(src, os.path.join(ART_FG, out_name), crop_tight=tight):
            missing.append(out_name)

    if missing:
        raise RuntimeError(f"Missing Flow assets: {missing}")
    print(f"Prepared {len(bgs)} BGs + {len(fgs)} green-screen cutouts in public/art/pawn-v2/")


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


def warp_bg(img_bgr: np.ndarray, zoom: float, pan_x: float, pan_y: float, rot_deg: float) -> np.ndarray:
    ih, iw = img_bgr.shape[:2]
    base = max(W / iw, H / ih) * zoom
    M = cv2.getRotationMatrix2D((iw / 2.0 + pan_x, ih / 2.0 + pan_y), rot_deg, base)
    M[0, 2] += W / 2.0 - (iw / 2.0 + pan_x)
    M[1, 2] += H / 2.0 - (ih / 2.0 + pan_y)
    return cv2.warpAffine(img_bgr, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)


def composite_rgba(dst_bgr: np.ndarray, rgba: np.ndarray, cx: float, cy: float, scale: float,
                   rot_deg: float = 0.0, gleam_u: float = -1.0, silhouette: bool = False, alpha_mul: float = 1.0):
    rh, rw = rgba.shape[:2]
    M = cv2.getRotationMatrix2D((rw / 2.0, rh / 2.0), rot_deg, scale)
    cos_a, sin_a = abs(M[0, 0]), abs(M[0, 1])
    nw = int(rh * sin_a + rw * cos_a) + 4
    nh = int(rh * cos_a + rw * sin_a) + 4
    M[0, 2] += nw / 2.0 - rw / 2.0
    M[1, 2] += nh / 2.0 - rh / 2.0
    warped = cv2.warpAffine(rgba, M, (nw, nh), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))

    x0 = int(cx - nw / 2.0)
    y0 = int(cy - nh / 2.0)
    sx0, sy0 = max(0, -x0), max(0, -y0)
    dx0, dy0 = max(0, x0), max(0, y0)
    cw = min(nw - sx0, W - dx0)
    ch = min(nh - sy0, H - dy0)
    if cw <= 0 or ch <= 0:
        return

    patch = warped[sy0 : sy0 + ch, sx0 : sx0 + cw]
    a = (patch[:, :, 3:4].astype(np.float32) / 255.0) * alpha_mul
    fg_bgr = patch[:, :, :3][:, :, ::-1].astype(np.float32)
    if silhouette:
        fg_bgr = fg_bgr * 0.28 + np.array([28.0, 20.0, 16.0], dtype=np.float32) * 0.72

    if 0.0 <= gleam_u <= 1.2:
        yy, xx = np.mgrid[0:ch, 0:cw].astype(np.float32)
        diag = (xx / max(1, cw)) * 0.7 + (yy / max(1, ch)) * 0.3
        band = np.exp(-((diag - gleam_u) / 0.06) ** 2) * 165.0
        fg_bgr = np.clip(fg_bgr + band[:, :, None], 0, 255)

    roi = dst_bgr[dy0 : dy0 + ch, dx0 : dx0 + cw].astype(np.float32)
    dst_bgr[dy0 : dy0 + ch, dx0 : dx0 + cw] = np.clip(fg_bgr * a + roi * (1.0 - a), 0, 255).astype(np.uint8)


def add_rain(frame: np.ndarray, abs_f: int, count: int = 80, alpha: float = 0.42):
    overlay = frame.copy()
    rng = np.random.default_rng(42)
    xs = rng.uniform(-120, W + 120, count)
    ys0 = rng.uniform(0, H, count)
    spds = rng.uniform(36, 62, count)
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


def add_clash_sparks(frame: np.ndarray, cx: int, cy: int, age_f: int):
    """Radial bright golden-white comic sparks when Kuina & Zoro clash blades."""
    if age_f < 0 or age_f > 22:
        return
    overlay = frame.copy()
    fade = max(0.0, 1.0 - age_f / 22.0)
    for k in range(14):
        ang = (k / 14.0) * 2 * math.pi + 0.21
        r0 = 18 + age_f * 9.5
        r1 = r0 + 55 * fade
        x1, y1 = int(cx + math.cos(ang) * r0), int(cy + math.sin(ang) * r0)
        x2, y2 = int(cx + math.cos(ang) * r1), int(cy + math.sin(ang) * r1)
        cv2.line(overlay, (x1, y1), (x2, y2), (160, 235, 255), 5, cv2.LINE_AA)
        cv2.line(overlay, (x1, y1), (x2, y2), (255, 255, 255), 2, cv2.LINE_AA)
    cv2.addWeighted(overlay, 0.85 * fade, frame, 1.0 - 0.85 * fade, 0, frame)


def make_vignette() -> np.ndarray:
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    nx = (xx - W / 2.0) / (W / 2.0)
    ny = (yy - H / 2.0) / (H / 2.0)
    dist = np.sqrt(nx * nx * 0.85 + ny * ny * 0.9)
    vig = np.clip(1.0 - np.clip((dist - 0.58) / 0.72, 0.0, 1.0) ** 1.6 * 0.45, 0.50, 1.0)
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


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--preview-frames", action="store_true")
    args = parser.parse_args()

    prepare_assets()

    timing = json.load(open(os.path.join(EP_DIR, "timing.json"), encoding="utf-8"))
    ep = json.load(open(os.path.join(EP_DIR, "episode.json"), encoding="utf-8"))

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

    total_frames = round((timing["words"][-1]["end"] + VOICE_DELAY + 2.8) * FPS)
    voice_env = load_voice_envelope(os.path.join(PUB_EP_DIR, "voice.wav"), total_frames)

    # Active speaker per frame for realistic character speaking emphasis
    line_speaker = {}
    for w in timing["words"]:
        if w["line"] not in line_speaker:
            line_speaker[w["line"]] = w.get("speaker")
    frame_speaker = [None] * total_frames
    for l_idx, spk in line_speaker.items():
        if not spk:
            continue
        f0, f1 = ls(l_idx), min(total_frames, le(l_idx) + 3)
        for ff in range(f0, f1):
            frame_speaker[ff] = spk

    # 38 rapid multi-plane cuts (~1.2-2.2s average!)
    # Each entry: dict(at, bg, blur, cam0=(z,px,py,rot), cam1=(z,px,py,rot), actors=[...], counter=bool, fx=..., shake=int)
    # actor dict: dict(fg, x0,y0,s0,r0, x1,y1,s1,r1, spk="Owner"/"Jack"/None, sil=False, sway=1.0)
    def owner_actor(fg, s0=1.48, s1=1.54, y0=980, y1=955, x0=540, x1=540, r0=0.0, r1=0.0, sway=1.0):
        return {"fg": fg, "x0": x0, "y0": y0, "s0": s0, "r0": r0, "x1": x1, "y1": y1, "s1": s1, "r1": r1, "spk": "Owner", "sway": sway, "bottom_lock": False}

    def jack_actor(fg, s0=1.48, s1=1.54, y0=980, y1=955, x0=540, x1=540, r0=0.0, r1=0.0, sil=False, sway=1.0):
        return {"fg": fg, "x0": x0, "y0": y0, "s0": s0, "r0": r0, "x1": x1, "y1": y1, "s1": s1, "r1": r1, "spk": "Jack", "sil": sil, "sway": sway, "bottom_lock": False}

    f_l0_b = wf("there's", 0, 1.88)
    f_l0_c = wf("what", 0, 3.36)
    f_bell = le(0) + 8
    f_l1 = ls(1)
    f_slam = ls(2) - 2
    f_l2_b = wf("Looks", 2, 9.47)
    f_l2_c = wf("Fifty", 2, 11.98)
    f_l3_a = ls(3)
    f_l3_b = wf("Look", 3, 16.14)
    f_draw_sweep = le(3) + 4
    f_l4 = ls(4)
    f_l5 = ls(5)
    f_l6 = ls(6)
    f_l7 = ls(7)
    f_l8_a = ls(8)
    f_l8_b = wf("sword", 8, 29.86)
    f_l9_a = ls(9)
    f_l9_b = wf("One", 9, 34.16)
    f_l10 = ls(10)
    f_l11_a = ls(11)
    f_l11_b = wf("Zoro", 11, 41.6)
    f_l11_c = wf("Twenty", 11, 43.48)
    f_l12 = ls(12)
    f_l13_a = ls(13)
    f_l13_b = wf("trap", 13, 52.8)
    f_l14 = ls(14)
    f_l15_a = ls(15)
    f_l15_b = wf("Unless", 15, 60.35)
    f_l16 = ls(16)
    f_l17_a = ls(17)
    f_l17_b = wf("respect", 17, 68.39)
    f_l18_a = ls(18)
    f_l18_b = wf("Zoro", 18, 74.08)
    f_l19_a = ls(19)
    f_case = wf("sharp", 19, 79.44)
    f_l20 = ls(20)
    f_end = le(20) + 18

    duel_word_f = wf("two", 7, 26.1)
    zoro_end_f = f_l18_b

    shots = [
        # HOOK 0.0s (no title card blocking frame 0!)
        {"at": 0,      "bg": "bg_alley.png",    "blur": False, "c0": (1.08,  0,-130,-1.0), "c1": (1.30,  0,  40, 0.4), "actors": [], "counter": False, "fx": "rain", "shake": 0},
        {"at": f_l0_b, "bg": "bg_door_pov.png", "blur": False, "c0": (1.06,  0,  20, 0.0), "c1": (1.20,  0, -20, 0.0), "actors": [jack_actor("fg_jack_lean.png", s0=0.82, s1=0.98, y0=1020, y1=970, x0=540, x1=540, sil=True, sway=0.6)], "counter": False, "fx": "rain_warm", "shake": 0},
        {"at": f_l0_c, "bg": "bg_shop_wall.png","blur": False, "c0": (1.14,-90, -10, 0.0), "c1": (1.22, 85,  15, 0.0), "actors": [], "counter": False, "fx": "dust", "shake": 0},
        {"at": f_bell, "bg": "bg_shop_wall.png","blur": True,  "c0": (1.10, 50,   0, 0.4), "c1": (1.18,-40, -15,-0.3), "actors": [owner_actor("fg_owner_calm.png", s0=1.22, s1=1.28, y0=935, y1=920)], "counter": True, "fx": "dust", "shake": 0},
        {"at": f_l1,   "bg": "bg_shop_wall.png","blur": True,  "c0": (1.18,-35, -10,-0.3), "c1": (1.24, 30,  10, 0.3), "actors": [owner_actor("fg_owner_calm.png", s0=1.28, s1=1.34, y0=920, y1=910)], "counter": True, "fx": "dust", "shake": 0},

        # SLAM + 50K FAKEOUT (rapid cuts!)
        {"at": f_slam, "bg": "bg_counter.png",  "blur": False, "c0": (1.06,  0, -25,-1.0), "c1": (1.20,  0,  15, 0.4), "actors": [], "counter": False, "fx": "slam_prop", "shake": 12},
        {"at": f_l2_b, "bg": "bg_shop_wall.png","blur": True,  "c0": (1.10,-45,  15, 0.5), "c1": (1.22, 40, -15,-0.5), "actors": [owner_actor("fg_owner_squint.png", s0=1.26, s1=1.38, y0=950, y1=925)], "counter": True, "fx": "dust", "shake": 0},
        {"at": f_l2_c, "bg": "bg_door_pov.png", "blur": True,  "c0": (1.10, 55,  10,-0.8), "c1": (1.22,-45, -15, 0.5), "actors": [jack_actor("fg_jack_lean.png", s0=1.26, s1=1.35, y0=955, y1=935)], "counter": True, "fx": "dust_cold", "shake": 0},

        # REVEAL: PULL THE STEEL -> DRAW -> WADO ICHIMONJI!
        {"at": f_l3_a, "bg": "bg_door_pov.png", "blur": True,  "c0": (1.18,-40,  15,-1.2), "c1": (1.30, 35, -20, 0.8), "actors": [jack_actor("fg_jack_lean.png", s0=1.34, s1=1.44, y0=930, y1=900)], "counter": True, "fx": "dust_cold", "shake": 0},
        {"at": f_l3_b, "bg": "bg_hands_draw.png","blur": False,"c0": (1.06,-35,  30,-1.0), "c1": (1.24, 30, -30, 0.6), "actors": [], "counter": False, "fx": "draw_gleam", "shake": 6},
        {"at": f_draw_sweep, "bg": "bg_counter.png","blur": True,"c0": (1.12, 0,  10, 0.0), "c1": (1.24, 0, -20, 0.0), "actors": [], "counter": False, "fx": "drawn_prop", "shake": 8},
        {"at": f_l4,   "bg": "bg_shop_wall.png","blur": True,  "c0": (1.12,  0,  20, 0.0), "c1": (1.28,  0, -20, 0.0), "actors": [owner_actor("fg_owner_shock.png", s0=1.54, s1=1.62, y0=935, y1=905, sway=1.4)], "counter": True, "fx": "cold_flash", "shake": 10},

        # FLASHBACKS: MULTI-LAYER KOZABURO + KUINA/ZORO DUEL CLASH + OATH
        {"at": f_l5,   "bg": "bg_forge.png",    "blur": True,  "c0": (1.08,-45,  25,-0.6), "c1": (1.22, 45, -20, 0.5), "actors": [{"fg": "fg_kozaburo.png", "x0": 520, "y0": 0, "s0": 1.44, "r0": -1.8, "x1": 560, "y1": 0, "s1": 1.54, "r1": 2.0, "spk": None, "sway": 0.9, "bottom_lock": True}], "counter": False, "fx": "sparks", "shake": 10},
        {"at": f_l6,   "bg": "bg_dojo.png",     "blur": False, "c0": (1.06,-60,  10, 0.6), "c1": (1.20, 20, -10,-0.4), "actors": [{"fg": "fg_kuina_lunge.png", "x0": 320, "y0": 1010, "s0": 1.04, "r0": -2.0, "x1": 500, "y1": 985, "s1": 1.15, "r1": 1.5, "spk": None, "sway": 1.0, "bottom_lock": False}], "counter": False, "fx": "dust", "shake": 0},
        {"at": f_l7,   "bg": "bg_dojo.png",     "blur": False, "c0": (1.08, 60, -15, 0.8), "c1": (1.24,-40,  15,-0.8), "actors": [
            {"fg": "fg_kuina_lunge.png",    "x0": 210, "y0": 1020, "s0": 0.92, "r0": -3.0, "x1": 330, "y1": 1005, "s1": 0.98, "r1": 2.0, "spk": None, "sway": 0.6, "bottom_lock": False},
            {"fg": "fg_zoro_kid_lunge.png", "x0": 870, "y0": 1030, "s0": 0.92, "r0":  3.0, "x1": 740, "y1": 1010, "s1": 0.98, "r1": -2.0, "spk": None, "sway": 0.6, "bottom_lock": False},
        ], "counter": False, "fx": "duel_2001", "shake": 12},
        {"at": f_l8_a, "bg": "bg_courtyard.png","blur": False, "c0": (1.06,  0, -25, 0.0), "c1": (1.18, 25,  10, 0.0), "actors": [{"fg": "fg_zoro_oath.png", "x0": 540, "y0": 0, "s0": 1.24, "r0": 0.0, "x1": 540, "y1": 0, "s1": 1.34, "r1": 0.0, "spk": None, "sway": 0.8, "bottom_lock": True}], "counter": False, "fx": "rain", "shake": 0},
        {"at": f_l8_b, "bg": "bg_courtyard.png","blur": True,  "c0": (1.18, 25,  10, 0.0), "c1": (1.30,-25,  25, 0.0), "actors": [{"fg": "fg_zoro_oath.png", "x0": 540, "y0": 0, "s0": 1.34, "r0": 0.0, "x1": 540, "y1": 0, "s1": 1.46, "r1": 0.0, "spk": None, "sway": 0.9, "bottom_lock": True}], "counter": False, "fx": "rain", "shake": 0},

        # 100M ASK + INSANE REACTION + ZORO HUNTS THEM DOWN
        {"at": f_l9_a, "bg": "bg_shop_wall.png","blur": True,  "c0": (1.12,-30,   0, 0.4), "c1": (1.20, 30, -10,-0.3), "actors": [owner_actor("fg_owner_shock.png", s0=1.52, s1=1.58, y0=945, y1=930)], "counter": True, "fx": "dust", "shake": 0},
        {"at": f_l9_b, "bg": "bg_door_pov.png", "blur": True,  "c0": (1.10,-45,  15, 0.5), "c1": (1.22, 40, -15,-0.5), "actors": [jack_actor("fg_jack_finger.png", s0=1.38, s1=1.46, y0=980, y1=950)], "counter": True, "fx": "dust_cold", "shake": 0},
        {"at": f_l10,  "bg": "bg_shop_wall.png","blur": True,  "c0": (1.10,  0,  30,-0.8), "c1": (1.26,  0, -20, 0.6), "actors": [owner_actor("fg_owner_furious.png", s0=1.40, s1=1.50, y0=980, y1=945, sway=1.3)], "counter": True, "fx": "warm_flash", "shake": 10},
        {"at": f_l11_a,"bg": "bg_shop_wall.png","blur": True,  "c0": (1.18, 40, -10, 0.6), "c1": (1.28,-40, -20,-0.6), "actors": [owner_actor("fg_owner_squint.png", s0=1.40, s1=1.48, y0=970, y1=945)], "counter": True, "fx": "dust", "shake": 0},
        {"at": f_l11_b,"bg": "bg_crimson_zoro.png","blur": True,"c0": (1.06, 0,  30, 0.0), "c1": (1.26,  0, -25, 0.0), "actors": [{"fg": "fg_zoro_adult.png", "x0": 540, "y0": 0, "s0": 1.38, "r0": -1.2, "x1": 540, "y1": 0, "s1": 1.54, "r1": 1.0, "spk": None, "sway": 1.2, "bottom_lock": True}], "counter": False, "fx": "crimson", "shake": 14},
        {"at": f_l11_c,"bg": "bg_shop_wall.png","blur": True,  "c0": (1.14,-35,  15,-0.5), "c1": (1.24, 30, -15, 0.4), "actors": [owner_actor("fg_owner_point.png", s0=1.42, s1=1.50, y0=935, y1=915)], "counter": False, "fx": "dust", "shake": 7},

        # MARINE CAPTAIN BLUFF
        {"at": f_l12,  "bg": "bg_door_pov.png", "blur": True,  "c0": (1.10, 40,  10,-0.8), "c1": (1.22,-35, -15, 0.6), "actors": [jack_actor("fg_jack_lean.png", s0=1.40, s1=1.48, y0=970, y1=945)], "counter": True, "fx": "dust_cold", "shake": 0},
        {"at": f_l13_a,"bg": "bg_harbor.png",   "blur": False, "c0": (1.06,-55,  25, 0.5), "c1": (1.20, 50, -20,-0.4), "actors": [{"fg": "fg_marine_chest.png", "x0": 510, "y0": 0, "s0": 1.40, "r0": 0.0, "x1": 565, "y1": 0, "s1": 1.50, "r1": 0.0, "spk": None, "sway": 0.8, "bottom_lock": True}], "counter": False, "fx": "dust_gold", "shake": 0},
        {"at": f_l13_b,"bg": "bg_door_pov.png", "blur": True,  "c0": (1.16,-35,  15, 0.4), "c1": (1.28, 30, -20,-0.5), "actors": [jack_actor("fg_jack_finger.png", s0=1.30, s1=1.40, y0=935, y1=905)], "counter": True, "fx": "dust_cold", "shake": 0},

        # WALKOUT & HAGGLE CLIMAX
        {"at": f_l14,  "bg": "bg_shop_wall.png","blur": True,  "c0": (1.08,  0,  30,-0.8), "c1": (1.24,  0, -25, 0.5), "actors": [owner_actor("fg_owner_furious.png", s0=1.30, s1=1.42, y0=945, y1=905, sway=1.3)], "counter": True, "fx": "warm_flash", "shake": 10},
        {"at": f_l15_a,"bg": "bg_door_pov.png", "blur": True,  "c0": (1.10,-35,   5, 0.3), "c1": (1.20, 35, -10,-0.3), "actors": [jack_actor("fg_jack_finger.png", s0=1.26, s1=1.34, y0=945, y1=925)], "counter": True, "fx": "dust", "shake": 0},
        {"at": f_l15_b,"bg": "bg_door_pov.png", "blur": False, "c0": (1.06,-45,  10, 0.0), "c1": (1.18, 40, -15, 0.0), "actors": [jack_actor("fg_jack_backturn.png", s0=1.20, s1=1.28, y0=1020, y1=990, x0=580, x1=480)], "counter": False, "fx": "rain_warm", "shake": 0},
        {"at": f_l16,  "bg": "bg_shop_wall.png","blur": True,  "c0": (1.10, 35,  20, 0.5), "c1": (1.22,-35, -15,-0.5), "actors": [owner_actor("fg_owner_furious.png", s0=1.28, s1=1.38, y0=940, y1=915)], "counter": True, "fx": "dust", "shake": 7},
        {"at": f_l17_a,"bg": "bg_door_pov.png", "blur": False, "c0": (1.14, 30, -10,-0.4), "c1": (1.26,-30, -25, 0.4), "actors": [jack_actor("fg_jack_backturn.png", s0=1.26, s1=1.36, y0=1000, y1=965, x0=500, x1=540)], "counter": False, "fx": "dust_cold", "shake": 0},
        {"at": f_l17_b,"bg": "bg_door_pov.png", "blur": True,  "c0": (1.18,-25,  10, 0.3), "c1": (1.28, 25, -15,-0.3), "actors": [jack_actor("fg_jack_lean.png", s0=1.30, s1=1.40, y0=945, y1=915)], "counter": True, "fx": "dust", "shake": 0},
        {"at": f_l18_a,"bg": "bg_shop_wall.png","blur": True,  "c0": (1.08,  0,  25,-0.5), "c1": (1.22,  0, -15, 0.4), "actors": [{"fg": "fg_owner_point.png", "x0": 540, "y0": 0, "s0": 1.48, "r0": 0.0, "x1": 540, "y1": 0, "s1": 1.54, "r1": 0.0, "spk": "Owner", "sway": 1.0, "bottom_lock": True}], "counter": False, "fx": "dust", "shake": 8},
        {"at": f_l18_b,"bg": "bg_shop_wall.png","blur": True,  "c0": (1.20,-20, -10, 0.4), "c1": (1.34, 25, -30,-0.5), "actors": [{"fg": "fg_owner_point.png", "x0": 540, "y0": 0, "s0": 1.48, "r0": 0.0, "x1": 540, "y1": 0, "s1": 1.58, "r1": 0.0, "spk": "Owner", "sway": 1.3, "bottom_lock": True}], "counter": False, "fx": "threat_end", "shake": 10},

        # DEAL -> LOCKED CASE -> RAIN EXIT
        {"at": f_l19_a,"bg": "bg_door_pov.png", "blur": True,  "c0": (1.10,-25,   5, 0.4), "c1": (1.22, 25, -15,-0.4), "actors": [jack_actor("fg_jack_finger.png", s0=1.28, s1=1.36, y0=945, y1=925)], "counter": True, "fx": "dust", "shake": 0},
        {"at": f_case, "bg": "bg_case_lock.png","blur": False, "c0": (1.06,  0,  25, 0.0), "c1": (1.22,  0, -20, 0.0), "actors": [], "counter": False, "fx": "dust_gold", "shake": 8},
        {"at": f_l20,  "bg": "bg_jack_exit.png","blur": False, "c0": (1.06,  0,  15, 0.0), "c1": (1.24,  0, -25, 0.0), "actors": [], "counter": False, "fx": "rain_warm", "shake": 0},
        {"at": f_end,  "bg": "bg_alley.png",    "blur": False, "c0": (1.24,  0, -35, 0.0), "c1": (1.08,  0,  15, 0.0), "actors": [], "counter": False, "fx": "endcard", "shake": 0},
    ]

    # Cache BGs (full-res + soft DoF copy) & RGBA FGs in RAM
    bgs_sharp, bgs_blur = {}, {}
    for sh in shots:
        k = sh["bg"]
        if k not in bgs_sharp:
            im = cv2.imread(os.path.join(ART_BG, k))
            bgs_sharp[k] = im
            bgs_blur[k] = cv2.GaussianBlur(im, (7, 7), 1.8)

    fgs = {}
    for fn in os.listdir(ART_FG):
        if fn.endswith(".png"):
            fgs[fn] = np.array(Image.open(os.path.join(ART_FG, fn)).convert("RGBA"))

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
        sc = r"C:\Users\reega\.gemini\antigravity\brain\b4bfd0df-8cf6-4657-8680-542df590d418\scratch\v2_preview"
        os.makedirs(sc, exist_ok=True)
        frame_indices = [
            12,              # 0.4s cold hook alley
            f_l1 + 10,       # Pawnbroker 3-plane behind counter
            f_slam + 8,      # Sword slam on foreground cloth
            f_l2_b + 12,     # Pawnbroker squinting holding sword
            f_l4 + 10,       # Pawnbroker shocked Wado Ichimonji!
            f_l5 + 16,       # Kozaburo smith multi-plane
            f_l7 + 26,       # Kuina vs Young Zoro dual-actor clash + 2001 Duels
            f_l11_b + 12,    # Adult Zoro 3-sword crimson storm
            f_l13_a + 20,    # Marine Captain + chest over foggy pier + 90M pill
            f_l18_b + 12,    # Pawnbroker pointing straight at camera + 65M pill
        ]
        pipe = None
    else:
        os.makedirs(os.path.dirname(OUT_MP4), exist_ok=True)
        tmp_vid = os.path.join(ROOT, "out", "_zelva_video.mp4")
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

    for fr in frame_indices:
        s_idx = 0
        for idx, sh in enumerate(shots):
            if fr >= sh["at"]:
                s_idx = idx
            else:
                break
        sh = shots[s_idx]
        s_start = sh["at"]
        s_next = shots[s_idx + 1]["at"] if s_idx + 1 < len(shots) else total_frames
        dur = max(1, s_next - s_start)
        lf = fr - s_start
        u = ease_in_out(lf / dur)

        c0, c1 = sh["c0"], sh["c1"]
        zoom = c0[0] + (c1[0] - c0[0]) * u
        px = c0[1] + (c1[1] - c0[1]) * u
        py = c0[2] + (c1[2] - c0[2]) * u
        rot = c0[3] + (c1[3] - c0[3]) * u

        shake_x, shake_y = 0.0, 0.0
        if sh["shake"] > 0 and lf < sh["shake"]:
            mag = 18.0 * (1.0 - lf / float(sh["shake"]))
            shake_x = math.sin(fr * 2.9) * mag
            shake_y = math.cos(fr * 3.7) * mag
        if sh["fx"] == "threat_end" and 0 <= fr - zoro_end_f < 12:
            mag = 16.0 * (1.0 - (fr - zoro_end_f) / 12.0)
            shake_x += math.sin(fr * 3.1) * mag
            shake_y += math.cos(fr * 4.1) * mag

        # PLANE 0: Background (0.42x parallax + DoF option)
        bg_src = bgs_blur[sh["bg"]] if sh["blur"] else bgs_sharp[sh["bg"]]
        bg_zoom = 1.0 + (zoom - 1.0) * 0.45
        frame = warp_bg(bg_src, bg_zoom, px * 0.42 + shake_x * 0.45, py * 0.42 + shake_y * 0.45, rot * 0.45)
        if sh["fx"] == "crimson":
            # Tint twilight courtyard into ominous deep blood-crimson storm behind Zoro
            b_ch, g_ch, r_ch = cv2.split(frame.astype(np.float32))
            frame = np.clip(cv2.merge([b_ch * 0.30, g_ch * 0.25, r_ch * 1.45 + 32.0]), 0, 255).astype(np.uint8)

        # PLANE 1: Midground Character Actor(s) (1.0x parallax + weight sway + breathing + voice lean)
        cur_spk = frame_speaker[fr] if fr < total_frames else None
        for a_i, act in enumerate(sh["actors"]):
            au = ease_out(lf / dur) if sh["fx"] in ("duel_2001", "sparks") else u
            sc_base = act["s0"] + (act["s1"] - act["s0"]) * au
            arot = act["r0"] + (act["r1"] - act["r0"]) * au

            # Organic weight-shift sway + breathing
            sw = act.get("sway", 1.0)
            breath = 1.0 + 0.012 * math.sin(fr / 16.0 + a_i)
            eff_scale = sc_base * breath
            if act["spk"] and cur_spk == act["spk"]:
                eff_scale += voice_env[fr] * 0.028

            fg_rgba = fgs[act["fg"]]
            cx = act["x0"] + (act["x1"] - act["x0"]) * au - px * 0.85 + shake_x + math.sin(fr / 23.0 + a_i * 1.7) * 9.0 * sw
            if act.get("bottom_lock"):
                cy = H - (fg_rgba.shape[0] * eff_scale * 0.5) + 38.0 + shake_y
            else:
                cy = act["y0"] + (act["y1"] - act["y0"]) * au - py * 0.85 + shake_y + math.sin(fr / 17.0 + a_i * 2.1) * 7.0 * sw
            if act["spk"] and cur_spk == act["spk"]:
                cy -= voice_env[fr] * 10.0
                arot += math.sin(fr / 5.5) * voice_env[fr] * 0.9
            arot += math.sin(fr / 31.0 + a_i) * 1.1 * sw

            composite_rgba(frame, fg_rgba, cx, cy, eff_scale, rot_deg=arot, silhouette=act.get("sil", False))

        # PLANE 2: Full-width Foreground Counter Rail (1.48x parallax!) or Katana Foreground Props
        if sh["counter"]:
            cr = fgs["fg_counter_rail.png"]
            cr_scale = 1.62 + (zoom - 1.0) * 0.35
            c_x = W * 0.5 - px * 1.48 + shake_x * 1.35 + math.sin(fr / 29.0) * 6.0
            # Anchor bottom of counter well below H=1920 so wood extends seamlessly off-screen!
            c_y = H + 70.0 - (cr.shape[0] * cr_scale * 0.5) + shake_y * 1.2
            composite_rgba(frame, cr, c_x, c_y, scale=cr_scale, rot_deg=rot * 0.35)

        if sh["fx"] == "slam_prop":
            drop_t = min(1.0, max(0.0, (lf - 1) / 5.0))
            bounce = math.sin(max(0.0, lf - 6) * 0.8) * 14.0 * math.exp(-max(0.0, lf - 6) * 0.45) if lf >= 6 else 0.0
            sy = -280.0 * (1.0 - ease_out(drop_t)) + 1060.0 + bounce + shake_y * 1.3
            composite_rgba(frame, fgs["fg_sword_sheathed.png"], W * 0.52 - px * 1.4 + shake_x * 1.3, sy, scale=0.88, rot_deg=-12.0 + (1.0 - drop_t) * 6.0)
        elif sh["fx"] == "drawn_prop":
            gleam_u = (lf / max(1.0, dur * 0.75)) * 1.15
            composite_rgba(frame, fgs["fg_sword_drawn.png"], W * 0.50 - px * 1.4, H * 0.48 - py * 1.3, scale=0.98, rot_deg=-3.0, gleam_u=gleam_u)

        # Atmospheric overlays
        fx_mode = sh["fx"]
        if fx_mode in ("rain", "rain_warm", "endcard"):
            add_rain(frame, fr, count=75, alpha=0.40 if fx_mode != "endcard" else 0.24)
        if fx_mode in ("dust", "rain_warm", "dust_gold"):
            add_particles(frame, fr, 26, (150, 215, 255), rise_speed=0.9, alpha=0.52)
        elif fx_mode == "dust_cold":
            add_particles(frame, fr, 22, (255, 225, 165), rise_speed=0.8, alpha=0.45)
        elif fx_mode == "sparks":
            add_particles(frame, fr, 48, (80, 175, 255), rise_speed=3.5, alpha=0.80)
        elif fx_mode == "crimson":
            add_particles(frame, fr, 46, (85, 70, 255), rise_speed=2.7, alpha=0.78)
        elif fx_mode == "duel_2001":
            clash_age = lf - 14
            add_clash_sparks(frame, W // 2, 860, clash_age)

        # Impact flashes
        if fx_mode in ("cold_flash", "warm_flash", "crimson", "threat_end"):
            flash_at = zoro_end_f - s_start if fx_mode == "threat_end" else 0
            fl = lf - flash_at
            if 0 <= fl < 8:
                k = 0.48 * (1.0 - fl / 8.0)
                col = np.array([255, 235, 200] if fx_mode == "cold_flash" else [60, 50, 255] if fx_mode in ("crimson", "threat_end") else [160, 215, 255], dtype=np.float32)
                frame = np.clip(frame.astype(np.float32) * (1.0 - k) + col * k, 0, 255).astype(np.uint8)

        frame = np.clip(frame.astype(np.float32) * vig, 0, 255).astype(np.uint8)
        if fx_mode == "endcard":
            dim = 0.55 * min(1.0, lf / 16.0)
            frame = (frame.astype(np.float32) * (1.0 - dim)).astype(np.uint8)

        pil_img = Image.fromarray(frame[:, :, ::-1])
        draw = ImageDraw.Draw(pil_img, "RGBA")

        if fx_mode == "duel_2001" and fr >= duel_word_f - 4:
            dn = int(1 + 2000 * min(1.0, max(0.0, (fr - duel_word_f) / 28.0)))
            d_txt = f"{dn:,} DUELS"
            db = draw.textbbox((0, 0), d_txt, font=font_title, stroke_width=6)
            draw.text((W // 2 - (db[2] - db[0]) // 2, 320), d_txt, font=font_title, fill=(255, 224, 130, 255), stroke_width=6, stroke_fill=(20, 14, 10, 255))

        # Sleek top-right price ticker
        active_price = None
        for idx_p, phit in enumerate(price_hits):
            if fr >= phit["at"]:
                next_at = price_hits[idx_p + 1]["at"] if idx_p + 1 < len(price_hits) else total_frames
                end_p = min(next_at, phit["at"] + (75 if phit["k"] == "deal" else 62), f_l20 + 6)
                if fr <= end_p:
                    active_price = phit
        if active_price:
            draw_price_pill(pil_img, active_price["who"], active_price["amount"], ep.get("currency", "฿"),
                            fr - active_price["at"], active_price["k"] == "deal", font_price_sm, font_price_big)

        # Ex-15.mp4 yellow captions (no boxes, no speaker pills)
        t_sec = fr / float(FPS)
        if fr < f_end:
            active_cap = None
            for cap in captions:
                if cap["start"] <= t_sec <= cap["end"]:
                    active_cap = cap
            if active_cap:
                draw_ex15_caption(pil_img, active_cap["text"], t_sec - active_cap["start"], font_cap)

        if fx_mode == "endcard":
            op = int(255 * min(1.0, lf / 14.0))
            for txt, y_pos, fnt, col in [
                ("THE ANIME PAWN SHOP", 760, font_title, (245, 214, 140, op)),
                ("EVERY LEGEND HAS A PRICE", 850, font_sub, (246, 195, 61, op)),
                ("WHICH ITEM SHOULD JACK BRING NEXT?", 980, font_sub, (255, 255, 255, op)),
            ]:
                b = draw.textbbox((0, 0), txt, font=fnt, stroke_width=5)
                draw.text((W // 2 - (b[2] - b[0]) // 2, y_pos), txt, font=fnt, fill=col, stroke_width=5, stroke_fill=(10, 10, 14, op))

        out_bgr = np.array(pil_img)[:, :, ::-1]
        if args.preview_frames:
            cv2.imwrite(os.path.join(sc, f"v2_{fr:04d}.png"), out_bgr)
        else:
            pipe.stdin.write(out_bgr.tobytes())

    if args.preview_frames:
        print("Saved v2 preview frames.")
        return

    pipe.stdin.close()
    rc = pipe.wait()
    if rc != 0:
        raise RuntimeError(f"FFmpeg encode failed with exit {rc}")

    # Audio mix: pad voice to full video length so rain, room tone, and final bell carry cleanly to end
    sfx_events = [
        (f_bell,             "sfx/repair-shop/bell.wav", 0.55),
        (f_slam + 1,         "sfx/pawn-25d/sword-slam.wav", 0.85),
        (f_l3_b + 2,         "sfx/pawn-25d/sword-draw.wav", 0.88),
        (f_l4,               "sfx/boom.wav", 0.55),
        (f_l5 + 12,          "sfx/op-pika-pika/sword-clash.wav", 0.55),
        (f_l7 + 14,          "sfx/op-pika-pika/sword-clash.wav", 0.58),
        (f_l11_b,            "sfx/pawn-25d/threat-slash.wav", 0.90),
        (f_l13_a,            "sfx/whoosh.wav", 0.45),
        (f_l14,              "sfx/repair-shop/thump.wav", 0.65),
        (f_l16,              "sfx/repair-shop/thump.wav", 0.60),
        (zoro_end_f,         "sfx/pawn-25d/threat-slash.wav", 0.78),
        (f_case + 2,         "sfx/pawn-25d/cash-register.wav", 0.80),
        (f_case + 12,        "sfx/pawn-25d/case-lock.wav", 0.78),
        (f_case + 20,        "sfx/pawn-25d/stamp.wav", 0.85),
        (f_end - 8,          "sfx/repair-shop/bell.wav", 0.48),
    ]
    for phit in price_hits:
        if phit["k"] != "deal":
            sfx_events.append((phit["at"], "sfx/repair-shop/click.wav", 0.55))

    total_sec = total_frames / float(FPS)
    inputs = [
        "-i", tmp_vid,
        "-i", os.path.join(PUB_EP_DIR, "voice.wav"),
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
         "-map", "0:v", "-map", "[aout]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", OUT_MP4],
        check=True,
    )
    os.remove(tmp_vid)
    print(f"Rendered & mastered {OUT_MP4}")


if __name__ == "__main__":
    main()
