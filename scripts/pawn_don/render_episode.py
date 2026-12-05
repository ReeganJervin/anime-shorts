"""
Master studio-anime renderer for all Anime Pawn Shop episodes (don-film PyCairo + OpenCV engine).
Supports Episode 1 (Sandai Kitetsu), Episode 2 (Wado Ichimonji), and Episode 3 (Usopp's Kabuto).

Usage:
  python -m scripts.pawn_don.render_episode --slug pawn-02-wado-ichimonji --stills
  python -m scripts.pawn_don.render_episode --slug pawn-02-wado-ichimonji --render
"""
import argparse
import collections
import concurrent.futures
import json
import math
import os
import re
import subprocess
import time

# Prevent multi-worker OpenMP/OpenCV/Numba thread oversubscription on Windows
os.environ.setdefault("OMP_NUM_THREADS", "1")
os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
os.environ.setdefault("MKL_NUM_THREADS", "1")
os.environ.setdefault("NUMBA_NUM_THREADS", "1")

import cv2
import numpy as np

cv2.setNumThreads(1)

from .engine import W, H, FPS, GK, comp, ink, kit, paint
from .backgrounds import get_counter_fg, get_dojo_bg, get_enies_bg, get_loguetown_bg, get_shop_bg, view
from .characters import (
    draw_case_and_berries,
    draw_jack,
    draw_kabuto_prop,
    draw_katana_prop,
    draw_owner,
    draw_usopp_sogeking_flashback,
    draw_zoro_kitetsu_flashback,
    draw_zoro_wado_flashback,
)

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
STILLS_DIR = r"C:\Users\reega\.gemini\antigravity\brain\ecb42ddb-098b-4cd1-80f1-73aa0732de96\scratch\pawn_don_stills"
f32 = paint.f32

_CEL_LRU: "collections.OrderedDict[tuple, tuple]" = collections.OrderedDict()
_CEL_MAX = 40
_CTX_CACHE: dict[str, dict] = {}


def _q_talk(v: float) -> float:
    return 0.0 if v < 0.08 else (0.45 if v < 0.60 else 0.92)


def _cached_cel(key: tuple, build_fn) -> tuple:
    """Bbox-cropped LRU cache returning (y0, y1, x0, x1, crop_f32) for fast compositing."""
    hit = _CEL_LRU.get(key)
    if hit is not None:
        _CEL_LRU.move_to_end(key)
        return hit
    full = build_fn()
    nz = np.where(full[..., 3] > 1e-4)
    if nz[0].size:
        y0, y1 = int(nz[0].min()), int(nz[0].max()) + 1
        x0, x1 = int(nz[1].min()), int(nz[1].max()) + 1
        crop = np.ascontiguousarray(full[y0:y1, x0:x1])
    else:
        y0 = y1 = x0 = x1 = 0
        crop = np.empty((0, 0, 4), np.float32)
    res = (y0, y1, x0, x1, crop)
    _CEL_LRU[key] = res
    if len(_CEL_LRU) > _CEL_MAX:
        _CEL_LRU.popitem(last=False)
    return res


def _over_cel(im: np.ndarray, cel: tuple, op: float = 1.0) -> np.ndarray:
    y0, y1, x0, x1, crop = cel
    if y1 <= y0 or x1 <= x0:
        return im
    a = crop[..., 3:4] * op
    im[y0:y1, x0:x1] = im[y0:y1, x0:x1] * (1.0 - a) + crop[..., :3] * op
    return im


def _cast_cel(im: np.ndarray, cel: tuple, dx: int, dy: int, col: str, op: float, blur: float) -> np.ndarray:
    y0, y1, x0, x1, crop = cel
    if y1 <= y0 or x1 <= x0:
        return im
    pad = int(math.ceil(blur * 2.5))
    sh = np.pad(crop[..., 3], pad, mode="constant")
    if blur > 0.5:
        k = int(blur * 2) * 2 + 1
        sh = cv2.GaussianBlur(sh, (k, k), blur)
    sy0, sx0 = y0 + dy - pad, x0 + dx - pad
    sy1, sx1 = sy0 + sh.shape[0], sx0 + sh.shape[1]
    iy0, iy1 = max(0, sy0), min(H, sy1)
    ix0, ix1 = max(0, sx0), min(W, sx1)
    if iy1 > iy0 and ix1 > ix0:
        a = sh[iy0 - sy0 : iy1 - sy0, ix0 - sx0 : ix1 - sx0][..., None] * op
        im[iy0:iy1, ix0:ix1] = im[iy0:iy1, ix0:ix1] * (1.0 - a) + paint.rgb(col) * a
    return im


