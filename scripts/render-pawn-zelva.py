"""
Fast 2.5D Retro-Cartoon Renderer ("Ex-15.mp4 / ZelvaStudio" style) for Pawn Shop #2: Wado Ichimonji.
- Prepares & cleans all 24 Flow-generated retro-comic shots + chroma-keys isolated sword props
- Composites multi-plane 2.5D camera motion (push-in, whip-pan, Dutch roll, breathing, impact shake)
- Adds living atmosphere (perspective rain, forge embers, golden dust motes, lamp glow, flashes)
- Renders Ex-15.mp4-style yellow stroked bottom captions + compact top-right price ticker
- Mixes voice.wav + room/rain ambience + timed SFX and masters to -14 LUFS -> out/pawn-02-wado-ichimonji-25d.mp4

Usage: python scripts/render-pawn-zelva.py [--preview-frames]
"""
import argparse
import json
import math
import os
import subprocess
import sys
import wave
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FLOW_OUT = r"C:\Users\reega\flow-mcp-out"
ART_OUT = os.path.join(ROOT, "public", "art", "pawn-zelva")
EP_DIR = os.path.join(ROOT, "videos", "pawn-02-wado-ichimonji-25d")
PUB_EP_DIR = os.path.join(ROOT, "public", "videos", "pawn-02-wado-ichimonji-25d")
OUT_MP4 = os.path.join(ROOT, "out", "pawn-02-wado-ichimonji-25d.mp4")

W, H, FPS = 1080, 1920, 30
VOICE_DELAY = 0.4

FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"
FONT_SERIF = r"C:\Windows\Fonts\georgiab.ttf" if os.path.exists(r"C:\Windows\Fonts\georgiab.ttf") else FONT_BOLD


def remove_corner_star(bgr: np.ndarray) -> np.ndarray:
    """Remove the fixed semi-transparent 4-point Gemini/Flow diamond in the bottom-right corner."""
    h, w = bgr.shape[:2]
    # All Flow outputs are 768x1376 with the star centered at (w - 129, h - 131), radius ~29px
    sx = w / 768.0
    sy = h / 1376.0
    cx, cy = w - 129.0 * sx, h - 131.0 * sy
    rx, ry = 30.0 * sx, 30.0 * sy
    y0, y1 = max(0, int(cy - ry - 4)), min(h, int(cy + ry + 5))
    x0, x1 = max(0, int(cx - rx - 4)), min(w, int(cx + rx + 5))
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    dist = (np.abs(xx - cx) / rx) ** 0.70 + (np.abs(yy - cy) / ry) ** 0.70
    roi_mask = ((dist <= 1.0) & (np.abs(xx - cx) <= rx) & (np.abs(yy - cy) <= ry)).astype(np.uint8) * 255
    roi_mask = cv2.dilate(roi_mask, np.ones((3, 3), np.uint8), iterations=1)
    mask = np.zeros((h, w), dtype=np.uint8)
    mask[y0:y1, x0:x1] = roi_mask
    return cv2.inpaint(bgr, mask, 4, cv2.INPAINT_TELEA)