def _over_counter(im: np.ndarray, counter_rgba: np.ndarray) -> np.ndarray:
    y0 = 1100
    a = counter_rgba[y0:, :, 3:4]
    im[y0:] = im[y0:] * (1.0 - a) + counter_rgba[y0:, :, :3]
    return im


def _jack(cx, cy, sc, yaw, pitch, expr, li, talk, arm=None):
    qt = _q_talk(talk)
    key = ("jack", round(cx, 1), round(cy, 1), round(sc, 1), round(yaw, 2), round(pitch, 2), expr, arm, qt)
    return _cached_cel(key, lambda: draw_jack(cx, cy, sc, yaw=yaw, pitch=pitch, expr=expr, li=li, f=0, talk=qt, arm=arm))


def _owner(cx, cy, sc, yaw, pitch, expr, li, talk, hand_pose=None):
    qt = _q_talk(talk)
    key = ("owner", round(cx, 1), round(cy, 1), round(sc, 1), round(yaw, 2), round(pitch, 2), expr, hand_pose, qt)
    return _cached_cel(key, lambda: draw_owner(cx, cy, sc, yaw=yaw, pitch=pitch, expr=expr, li=li, f=0, talk=qt, hand_pose=hand_pose))


def _kabuto(li, cx, cy, scale=1.0, angle=-0.18, pull=0.0, aura_glow=0.25, seed=700):
    qa = round(aura_glow, 1)
    qp = round(pull, 2)
    key = ("kb", round(cx, 1), round(cy, 1), round(scale, 2), round(angle, 2), qp, qa, seed)
    return _cached_cel(key, lambda: draw_kabuto_prop(li, cx, cy, scale=scale, angle=angle, pull=qp, aura_glow=qa, seed=seed))


def _katana(li, cx, cy, scale=1.0, angle=-0.06, kind="wado", drawn=0.0, glint=0.4, aura_glow=0.25, seed=710):
    qd = 1.0 if drawn > 0.1 else 0.0
    qg = round(glint, 1) if glint is not None else None
    qa = round(aura_glow, 1)
    key = ("kat", round(cx, 1), round(cy, 1), round(scale, 2), round(angle, 2), kind, qd, qg, qa, seed)
    return _cached_cel(key, lambda: draw_katana_prop(li, cx, cy, scale=scale, angle=angle, kind=kind, drawn=qd, glint=qg, aura_glow=qa, seed=seed))


def _prop(ep: dict, li, cx: float, cy: float, scale: float, angle: float, drawn: float = 0.0, glint: float = 0.4, aura_glow: float = 0.25, seed: int = 700):
    kind = (ep.get("item") or {}).get("kind", "kabuto")
    if kind == "katana":
        blade_kind = "kitetsu" if ep.get("cursed") else "wado"
        return _katana(li, cx, cy, scale=scale, angle=angle, kind=blade_kind, drawn=drawn, glint=glint, aura_glow=aura_glow, seed=seed)
    return _kabuto(li, cx, cy, scale=scale, angle=angle, aura_glow=aura_glow, seed=seed)


def _case(li, locked=0.0, show_coins=0.0, cursed=False, seed=800):
    ql = round(locked, 2)
    qc = round(show_coins, 1)
    key = ("case", ql, qc, bool(cursed), seed)
    return _cached_cel(key, lambda: draw_case_and_berries(li, locked=ql, show_coins=qc, cursed=cursed, seed=seed))


def _parse_anchor(anchor: str, lines: list) -> float:
    m = re.match(r"^([LA])(\d+)([+-][0-9.]+)?$", anchor.strip())
    if not m:
        return 0.0
    kind, idx, off = m.group(1), int(m.group(2)), float(m.group(3) or 0.0)
    idx = max(0, min(len(lines) - 1, idx))
    base = lines[idx][1] if kind == "L" else lines[idx][2]
    return base + off