def key_greenscreen(src: str, dst: str):
    bgr = cv2.imread(src)
    if bgr is None:
        return False
    bgr = remove_corner_star(bgr)
    bgr = cv2.copyMakeBorder(bgr, 4, 4, 4, 4, cv2.BORDER_CONSTANT, value=(0, 255, 0))
    h, w = bgr.shape[:2]
    b, g, r = [bgr[:, :, i].astype(np.int16) for i in range(3)]
    green_excess = g - np.maximum(r, b)
    is_green = ((green_excess >= 32) & (g >= 100)).astype(np.uint8)

    num, labels = cv2.connectedComponents(is_green, connectivity=4)
    border = set(labels[0, :].tolist() + labels[h - 1, :].tolist() + labels[:, 0].tolist() + labels[:, w - 1].tolist())
    border.discard(0)
    ext_bg = np.isin(labels, list(border)) | ((green_excess >= 45) & (g >= 135))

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
    mapping = {
        "01_alley.png": ("pawn-02-zelva-batchA", "scene-01.png"),
        "02_door_pov.png": ("pawn-02-zelva-batchA", "scene-02.png"),
        "03_owner_polish.png": ("pawn-02-zelva-batchA", "scene-03.png"),
        "04_counter_bg.png": ("pawn-02-zelva-batchA", "scene-04.png"),
        "06_owner_squint.png": ("pawn-02-zelva-batchA", "scene-06.png"),
        "07_jack_lean.png": ("pawn-02-zelva-batchB", "scene-01.png"),
        "08_hands_draw.png": ("pawn-02-zelva-batchB", "scene-02.png"),
        "10_owner_eye.png": ("pawn-02-zelva-batchB", "scene-04.png"),
        "11_fb_forge.png": ("pawn-02-zelva-batchB", "scene-05.png"),
        "12_fb_duel.png": ("pawn-02-zelva-batchB", "scene-06.png"),
        "13_fb_oath.png": ("pawn-02-zelva-batchC", "scene-01.png"),
        "14_jack_100m.png": ("pawn-02-zelva-batchC", "scene-02.png"),
        "15_owner_insane.png": ("pawn-02-zelva-batchC", "scene-03.png"),
        "16_fb_zoro_hunt.png": ("pawn-02-zelva-batchC", "scene-04.png"),
        "17_jack_smirk.png": ("pawn-02-zelva-batchC", "scene-05.png"),
        "18_fb_marine.png": ("pawn-02-zelva-batchC", "scene-06.png"),
        "19_owner_furious.png": ("pawn-02-zelva-batchD", "scene-01.png"),
        "20_jack_door_turn.png": ("pawn-02-zelva-batchD", "scene-02.png"),
        "21_owner_desperate.png": ("pawn-02-zelva-batchD", "scene-03.png"),
        "22_owner_point.png": ("pawn-02-zelva-batchD", "scene-04.png"),
        "23_case_lock.png": ("pawn-02-zelva-batchD", "scene-05.png"),
        "24_jack_exit.png": ("pawn-02-zelva-batchD", "scene-06.png"),
    }
    missing = []
    for out_name, (batch, sc) in mapping.items():
        src = os.path.join(FLOW_OUT, batch, sc)
        dst = os.path.join(ART_OUT, out_name)
        if not os.path.exists(src):
            missing.append(out_name)
            continue
        bgr = cv2.imread(src)
        bgr = remove_corner_star(bgr)
        # Upscale cleanly to >= 1080x1920 working base so zoom has crisp headroom
        bgr = cv2.resize(bgr, (1242, 2208), interpolation=cv2.INTER_LANCZOS4)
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
    print("Prepared all 24 Zelva-style 2.5D assets in public/art/pawn-zelva/")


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