def load_episode_ctx(slug: str) -> dict:
    if slug in _CTX_CACHE:
        return _CTX_CACHE[slug]
    vdir = os.path.join(ROOT, "videos", slug)
    with open(os.path.join(vdir, "timing.json"), "r", encoding="utf-8") as fp:
        t = json.load(fp)
    with open(os.path.join(vdir, "episode.json"), "r", encoding="utf-8") as fp:
        ep = json.load(fp)
    cfg_path = os.path.join(vdir, "config.json")
    offset = 0.4
    if os.path.exists(cfg_path):
        with open(cfg_path, "r", encoding="utf-8") as fp:
            offset = float(json.load(fp).get("voiceDelay", 0.4))

    lines = []
    for i in range(len(t["lines"])):
        ws = [w for w in t["words"] if w["line"] == i]
        if ws:
            lines.append((t["speakers"][i] if t.get("speakers") else "Narrator", ws[0]["start"] + offset, ws[-1]["end"] + offset))
        else:
            prev_e = lines[-1][2] if lines else offset
            lines.append(("Narrator", prev_e, prev_e + 0.5))
    words = [((t["speakers"][w["line"]] if t.get("speakers") else "Narrator"), w["start"] + offset, w["end"] + offset) for w in t["words"]]

    # Resolve shots cleanly from episode.json or synthesize per-line beats
    shots = []
    if ep.get("shots"):
        for kind, anc in ep["shots"]:
            shots.append((kind, _parse_anchor(anc, lines)))
        shots.sort(key=lambda x: x[1])
    else:
        for i, (sp, ls, _le) in enumerate(lines):
            k = "jackAsk" if sp == "Jack" else ("ownerThink" if sp == "Owner" else "descend")
            shots.append((k, ls))

    # Resolve flashback windows [(start_s, end_s, panel)]
    fb_blocks = []
    for fb in ep.get("flashback", []):
        ls = fb.get("lines", [])
        if ls:
            s_t = lines[max(0, ls[0])][1]
            e_t = lines[min(len(lines) - 1, ls[-1])][2] + 0.35
            fb_blocks.append((s_t, e_t, fb.get("panel", "oath")))

    # Earliest coin/price & lock & leave anchors
    coin_t = lines[min(len(lines) - 1, 2)][1]
    coin_high_t = lines[min(len(lines) - 1, max(3, len(lines) - 4))][1]
    prices = list((ep.get("prices") or {}).values())
    if prices:
        p_lines = [p["line"] for p in prices if "line" in p and 0 <= p["line"] < len(lines)]
        if len(p_lines) >= 2:
            coin_t = lines[sorted(p_lines)[1]][1]
            coin_high_t = lines[sorted(p_lines)[-2]][1]

    draw_t = next((t_ for k, t_ in shots if k == "draw"), lines[min(len(lines) - 1, 3)][1])
    lock_t = next((t_ for k, t_ in shots if k == "caseLock"), lines[-2][2] + 0.15)
    leave_t = next((t_ for k, t_ in shots if k == "jackLeave"), lines[-1][2] + 0.1)
    lights_out_t = next((t_ for k, t_ in shots if k == "lightsOut"), None)
    cover_t = next((t_ + 0.6 for k, t_ in shots if k in ("twoShot", "twoShotJack")), draw_t + 0.8)
    if cover_t == draw_t + 0.8:
        for i, (_, ls, _) in enumerate(lines):
            if i >= 2 and (t["speakers"][i] if t.get("speakers") else "") in ("Jack", "Owner") and ls > (fb_blocks[-1][1] if fb_blocks else 0.0):
                cover_t = ls + 0.5
                break

    total_sec = lines[-1][2] + 5.8
    ctx = dict(
        slug=slug,
        ep=ep,
        lines=lines,
        words=words,
        shots=shots,
        fb_blocks=fb_blocks,
        coin_t=coin_t,
        coin_high_t=coin_high_t,
        draw_t=draw_t,
        lock_t=lock_t,
        leave_t=leave_t,
        lights_out_t=lights_out_t,
        cover_frame=int(round(cover_t * FPS)),
        total_frames=int(round(total_sec * FPS)),
    )
    _CTX_CACHE[slug] = ctx
    return ctx