def warp_camera(img_bgr: np.ndarray, zoom: float, pan_x: float, pan_y: float, rot_deg: float) -> np.ndarray:
    """Sub-pixel affine camera transform from 1242x2208 source to 1080x1920 output."""
    ih, iw = img_bgr.shape[:2]
    # Base scale maps 1242x2208 -> 1080x1920 (0.8696) so zoom=1.08 gives full bleed with headroom
    base = max(W / iw, H / ih) * zoom
    M = cv2.getRotationMatrix2D((iw / 2.0 + pan_x, ih / 2.0 + pan_y), rot_deg, base)
    M[0, 2] += W / 2.0 - (iw / 2.0 + pan_x)
    M[1, 2] += H / 2.0 - (ih / 2.0 + pan_y)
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

    x0 = int(cx - nw / 2.0)
    y0 = int(cy - nh / 2.0)
    sx0, sy0 = max(0, -x0), max(0, -y0)
    dx0, dy0 = max(0, x0), max(0, y0)
    cw = min(nw - sx0, W - dx0)
    ch = min(nh - sy0, H - dy0)
    if cw <= 0 or ch <= 0:
        return

    patch = warped[sy0 : sy0 + ch, sx0 : sx0 + cw]
    a = patch[:, :, 3:4].astype(np.float32) / 255.0
    fg_bgr = patch[:, :, :3][:, :, ::-1].astype(np.float32)

    if 0.0 <= gleam_u <= 1.2:
        yy, xx = np.mgrid[0:ch, 0:cw].astype(np.float32)
        diag = (xx / max(1, cw)) * 0.7 + (yy / max(1, ch)) * 0.3
        band = np.exp(-((diag - gleam_u) / 0.06) ** 2) * 165.0
        fg_bgr = np.clip(fg_bgr + band[:, :, None], 0, 255)

    roi = dst_bgr[dy0 : dy0 + ch, dx0 : dx0 + cw].astype(np.float32)
    dst_bgr[dy0 : dy0 + ch, dx0 : dx0 + cw] = np.clip(fg_bgr * a + roi * (1.0 - a), 0, 255).astype(np.uint8)


def add_rain(frame: np.ndarray, abs_f: int, count: int = 75, alpha: float = 0.42):
    overlay = frame.copy()
    rng = np.random.default_rng(42)
    xs = rng.uniform(-120, W + 120, count)
    ys0 = rng.uniform(0, H, count)
    spds = rng.uniform(34, 58, count)
    lens = rng.uniform(55, 110, count)
    for i in range(count):
        y1 = int((ys0[i] + abs_f * spds[i]) % (H + 200) - 100)
        x1 = int(xs[i] - (y1 * 0.14)) % (W + 120) - 60
        x2 = int(x1 - lens[i] * 0.15)
        y2 = int(y1 + lens[i])
        cv2.line(overlay, (x1, y1), (x2, y2), (255, 225, 190), 2, cv2.LINE_AA)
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
    vig = np.clip(1.0 - np.clip((dist - 0.55) / 0.72, 0.0, 1.0) ** 1.6 * 0.52, 0.42, 1.0)
    return vig[:, :, None].astype(np.float32)


def build_caption_chunks(timing: dict) -> list[dict]:
    """Group words into Ex-15.mp4-style 2-4 word phrases."""
    chunks = []
    words = timing["words"]
    cur = []
    for w in words:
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
            "start": start_t,
            "end": max(start_t + 0.12, end_t),
        })
    return out


def draw_ex15_caption(pil_img: Image.Image, text: str, age_sec: float, font_cap: ImageFont.FreeTypeFont):
    draw = ImageDraw.Draw(pil_img)
    pop = 1.0 + 0.08 * max(0.0, 1.0 - age_sec / 0.1)
    # Measure and center at y = 1450 (lower-third, Ex-15.mp4 position)
    bbox = draw.textbbox((0, 0), text, font=font_cap, stroke_width=8)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    cx, cy = W // 2, 1450
    if pop > 1.005:
        # Render slightly scaled pop onto temp transparent patch
        pad = 24
        tmp = Image.new("RGBA", (tw + pad * 2, th + pad * 2), (0, 0, 0, 0))
        td = ImageDraw.Draw(tmp)
        td.text((pad, pad), text, font=font_cap, fill=(246, 195, 61, 255), stroke_width=8, stroke_fill=(14, 14, 18, 255))
        nw, nh = int(tmp.width * pop), int(tmp.height * pop)
        tmp = tmp.resize((nw, nh), Image.Resampling.BILINEAR)
        pil_img.paste(tmp, (cx - nw // 2, cy - nh // 2), tmp)
    else:
        # Crisp drop shadow + yellow fill with dark ink outline
        draw.text((cx - tw // 2 + 3, cy - th // 2 + 5), text, font=font_cap, fill=(0, 0, 0, 180))
        draw.text((cx - tw // 2, cy - th // 2), text, font=font_cap, fill=(246, 195, 61, 255), stroke_width=8, stroke_fill=(14, 14, 18, 255))


def draw_price_pill(pil_img: Image.Image, who: str, amount: int, currency: str, age_frames: int, sold: bool,
                    font_sm: ImageFont.FreeTypeFont, font_big: ImageFont.FreeTypeFont):
    """Compact sleek top-right appraisal ticker so it NEVER covers faces."""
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
    parser.add_argument("--preview-frames", action="store_true", help="Only render sample frames to scratch for visual check")
    args = parser.parse_args()

    prepare_assets()

    timing = json.load(open(os.path.join(EP_DIR, "timing.json"), encoding="utf-8"))
    ep = json.load(open(os.path.join(EP_DIR, "episode.json"), encoding="utf-8"))

    def line_start_f(idx: int) -> int:
        ws = [w for w in timing["words"] if w["line"] == idx]
        return max(0, round((ws[0]["start"] + VOICE_DELAY) * FPS) - 3)

    def line_end_f(idx: int) -> int:
        ws = [w for w in timing["words"] if w["line"] == idx]
        return round((ws[-1]["end"] + VOICE_DELAY) * FPS)

    def word_f(word_text: str, idx: int, fallback: int) -> int:
        target = word_text.lower().strip(".,!?—")
        for w in timing["words"]:
            if w["line"] == idx and target in w["text"].lower():
                return round((w["start"] + VOICE_DELAY) * FPS)
        return fallback

    total_frames = round((timing["words"][-1]["end"] + VOICE_DELAY + 4.8) * FPS)
    voice_env = load_voice_envelope(os.path.join(PUB_EP_DIR, "voice.wav"), total_frames)

    # 26 tightly-paced, varied-angle shots (every 1.5 - 3.5 s, zero static repeated busts!)
    f_l0_mid = word_f("shop", 0, 68)
    f_door = line_end_f(0) + 6
    f_l1 = line_start_f(1)
    f_slam = line_start_f(2) - 8
    f_l2_squint = line_start_f(2) + 18
    f_l3 = line_start_f(3)
    f_draw = line_end_f(3) + 5
    f_wado_sword = line_start_f(4) - 2
    f_wado_eye = line_start_f(4) + 24
    f_l5 = line_start_f(5)
    f_l6 = line_start_f(6)
    f_l8 = line_start_f(8)
    f_l9 = line_start_f(9)
    f_l10 = line_start_f(10)
    f_l11 = line_start_f(11)
    f_zoro = word_f("Zoro", 11, f_l11 + 26)
    f_l12 = line_start_f(12)
    f_l13 = line_start_f(13)
    f_l14 = line_start_f(14)
    f_l15 = line_start_f(15)
    f_l16 = line_start_f(16)
    f_l17 = line_start_f(17)
    f_l18 = line_start_f(18)
    f_l19 = line_start_f(19)
    f_case = line_end_f(19) + 4
    f_l20 = line_start_f(20)
    f_end = line_end_f(20) + 32

    # (start_frame, image_key, cam_from(zoom,px,py,rot), cam_to(zoom,px,py,rot), fx_mode, shake_frames)
    shots = [
        (0,            "01_alley.png",          (1.06,  0, -140, -1.2), (1.30,  0,  110,  0.4), "rain",       0),
        (f_l0_mid,     "01_alley.png",          (1.22, -40,  70,  0.5), (1.38,  45,  130, -0.4), "rain",       0),
        (f_door,       "02_door_pov.png",       (1.06,  0,   30,  0.0), (1.22,  0,  -25,  0.0), "rain_warm",  0),
        (f_l1,         "03_owner_polish.png",   (1.10, 45,  -15,  0.8), (1.18, -30,   10, -0.3), "dust",       0),
        (f_slam,       "04_counter_bg.png",     (1.06,  0,  -20, -1.0), (1.18,  0,   15,  0.4), "slam_prop", 12),
        (f_l2_squint,  "06_owner_squint.png",   (1.06,-30,   20,  0.4), (1.18,  20,  -15, -0.4), "dust",       0),
        (f_l3,         "07_jack_lean.png",      (1.08, 35,   25, -1.8), (1.22, -25,  -20,  0.6), "dust_cold",  0),
        (f_draw,       "08_hands_draw.png",     (1.06,-40,   40, -1.2), (1.24,  35,  -35,  0.8), "draw_gleam", 6),
        (f_wado_sword, "04_counter_bg.png",     (1.12,  0,   10,  0.0), (1.24,  0,  -20,  0.0), "drawn_prop",10),
        (f_wado_eye,   "10_owner_eye.png",      (1.05,  0,   10,  0.0), (1.26,  0,  -15,  0.0), "cold_flash", 8),
        (f_l5,         "11_fb_forge.png",       (1.08,-35,   30, -0.8), (1.24,  30,  -25,  0.6), "sparks",    10),
        (f_l6,         "12_fb_duel.png",        (1.08, 55,  -20,  1.0), (1.22, -55,   25, -0.8), "duel_2001",  8),
        (f_l8,         "13_fb_oath.png",        (1.06,  0,  -20,  0.0), (1.24,  0,   25,  0.0), "rain",       0),
        (f_l9,         "14_jack_100m.png",      (1.08,-40,   10,  0.4), (1.18,  35,  -10, -0.4), "dust",       0),
        (f_l10,        "15_owner_insane.png",   (1.07,  0,   25, -0.8), (1.24,  0,  -20,  0.6), "warm_flash", 9),
        (f_l11,        "15_owner_insane.png",   (1.18,-25,  -10,  0.6), (1.28,  20,  -25, -0.5), "dust",       0),
        (f_zoro,       "16_fb_zoro_hunt.png",   (1.08,  0,   35,  0.0), (1.26,  0,  -25,  0.0), "crimson",   14),
        (f_l12,        "17_jack_smirk.png",     (1.06, 30,   15, -0.9), (1.20, -25,  -15,  0.6), "dust_cold",  0),
        (f_l13,        "18_fb_marine.png",      (1.08,-45,   35,  0.5), (1.24,  40,  -30, -0.5), "dust_gold",  0),
        (f_l14,        "19_owner_furious.png",  (1.06,  0,   30, -0.8), (1.24,  0,  -25,  0.5), "warm_flash",10),
        (f_l15,        "20_jack_door_turn.png", (1.07,-35,   15,  0.0), (1.18,  30,  -15,  0.0), "rain_warm",  0),
        (f_l16,        "21_owner_desperate.png",(1.07, 25,   15,  0.5), (1.20, -25,  -15, -0.4), "dust",       7),
        (f_l17,        "20_jack_door_turn.png", (1.16, 20,  -15, -0.4), (1.28, -20,  -30,  0.4), "dust_cold",  0),
        (f_l18,        "22_owner_point.png",    (1.06,  0,   20, -0.5), (1.26,  0,  -25,  0.5), "threat_end",10),
        (f_l19,        "17_jack_smirk.png",     (1.08,-20,    0,  0.4), (1.20,  20,  -15, -0.4), "dust",       0),
        (f_case,       "23_case_lock.png",      (1.06,  0,   25,  0.0), (1.22,  0,  -20,  0.0), "dust_gold",  8),
        (f_l20,        "24_jack_exit.png",      (1.08,  0,   15,  0.0), (1.24,  0,  -20,  0.0), "rain_warm",  0),
        (f_end,        "01_alley.png",          (1.24,  0,  -40,  0.0), (1.06,  0,   20,  0.0), "endcard",    0),
    ]

    # Load images into memory (24 small 1242x2208 images fit easily in ~200MB RAM)
    imgs = {}
    for _, key, *_ in shots:
        if key not in imgs:
            imgs[key] = cv2.imread(os.path.join(ART_OUT, key))
    sword_sheathed = np.array(Image.open(os.path.join(ART_OUT, "05_sword_sheathed.png")).convert("RGBA"))
    sword_drawn = np.array(Image.open(os.path.join(ART_OUT, "09_sword_drawn.png")).convert("RGBA"))
    vig = make_vignette()

    captions = build_caption_chunks(timing)

    # Price hits timeline
    price_hits = []
    for k, p in ep["prices"].items():
        line_idx = p.get("line", 0)
        f_at = word_f(p["word"], line_idx, line_start_f(line_idx))
        price_hits.append({"k": k, "who": p["who"], "amount": p["amount"], "at": f_at})
    price_hits.sort(key=lambda x: x["at"])

    font_cap = ImageFont.truetype(FONT_BOLD, 62)
    font_price_sm = ImageFont.truetype(FONT_BOLD, 24)
    font_price_big = ImageFont.truetype(FONT_BOLD, 42)
    font_title = ImageFont.truetype(FONT_SERIF, 58)
    font_sub = ImageFont.truetype(FONT_BOLD, 28)

    if args.preview_frames:
        sc = r"C:\Users\reega\.gemini\antigravity\brain\b4bfd0df-8cf6-4657-8680-542df590d418\scratch\zelva_preview"
        os.makedirs(sc, exist_ok=True)
        test_frames = [35, f_slam + 8, f_l2_squint + 12, f_l3 + 12, f_wado_eye + 10, f_l6 + 20, f_zoro + 10, f_l18 + 20, f_case + 14]
        frame_indices = test_frames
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

    duel_word_f = word_f("two", 7, f_l6 + 32)
    zoro_end_f = word_f("Zoro", 18, f_l18 + 24)

    for fr in frame_indices:
        # Find active shot
        s_idx = 0
        for idx, sh in enumerate(shots):
            if fr >= sh[0]:
                s_idx = idx
            else:
                break
        s_start, img_key, c_from, c_to, fx_mode, shake_len = shots[s_idx]
        s_next = shots[s_idx + 1][0] if s_idx + 1 < len(shots) else total_frames
        dur = max(1, s_next - s_start)
        lf = fr - s_start
        u = ease_in_out(lf / dur)

        # Continuous camera + breathing + voice reactivity
        breath_y = math.sin(fr / 18.0) * 6.0 + voice_env[fr] * 7.0
        breath_x = math.sin(fr / 29.0) * 7.0
        zoom = c_from[0] + (c_to[0] - c_from[0]) * u
        px = c_from[1] + (c_to[1] - c_from[1]) * u + breath_x
        py = c_from[2] + (c_to[2] - c_from[2]) * u + breath_y
        rot = c_from[3] + (c_to[3] - c_from[3]) * u + math.sin(fr / 42.0) * 0.25

        if shake_len > 0 and lf < shake_len:
            mag = 18.0 * (1.0 - lf / float(shake_len))
            px += math.sin(fr * 2.9) * mag
            py += math.cos(fr * 3.7) * mag
        if fx_mode == "threat_end" and 0 <= fr - zoro_end_f < 12:
            mag = 16.0 * (1.0 - (fr - zoro_end_f) / 12.0)
            px += math.sin(fr * 3.1) * mag
            py += math.cos(fr * 4.1) * mag

        frame = warp_camera(imgs[img_key], zoom, px, py, rot)

        # Prop layers (2.5D foreground depth)
        if fx_mode == "slam_prop":
            drop_t = min(1.0, max(0.0, (lf - 2) / 5.0))
            bounce = math.sin(max(0.0, lf - 7) * 0.8) * 14.0 * math.exp(-max(0.0, lf - 7) * 0.45) if lf >= 7 else 0.0
            sy = -280.0 * (1.0 - ease_out(drop_t)) + 1060.0 + bounce
            composite_rgba(frame, sword_sheathed, W * 0.52, sy, scale=0.88, rot_deg=-12.0 + (1.0 - drop_t) * 6.0)
        elif fx_mode == "drawn_prop":
            gleam_u = (lf / max(1.0, dur * 0.75)) * 1.15
            composite_rgba(frame, sword_drawn, W * 0.50, H * 0.48, scale=0.98, rot_deg=-3.0, gleam_u=gleam_u)

        # Living environmental overlays
        if fx_mode in ("rain", "rain_warm", "endcard"):
            add_rain(frame, fr, count=70, alpha=0.38 if fx_mode != "endcard" else 0.24)
        if fx_mode in ("dust", "rain_warm", "dust_gold"):
            add_particles(frame, fr, 26, (150, 215, 255), rise_speed=0.9, alpha=0.52)
        elif fx_mode in ("dust_cold",):
            add_particles(frame, fr, 22, (255, 225, 165), rise_speed=0.8, alpha=0.45)
        elif fx_mode == "sparks":
            add_particles(frame, fr, 46, (80, 175, 255), rise_speed=3.4, alpha=0.78)
        elif fx_mode == "crimson":
            add_particles(frame, fr, 42, (85, 70, 255), rise_speed=2.6, alpha=0.75)

        # Flashes on impact moments
        if fx_mode in ("cold_flash", "warm_flash", "crimson", "threat_end"):
            flash_at = zoro_end_f - s_start if fx_mode == "threat_end" else 0
            fl = lf - flash_at
            if 0 <= fl < 8:
                k = 0.48 * (1.0 - fl / 8.0)
                col = np.array([255, 235, 200] if fx_mode == "cold_flash" else [60, 50, 255] if fx_mode in ("crimson", "threat_end") else [160, 215, 255], dtype=np.float32)
                frame = np.clip(frame.astype(np.float32) * (1.0 - k) + col * k, 0, 255).astype(np.uint8)

        # Vignette
        frame = np.clip(frame.astype(np.float32) * vig, 0, 255).astype(np.uint8)

        # Endcard dim
        if fx_mode == "endcard":
            dim = 0.55 * min(1.0, lf / 18.0)
            frame = (frame.astype(np.float32) * (1.0 - dim)).astype(np.uint8)

        # PIL pass: Ex-15.mp4 yellow captions + sleek top-right price pill + hero banners
        pil_img = Image.fromarray(frame[:, :, ::-1])
        draw = ImageDraw.Draw(pil_img, "RGBA")

        # Intro title during first 2.5 s
        if 8 <= fr <= 75:
            op = int(255 * min(1.0, (fr - 8) / 10.0, (75 - fr) / 10.0))
            t_txt = "THE ANIME PAWN SHOP"
            tb = draw.textbbox((0, 0), t_txt, font=font_title, stroke_width=6)
            draw.text((W // 2 - (tb[2] - tb[0]) // 2, 540), t_txt, font=font_title, fill=(246, 215, 145, op), stroke_width=6, stroke_fill=(12, 10, 14, op))
            s_txt = "EPISODE 02  •  WADO ICHIMONJI"
            sb = draw.textbbox((0, 0), s_txt, font=font_sub, stroke_width=4)
            draw.text((W // 2 - (sb[2] - sb[0]) // 2, 620), s_txt, font=font_sub, fill=(255, 255, 255, op), stroke_width=4, stroke_fill=(12, 10, 14, op))

        # 2001 duel counter during dojo clash
        if fx_mode == "duel_2001" and fr >= duel_word_f - 4:
            dn = int(1 + 2000 * min(1.0, max(0.0, (fr - duel_word_f) / 30.0)))
            d_txt = f"{dn:,} DUELS"
            db = draw.textbbox((0, 0), d_txt, font=font_title, stroke_width=6)
            draw.text((W // 2 - (db[2] - db[0]) // 2, 320), d_txt, font=font_title, fill=(255, 224, 130, 255), stroke_width=6, stroke_fill=(20, 14, 10, 255))

        # Sleek top-right price ticker (active ~2.2s per offer)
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

        # Ex-15.mp4 yellow bottom captions
        t_sec = fr / float(FPS)
        if fr < f_end:
            active_cap = None
            for cap in captions:
                if cap["start"] <= t_sec <= cap["end"]:
                    active_cap = cap
            if active_cap:
                draw_ex15_caption(pil_img, active_cap["text"], t_sec - active_cap["start"], font_cap)

        # Endcard typography
        if fx_mode == "endcard":
            op = int(255 * min(1.0, lf / 16.0))
            for txt, y_pos, fnt, col in [
                ("THE ANIME PAWN SHOP", 760, font_title, (245, 214, 140, op)),
                ("EVERY LEGEND HAS A PRICE", 850, font_sub, (246, 195, 61, op)),
                ("WHICH ITEM SHOULD JACK BRING NEXT?", 980, font_sub, (255, 255, 255, op)),
            ]:
                b = draw.textbbox((0, 0), txt, font=fnt, stroke_width=5)
                draw.text((W // 2 - (b[2] - b[0]) // 2, y_pos), txt, font=fnt, fill=col, stroke_width=5, stroke_fill=(10, 10, 14, op))

        out_bgr = np.array(pil_img)[:, :, ::-1]
        if args.preview_frames:
            cv2.imwrite(os.path.join(sc, f"z_{fr:04d}.png"), out_bgr)
        else:
            pipe.stdin.write(out_bgr.tobytes())

    if args.preview_frames:
        print("Saved preview frames.")
        return

    pipe.stdin.close()
    rc = pipe.wait()
    if rc != 0:
        raise RuntimeError(f"FFmpeg video encode failed with exit {rc}")

    # Mix voice + rain/room ambience + timed SFX and master to -14 LUFS
    sfx_events = [
        (f_door + 2,     "sfx/repair-shop/bell.wav", 0.55),
        (f_slam + 2,     "sfx/pawn-25d/sword-slam.wav", 0.85),
        (f_draw + 2,     "sfx/pawn-25d/sword-draw.wav", 0.88),
        (f_wado_eye,     "sfx/boom.wav", 0.55),
        (f_l5 + 14,      "sfx/op-pika-pika/sword-clash.wav", 0.55),
        (f_l6 + 10,      "sfx/op-pika-pika/sword-clash.wav", 0.52),
        (f_zoro,         "sfx/pawn-25d/threat-slash.wav", 0.90),
        (f_l13,          "sfx/whoosh.wav", 0.45),
        (f_l14,          "sfx/repair-shop/thump.wav", 0.65),
        (f_l16,          "sfx/repair-shop/thump.wav", 0.60),
        (zoro_end_f,     "sfx/pawn-25d/threat-slash.wav", 0.78),
        (f_case + 2,     "sfx/pawn-25d/cash-register.wav", 0.80),
        (f_case + 12,    "sfx/pawn-25d/case-lock.wav", 0.78),
        (f_case + 20,    "sfx/pawn-25d/stamp.wav", 0.85),
        (f_end - 6,      "sfx/repair-shop/bell.wav", 0.45),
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
        f"[1:a]adelay={int(VOICE_DELAY*1000)}|{int(VOICE_DELAY*1000)},volume=1.15[v]",
        f"[2:a]atrim=0:{total_sec:.2f},volume=0.18[rain]",
        f"[3:a]atrim=0:{total_sec:.2f},volume=0.28[room]",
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
    print(f"✔ Rendered & mastered {OUT_MP4}")


if __name__ == "__main__":
    main()