def speech_amp(ctx: dict, speaker: str, t: float) -> float:
    for sp, s, e in ctx["words"]:
        if sp == speaker and s - 0.02 <= t <= e + 0.02:
            dur = max(0.06, e - s)
            u = (t - s) / dur
            return 0.45 + 0.55 * abs(math.sin(u * math.pi * 2.0))
    return 0.0


def _active_shot(ctx: dict, t: float) -> str:
    cur = "descend"
    for k, at in ctx["shots"]:
        if t >= at - 1e-4:
            cur = k
        else:
            break
    return cur


def render_frame(f: int, slug: str = "pawn-03-usopp-kabuto-don") -> np.ndarray:
    ctx = load_episode_ctx(slug)
    ep = ctx["ep"]
    t = f / float(FPS)
    cursed = bool(ep.get("cursed", False))

    j_talk = speech_amp(ctx, "Jack", t)
    o_talk = speech_amp(ctx, "Owner", t)
    j_blink = 1.0 if (f % 115) in (0, 1, 2) else 0.0
    o_blink = 1.0 if ((f + 45) % 130) in (0, 1, 2) else 0.0

    # --- 1. EPISODE-SPECIFIC FLASHBACK BEATS
    for fb_s, fb_e, panel in ctx["fb_blocks"]:
        if fb_s <= t < fb_e:
            fb_dur = max(1, int((fb_e - fb_s) * FPS))
            f_rel = max(0, min(fb_dur - 1, int((t - fb_s) * FPS)))
            ep_num = int(ep.get("episode", 3))
            z = 1.0 + 0.0020 * f_rel
            dx = 10.0 * math.sin(f_rel * 0.05)
            dy = -5.0 * (f_rel / fb_dur)

            if ep_num == 1:
                li_fb = GK.light("sun")
                im = view(get_loguetown_bg(), dx, dy, z, 0.0006 * f_rel)
                fg = draw_zoro_kitetsu_flashback(li_fb, f_rel, fb_dur)
                im = kit.cast(im, fg, 18, 22, "#240a10", 0.35, 10)
                im = comp.over(im, fg)
                hal = "#ff8594"
            elif ep_num == 2:
                li_fb = GK.light("sun")
                im = view(get_dojo_bg(), dx, dy, z, 0.0006 * f_rel)
                fg = draw_zoro_wado_flashback(li_fb, f_rel, fb_dur, panel=panel)
                im = kit.cast(im, fg, 18, 22, "#321808", 0.32, 10)
                im = comp.over(im, fg)
                hal = "#ffd894"
            else:
                li_fb = GK.light("sun")
                im = view(get_enies_bg(), dx, dy, z, 0.0008 * f_rel)
                fg = draw_usopp_sogeking_flashback(li_fb, f_rel, fb_dur)
                im = kit.cast(im, fg, 20, 26, "#421e0a", 0.35, 12)
                im = comp.over(im, fg)
                hal = "#ffd080"

            tp = f_rel / max(1, fb_dur)
            if abs(tp - 0.68) < 0.025:
                im = kit.impact(im, "bw", 0.24, 0.62, "#190c06", "#ffe9a8")
            return comp.to8(comp.finish(im, f=f, bloom=0.38, bloom_thr=0.72, halation=hal, grain=0.014, vig=0.22), f)

    # --- 2. SHOP SCENES
    shop = get_shop_bg()
    counter = get_counter_fg()
    li_shop = GK.light("back", math.atan2(-450, 120))
    pan_x = math.sin(t * 0.25) * 14.0
    pan_y = math.cos(t * 0.18) * 10.0

    shot = _active_shot(ctx, t)
    show_coins = 0.0 if t < ctx["coin_t"] else (0.4 if t < ctx["coin_high_t"] else 1.0)
    locked = 0.0 if t < ctx["lock_t"] else min(1.0, (t - ctx["lock_t"]) / 0.8)
    drawn = 1.0 if t >= ctx["draw_t"] else 0.0
    glint = ((t * 0.55) % 1.2) - 0.1

    if shot in ("descend", "doorOpen", "slam"):
        im = view(shop, pan_x - 24, pan_y, 1.03)
        j_arm = "slam" if shot == "slam" else ("point" if j_talk > 0.35 else "open")
        j_layer = _jack(440, 820, 195, 0.18, -0.02, "blink" if j_blink else ("talk" if j_talk > 0.1 else "smirk"), li_shop, j_talk, arm=j_arm)
        im = _cast_cel(im, j_layer, 24, 20, "#120c0e", 0.38, 12)
        im = _over_cel(im, j_layer)
        im = _over_counter(im, view(counter, pan_x - 24, pan_y, 1.03))
        drop = min(1.0, max(0.0, (t - 0.5) / 0.7))
        ky = 1140 + (1.0 - (1.0 - drop) ** 3) * 115
        prop = _prop(ep, li_shop, 560, ky, 0.95, -0.06 + (1.0 - drop) * 0.12, drawn=0.0, glint=glint, aura_glow=0.35 if cursed else 0.25, seed=700)
        im = _over_cel(im, prop)
    elif shot == "draw":
        im = view(shop, pan_x, pan_y + 30, 1.08)
        o_layer = _owner(690, 740, 185, -0.26, 0.08, "shock" if cursed else "narrow", li_shop, o_talk, hand_pose="draw")
        im = _over_cel(im, o_layer, 0.92)
        im = _over_counter(im, view(counter, pan_x, pan_y + 30, 1.08))
        im = _over_cel(im, _case(li_shop, locked=0.0, show_coins=show_coins, cursed=cursed))
        glow_pulse = 0.85 + 0.35 * math.sin(t * 4.5)
        prop = _prop(ep, li_shop, 515, 1195, 1.18, -0.10, drawn=1.0, glint=glint, aura_glow=glow_pulse, seed=702)
        im = _over_cel(im, prop)
        im = kit.flare(im, 780, 1145, 240, "#ff4d6a" if cursed else "#8de6ff", amt=0.38)
    elif shot in ("jackCounter", "jackAsk", "jackOts", "jackDoor"):
        im = view(shop, pan_x - 42, pan_y - 20, 1.09)
        ex = "blink" if j_blink else ("loud" if j_talk > 0.45 else ("talk" if j_talk > 0.1 else "smirk"))
        if shot == "jackCounter":
            arm = "point"
        elif shot == "jackAsk":
            arm = "offer"
        elif shot == "jackDoor":
            arm = "wave"
        else:
            arm = "open"
        j_layer = _jack(510, 815, 230, 0.22, -0.03, ex, li_shop, j_talk, arm=arm)
        im = _cast_cel(im, j_layer, 24, 22, "#120c0e", 0.38, 12)
        im = _over_cel(im, j_layer)
        im = comp.screen(im, comp.radial(510, 800, 320, power=2.0)[..., None] * paint.rgb("#35f28e") * 0.16)
        im = _over_counter(im, view(counter, pan_x - 42, pan_y - 20, 1.09))
    elif shot in ("ownerLow", "ownerPolish", "ownerReflect", "ownerWarn", "ownerThink", "ownerOffer", "ownerEye", "ownerWait") or (shot == "ownerLook" and t < ctx["lock_t"]):
        im = view(shop, pan_x + 42, pan_y - 30, 1.10)
        ex = "shock" if shot in ("ownerEye", "ownerWarn") else ("blink" if o_blink else ("talk" if o_talk > 0.1 else ("narrow" if shot in ("ownerLow", "ownerThink") else "calm")))
        if shot in ("ownerLow", "ownerOffer"):
            hp = "offer"
        elif shot == "ownerPolish":
            hp = "polish"
        elif shot == "ownerWarn":
            hp = "point"
        elif shot == "ownerEye":
            hp = "draw" if (ep.get("item") or {}).get("kind") == "katana" else "polish"
        else:
            hp = "rest"
        o_layer = _owner(560, 790, 232, -0.16, -0.02, ex, li_shop, o_talk, hand_pose=hp)
        im = _cast_cel(im, o_layer, 24, 22, "#120c0e", 0.38, 12)
        im = _over_cel(im, o_layer)
        im = _over_counter(im, view(counter, pan_x + 42, pan_y - 30, 1.10))
        im = _over_cel(im, _case(li_shop, locked=0.0, show_coins=show_coins, cursed=cursed))
        im = _over_cel(im, _prop(ep, li_shop, 560, 1260, 0.95, -0.04, drawn=drawn, glint=glint, aura_glow=0.55 if cursed else 0.40, seed=703))
    elif shot in ("caseLock", "lightsOut", "jackLeave", "ownerLook", "final") or t >= ctx["lock_t"]:
        im = view(shop, pan_x, pan_y, 1.02)
        if t < ctx["leave_t"] + 1.2:
            exit_u = min(1.0, max(0.0, (t - ctx["leave_t"]) / 1.2))
            jx = 240 - exit_u * 400
            if jx > -240:
                j_arm = "wave" if t >= ctx["leave_t"] - 0.3 else "rest"
                j_layer = _jack(jx, 865, 162 * (1.0 - exit_u * 0.2), -0.35, 0.0, "smirk", li_shop, j_talk, arm=j_arm)
                im = _over_cel(im, j_layer, 1.0 - exit_u * 0.7)
        o_hp = "lock" if shot in ("caseLock", "lightsOut") or locked < 0.99 else "rest"
        o_layer = _owner(610, 825, 182, 0.14, 0.05, "blink" if o_blink else ("talk" if o_talk > 0.1 else "calm"), li_shop, o_talk, hand_pose=o_hp)
        im = _cast_cel(im, o_layer, 20, 20, "#120c0e", 0.35, 10)
        im = _over_cel(im, o_layer)
        im = _over_counter(im, view(counter, pan_x, pan_y, 1.02))
        im = _over_cel(im, _prop(ep, li_shop, 705, 1225, 0.58, 0.0, drawn=drawn, glint=glint, aura_glow=0.85 if cursed else 0.65, seed=705))
        im = _over_cel(im, _case(li_shop, locked=locked, show_coins=1.0, cursed=cursed))
        im = kit.flare(im, 720, 1200, 240, "#ff4d6a" if cursed else "#ffe4a8", amt=0.45 * locked)
    else:
        # TWO-SHOT BARGAINING CLIMAX (twoShot / twoShotJack)
        im = view(shop, pan_x, pan_y, 1.0)
        j_arm = "point" if (shot == "twoShotJack" or j_talk > 0.35) else ("open" if j_talk > 0.08 else "rest")
        o_hp = "offer" if (show_coins > 0.3 and o_talk > 0.1) else ("point" if o_talk > 0.45 else "rest")
        j_layer = _jack(315, 865, 165, 0.28, -0.01, "blink" if j_blink else ("talk" if j_talk > 0.1 else "smirk"), li_shop, j_talk, arm=j_arm)
        o_layer = _owner(770, 845, 168, -0.28, 0.01, "blink" if o_blink else ("talk" if o_talk > 0.1 else "narrow"), li_shop, o_talk, hand_pose=o_hp)
        im = _cast_cel(im, j_layer, 18, 18, "#120c0e", 0.35, 10)
        im = _cast_cel(im, o_layer, 18, 18, "#120c0e", 0.35, 10)
        im = _over_cel(im, j_layer)
        im = _over_cel(im, o_layer)
        im = _over_counter(im, view(counter, pan_x, pan_y, 1.0))
        im = _over_cel(im, _case(li_shop, locked=0.0, show_coins=show_coins, cursed=cursed))
        im = _over_cel(im, _prop(ep, li_shop, 560, 1255, 0.88, -0.04, drawn=drawn, glint=glint, aura_glow=0.55 if cursed else 0.45, seed=704))

    # Cursed Kitetsu room flicker when lightsOut triggers
    if cursed and ctx["lights_out_t"] is not None and t >= ctx["lights_out_t"]:
        flicker = 0.65 + 0.20 * math.sin(f * 1.1)
        im = np.clip(im * flicker + paint.rgb("#380a16") * 0.08, 0, 1).astype(f32)

    return comp.to8(
        comp.finish(
            im,
            f=f,
            bloom=0.30,
            bloom_thr=0.78,
            halation="#ffb8c8" if cursed else "#ffd9c8",
            grain=0.012,
            vig=0.20,
            grade=("#120c14", (1.02, 0.99, 0.96), "#ffdfba", 0.25),
        ),
        f,
    )


def _worker(args):
    idx, slug = args
    rgb = render_frame(idx, slug)
    return idx, rgb.tobytes()


def run_stills(slug: str):
    ctx = load_episode_ctx(slug)
    out_dir = os.path.join(ROOT, "public", "videos", slug)
    os.makedirs(STILLS_DIR, exist_ok=True)
    os.makedirs(out_dir, exist_ok=True)
    get_shop_bg()
    get_counter_fg()
    if int(ctx["ep"].get("episode", 3)) == 1:
        get_loguetown_bg()
    elif int(ctx["ep"].get("episode", 3)) == 2:
        get_dojo_bg()
    else:
        get_enies_bg()

    fb_mid = int(round((ctx["fb_blocks"][0][0] + ctx["fb_blocks"][0][1]) * 0.5 * FPS)) if ctx["fb_blocks"] else 900
    checks = [
        (65, f"{slug}_01_jack.jpg"),
        (int(round((ctx["draw_t"] + 0.4) * FPS)), f"{slug}_02_draw.jpg"),
        (fb_mid, f"{slug}_03_flashback.jpg"),
        (ctx["cover_frame"], f"{slug}_04_twoshot.jpg"),
        (int(round((ctx["lock_t"] + 0.9) * FPS)), f"{slug}_05_case.jpg"),
    ]
    t0 = time.time()
    for fr, name in checks:
        fr = max(0, min(ctx["total_frames"] - 1, fr))
        img = render_frame(fr, slug)
        comp.save(os.path.join(STILLS_DIR, name), img, q=93)
        if name.endswith("04_twoshot.jpg"):
            comp.save(os.path.join(out_dir, "cover_bg.jpg"), img, q=94)
        print(f"Saved {name} ({time.time() - t0:.1f}s)")


def run_render(slug: str):
    ctx = load_episode_ctx(slug)
    out_dir = os.path.join(ROOT, "public", "videos", slug)
    os.makedirs(out_dir, exist_ok=True)
    get_shop_bg()
    get_counter_fg()
    if int(ctx["ep"].get("episode", 3)) == 1:
        get_loguetown_bg()
    elif int(ctx["ep"].get("episode", 3)) == 2:
        get_dojo_bg()
    else:
        get_enies_bg()

    comp.save(os.path.join(out_dir, "cover_bg.jpg"), render_frame(ctx["cover_frame"], slug), q=94)

    out_mp4 = os.path.join(out_dir, "picture.mp4")
    step = 2
    total_frames = ctx["total_frames"]
    frame_indices = list(range(0, total_frames, step))
    eff_fps = FPS / step
    workers = min(4, max(2, (os.cpu_count() or 4) // 2))
    print(f"[{slug}] Rendering {len(frame_indices)} frames on 2s ({eff_fps:.0f}fps -> {FPS}fps, {workers} workers) -> {out_mp4}", flush=True)
    cmd = [
        "ffmpeg", "-v", "error", "-y",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
        "-r", f"{eff_fps:.4f}", "-i", "-", "-r", str(FPS),
        "-c:v", "libx264", "-preset", "medium", "-crf", "14", "-pix_fmt", "yuv420p", out_mp4,
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    t0 = time.time()
    n_jobs = len(frame_indices)
    with concurrent.futures.ProcessPoolExecutor(max_workers=workers) as ex:
        for done_i, (idx, raw) in enumerate(ex.map(_worker, [(f_i, slug) for f_i in frame_indices], chunksize=24), 1):
            proc.stdin.write(raw)
            if done_i % 100 == 0 or done_i == n_jobs:
                el = time.time() - t0
                rem = (n_jobs - done_i) * (el / done_i)
                print(f"[{slug}] Rendered {done_i}/{n_jobs} (frame {idx}/{total_frames}, {el:.1f}s elapsed, ~{rem:.0f}s left)", flush=True)
    proc.stdin.close()
    ret = proc.wait()
    if ret != 0:
        raise RuntimeError(f"ffmpeg exited with {ret}")
    print(f"✔ [{slug}] Picture rendered -> {out_mp4} in {time.time() - t0:.1f}s")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--slug", default="pawn-03-usopp-kabuto-don")
    ap.add_argument("--stills", action="store_true")
    ap.add_argument("--render", action="store_true")
    args = ap.parse_args()
    if args.stills:
        run_stills(args.slug)
    elif args.render:
        run_render(args.slug)
    else:
        run_stills(args.slug)
