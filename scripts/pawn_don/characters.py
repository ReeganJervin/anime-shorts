"""
Studio-anime characters & props rendered with ChetasLua/don-film's 2x PyCairo ink + 3D Rig projection:
  - Jack (hooded seller: swept silver bangs, glowing emerald eyes, teal scarf, jade brooch, op.hands black glove)
  - Owner (elderly antique master: brass spectacles, silver mustache/beard/topknot, navy kimono + umber haori)
  - Usopp / Sogeking Enies Lobby shot (reusing don-film's chars.usopp + c3 slingshot & fire-bird release)
  - Kabuto hero prop, Berry coin stacks, and velvet glass display case
"""
import math
import numpy as np

from .engine import W, H, DON_USOPP, DON_ZORO, GK, HD, OHead, SW, comp, ink, jaw_cast, kit, paint

f32 = paint.f32
INK = "#17131a"


def _capsule(a, b, ra: float, rb: float, bulge: float = 0.0, n: int = 14):
    a, b = np.asarray(a, float), np.asarray(b, float)
    d = b - a
    L = np.hypot(*d) + 1e-6
    d /= L
    m = np.array([-d[1], d[0]])
    t = np.linspace(0, 1, 18)
    w = ra + (rb - ra) * t + bulge * np.sin(np.pi * np.clip(t * 1.12, 0, 1)) ** 1.5
    an = math.atan2(d[1], d[0])
    e1 = np.linspace(an + math.pi / 2, an + 1.5 * math.pi, n)
    e2 = np.linspace(an - math.pi / 2, an + math.pi / 2, n)
    return np.vstack(
        [
            b + rb * np.c_[np.cos(e2), np.sin(e2)],
            (a + d * L * t[:, None] + m * w[:, None])[::-1],
            a + ra * np.c_[np.cos(e1), np.sin(e1)],
            a + d * L * t[:, None] - m * w[:, None],
        ]
    )


def _hand(p, pose: str, cx: float, cy: float, s: float, R, pal: dict, side: str = "R", w=None, seed: int = 3, arm: float = 0.28, pivot=(0.0, 0.0, 0.0)):
    """Render an anatomical anime hand onto Part p (both flat cel layers and pen ink)."""
    h = HD.Hand(pose, side, R, (0, 0, 0), HD.MALE, pivot=pivot, arm=arm)
    g = HD.render([h], HD.Cam(cx, cy, s, 6.0), (-0.5, 0.75, 0.6), res=380, clip=(p.f.ox, p.f.oy, p.f.ox + p.f.w, p.f.oy + p.f.h))
    pl = dict(HD.PAL["day"], **pal)
    HD.fill_flat(p.f, g, pl)
    HD.fill_shadow(p.f, g, pl)
    HD.fill_overlays(p.f, g, pl, w or p.k)
    c = p.l.ctx
    import cairo  # local operator clear

    c.set_operator(cairo.OPERATOR_DEST_OUT)
    for G in g.groups:
        if G["polys"]:
            p.l._path(G["polys"])
            c.set_source_rgba(0, 0, 0, 1)
            c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
            c.fill()
    c.set_operator(cairo.OPERATOR_OVER)
    HD.ink_lines(p.l, g, pl, w or p.k, seed)
    return g


def _expr_interp(presets: dict, spec):
    if isinstance(spec, str):
        return dict(presets[spec])
    if isinstance(spec, tuple):
        return GK.mixp(_expr_interp(presets, spec[0]), _expr_interp(presets, spec[1]), float(spec[2]))
    d = dict(presets[spec.get("base", "calm")])
    d.update({k: v for k, v in spec.items() if k != "base"})
    return d


# ==============================================================================
# 1. JACK (Hooded mysterious seller)
# ==============================================================================
JACK_C = dict(
    skin="#dfb28a",
    sh="#ab7755",
    dk="#774b37",
    hair="#cfd6e3",
    hair_sh="#8690a8",
    hair_hi="#f4f8ff",
    cloak="#1d223b",
    cloak_sh="#101324",
    cloak_hi="#343c64",
    scarf="#16706a",
    scarf_sh="#0c4340",
    scarf_hi="#319e96",
    jade="#33f28e",
    jade_hi="#c2ffe0",
    gold="#dfc062",
    glove="#1c1e26",
    glove_sh="#0b0c12",
)

JACK_EX = dict(
    calm=GK.E(eo=0.78, et=0.14, bi=-0.06, bo=0.06, pr=0.32, mw=0.22, mu=0.0, md=0.0, ml=0.04),
    smirk=GK.E(eo=0.74, et=0.18, bi=-0.10, bo=0.08, pr=0.33, mw=0.28, mu=0.0, md=0.02, ml=0.12),
    talk=GK.E(eo=0.80, et=0.14, bi=-0.05, bo=0.06, pr=0.32, mw=0.26, mu=0.05, md=0.16, ml=0.04, mt=0.35, tg=0.55),
    loud=GK.E(eo=0.86, et=0.16, bi=-0.10, bo=0.08, pr=0.32, mw=0.33, mu=0.08, md=0.28, ml=0.05, mt=0.3, tg=0.65),
    blink=GK.E(eo=0.0, arc=-0.4, et=0.12, bi=-0.04, bo=0.06, mw=0.22, mu=0.0, md=0.0, ml=0.04),
)


def _sw_eye(p, side: int, up, lo, pupil, iris_col: str, iris_dark: str, iris_hi: str, pr: float = 0.058, white: str = "#f4fbf7", shade: str = "#9fbab0", lw: float = 10.0, lid: float = 0.060, open_: float = 1.0, crease=None, low: float = 2.4, prx: float | None = None):
    """High-detail don-film swkit anime eye with 3-tone glowing iris, pupil & twin catchlights."""
    m = np.array([side, 1.0])
    U = ink.spl(np.array(up, float) * m, n=10)
    L = ink.spl(np.array(lo, float) * m, n=10)
    if open_ < 1.0:
        yl = np.interp(
            np.abs(U[:, 0]),
            np.abs(L[::-1, 0]) if abs(L[-1, 0]) < abs(L[0, 0]) else np.abs(L[:, 0]),
            L[::-1, 1] if abs(L[-1, 0]) < abs(L[0, 0]) else L[:, 1],
        )
        U = U.copy()
        U[:, 1] = yl + (U[:, 1] - yl) * max(open_, 0.0)
    H_, c = p.H, p.c
    poly = H_.P(np.vstack([U, L]))
    if open_ > 0.12:
        c.fill(poly, white)
        c.clip(poly)
        c.fill(H_.P(np.vstack([U, (U - [0, lid])[::-1]])), shade)
        a = np.linspace(0, 2 * math.pi, 32)
        px, py = pupil[0] * side, pupil[1]
        rx = prx or pr
        # Outer limbal iris ring -> mid bright iris -> lower crescent glow -> dark pupil -> twin sparkles
        c.fill(H_.P(np.c_[px + np.cos(a) * rx, py + np.sin(a) * pr]), iris_dark)
        c.fill(H_.P(np.c_[px + np.cos(a) * rx * 0.80, py - pr * 0.05 + np.sin(a) * pr * 0.80]), iris_col)
        c.fill(H_.P(np.c_[px + np.cos(a) * rx * 0.54, py - pr * 0.24 + np.sin(a) * pr * 0.38]), iris_hi, 0.85)
        c.fill(H_.P(np.c_[px + np.cos(a) * rx * 0.36, py + np.sin(a) * pr * 0.36]), "#0d0d14")
        c.fill(H_.P(np.c_[px - 0.38 * rx + np.cos(a) * rx * 0.32, py + 0.34 * pr + np.sin(a) * pr * 0.32]), "#ffffff")
        c.fill(H_.P(np.c_[px + 0.30 * rx + np.cos(a) * rx * 0.16, py - 0.32 * pr + np.sin(a) * pr * 0.16]), "#ffffff", 0.9)
        c.unclip()
    p.line(H_.P(U), lw * (1.0 if open_ > 0.12 else 0.72), raw=True, taper=(0.10, 0.16), press=0.15, wfun=lambda t: 0.62 + 0.55 * np.sin(np.pi * np.clip(t * 0.8 + 0.18, 0, 1)), tmin=0.3)
    if open_ > 0.12:
        p.line(H_.P(L), low, raw=True, taper=(0.25, 0.5), press=0.35)
    if crease is not None and open_ > 0.25:
        p.line(np.array(crease, float) * m, 2.0, taper=(0.3, 0.5))


def _sw_mouth(p, kind: str, pal: dict, k: int, talk: float = 0.0):
    """Expressive Oda / swkit mouth (supports closed calm/smirk/frown & talk jaw drop)."""
    o = max(0.05, 0.18 * min(1.0, talk))
    if kind == "smirk":
        p.poly([(-0.14, -0.66), (0.0, -0.675), (0.14, -0.65), (0.06, -0.715), (-0.06, -0.722)], pal["shade"])
        p.line([(-0.18, -0.662), (-0.02, -0.650), (0.14, -0.622), (0.25, -0.575), (0.28, -0.548)], 4.0, taper=(0.2, 0.25))
        p.line([(0.27, -0.525), (0.295, -0.565)], 2.2)
        p.line([(-0.06, -0.732), (0.08, -0.726)], 2.1, taper=(0.4, 0.4))
    elif kind == "frown" or kind == "narrow":
        p.poly([(-0.15, -0.675), (0.0, -0.690), (0.15, -0.670), (0.09, -0.725), (-0.07, -0.732)], pal["shade"])
        p.line([(-0.26, -0.685), (-0.12, -0.648), (0.04, -0.642), (0.18, -0.665), (0.27, -0.700)], 4.2, taper=(0.18, 0.22), press=0.25)
        p.line([(-0.08, -0.738), (0.08, -0.738)], 2.1, taper=(0.4, 0.4))
    elif kind == "calm":
        p.poly([(-0.12, -0.67), (0.10, -0.668), (0.06, -0.722), (-0.06, -0.722)], pal["shade"])
        p.line([(-0.21, -0.652), (-0.05, -0.640), (0.10, -0.642), (0.22, -0.658)], 3.8, taper=(0.2, 0.25))
        p.line([(-0.06, -0.732), (0.08, -0.730)], 2.0, taper=(0.4, 0.4))
    elif kind == "shock" or kind == "loud":
        oh = max(0.18, o * 1.12)
        SW.mouth_open(
            p,
            [(-0.28, -0.535), (-0.14, -0.570), (0.0, -0.580), (0.14, -0.570), (0.29, -0.535)],
            [(0.29, -0.535), (0.23, -0.64 - oh * 0.55), (0.0, -0.67 - oh), (-0.23, -0.64 - oh * 0.55), (-0.28, -0.535)],
            tu=0.070,
            tl=0.040,
            tongue=[(-0.14, -0.68 - oh), (-0.11, -0.61 - oh * 0.55), (0.0, -0.595 - oh * 0.5), (0.11, -0.61 - oh * 0.55), (0.14, -0.68 - oh)],
            lw=4.2,
            tm=0.82,
        )
    else:  # talk
        SW.mouth_open(
            p,
            [(-0.24, -0.555), (-0.12, -0.585), (0.0, -0.594), (0.12, -0.585), (0.25, -0.555)],
            [(0.25, -0.555), (0.19, -0.635 - o * 0.48), (0.0, -0.66 - o), (-0.19, -0.635 - o * 0.48), (-0.24, -0.555)],
            tu=0.060,
            tl=0.028,
            tongue=[(-0.11, -0.66 - o), (-0.09, -0.615 - o * 0.52), (0.0, -0.605 - o * 0.48), (0.09, -0.615 - o * 0.52), (0.11, -0.66 - o)],
            lw=3.8,
            tm=0.80,
        )


# ==============================================================================
# Shared 2-Bone IK Arm + Clean Sleeve + Hand Compositor
# ==============================================================================
def _smooth(a: float, b: float, x):
    u = np.clip((x - a) / (b - a), 0.0, 1.0)
    return u * u * (3.0 - 2.0 * u)


def _solve_ik(sh, wr, up: float = 1.05, fo: float = 0.98, bend: int = 1):
    """Exact 2-bone IK from shoulder sh to wrist wr in body units (+y down); elbow ALWAYS drops downward."""
    sh = np.asarray(sh, float)
    wr = np.asarray(wr, float)
    d = wr - sh
    L = float(np.hypot(*d)) + 1e-6
    Lc = min(L, (up + fo) * 0.985)
    wr_c = sh + d * (Lc / L)
    a0 = math.atan2(d[1], d[0])
    ca = float(np.clip((up * up + Lc * Lc - fo * fo) / (2.0 * up * Lc), -1.0, 1.0))
    da = math.acos(ca)
    a_p, a_m = a0 + da, a0 - da
    ang = a_p if math.sin(a_p) >= math.sin(a_m) else a_m
    el = sh + up * np.array([math.cos(ang), math.sin(ang)])
    return sh, el, wr_c


def _draw_ik_arm(c, B, sh, wr, bend: int, w_sh: float, w_wr: float, s: float, pal: dict, line_col: str, lw, seed: int, side_sh: bool = True, cuff_col: str | None = None, up: float = 1.05, fo: float = 0.98):
    """Draw a clean Zoro-style cel-shaded sleeve along a 2-bone IK chain; returns pixel wrist position."""
    sh_b, el_b, wr_b = _solve_ik(sh, wr, up=up, fo=fo, bend=bend)
    mid = sh_b * 0.5 + el_b * 0.5
    P_px = ink.spl(B([sh_b, mid, el_b, wr_b]), n=12)
    poly, a, b, C_sp = SW.limb(P_px, [w_sh * s, w_wr * s], [w_sh * s, w_wr * s], n=12)
    c.fill(poly, pal["base"])
    c.clip(poly)
    sh_half = np.vstack([C_sp, b[::-1]]) if side_sh else np.vstack([a, C_sp[::-1]])
    c.fill(sh_half, pal["shade"])
    if "light" in pal:
        lt_half = np.vstack([a[: len(a) // 2], C_sp[: len(C_sp) // 2][::-1]]) if side_sh else np.vstack([C_sp[: len(C_sp) // 2], b[: len(b) // 2][::-1]])
        c.fill(lt_half, pal["light"], 0.45)
    c.unclip()
    # Simple anime elbow fold & wrist cuff trim
    ec = len(C_sp) // 2
    if 2 < ec < len(C_sp) - 2:
        p_el = C_sp[ec]
        n_el = (a[ec] - b[ec]) * 0.28
        c.line(np.array([p_el - n_el * 0.4, p_el + n_el]), lw(2.2), line_col, taper=(0.2, 0.4), seed=seed + 3)
    if cuff_col is not None:
        cuff = np.array([a[-1], b[-1], b[-2], a[-2]])
        c.fill(cuff, cuff_col)
        SW.outline(c, cuff, lw(2.4), line_col, seed + 5)
    SW.outline(c, poly, lw(4.0), line_col, seed, press=0.32)
    return P_px[-1]


def _composite_hands(patch: np.ndarray, hands_q: list, cx: float, cy: float, s: float, x0: int, y0: int, x1: int, y1: int, li, seed: int) -> np.ndarray:
    """Render queued HD.Hand wrists onto ONE GK.Stack and alpha-over onto local cel patch."""
    if not hands_q:
        return patch
    st_h = GK.Stack()
    p_h = GK.Part(GK.Rig(cx, cy, s), (x0, y0, x1, y1), seed + 88, k=4.0)
    for idx, (hname, rot_m, wr_px, side, hsc, hand_pal) in enumerate(hands_q):
        _hand(p_h, hname, float(wr_px[0]), float(wr_px[1]), s * hsc, rot_m, hand_pal, side, w=s * 0.015, seed=seed + 90 + idx)
    st_h.add(p_h, li or GK.light("day"))
    h_layer = st_h.a[y0:y1, x0:x1]
    return patch * (1.0 - h_layer[:, :, 3:4]) + h_layer


# ==============================================================================
# 1. JACK — Clean Shonen Pawn Broker (Zoro-tier OHead + crop_set + 2-Bone IK)
# ==============================================================================
JACK_PAL = dict(base="#eab78e", shade="#b87856", deep="#6e3a2d", light="#ffe4c4", line=INK, term="#dc8454", bounce="#d29c7f")
JACK_HAIR = dict(deep="#36425e", shade="#6b7da3", base="#c3d2ed", light="#ebf2ff", hot="#ffffff", line="#1e2538")
JACK_COAT = dict(base="#1e253e", shade="#101425", deep="#080a14", light="#39456e")
JACK_SHIRT = dict(base="#156b65", shade="#0b403c", light="#2ba198")
JACK_GLOVE = dict(skin="#1e212c", shade="#0d0f16", nail="#2e3342", nail_shade="#141720", cuff="#252c40", cuff_shade="#101420", light="#4d556b")

JACK_A = [(-1.0, 0.11), (-0.965, 0.21), (-0.88, 0.36), (-0.73, 0.49), (-0.56, 0.59), (-0.36, 0.645), (-0.12, 0.675), (0.12, 0.695), (0.35, 0.705), (0.60, 0.68), (0.80, 0.55), (0.93, 0.34), (1.0, 0.05)]
_JACK_HTAB = {}


def _jack_hl(th):
    a = np.abs(th)
    return np.interp(a, [0, 0.25, 0.50, 0.78, 1.02, 1.18, 1.32, 1.50, 1.75, 2.2, 3.15], [0.54, 0.56, 0.60, 0.62, 0.50, 0.22, -0.10, 0.10, -0.04, -0.32, -0.54])


def _jack_flow(th, y, n, edge, r):
    m = len(th)
    a = np.abs(th)
    s = np.sign(th)
    d = np.zeros((m, 3))
    lk = np.ones(m)
    top = _smooth(0.66, 0.90, y)
    front = 1.0 - _smooth(0.75, 1.20, a)
    back = _smooth(1.85, 2.55, a)
    side = np.clip(1.0 - front - back, 0.0, 1.0)
    # Sleek longer shonen locks sweeping smoothly downward across forehead & temples
    d += front[:, None] * (n * 0.42 + np.c_[s * 0.14 + 0.22 + r.normal(0, 0.10, m), -0.82 + r.normal(0, 0.10, m), 0.34 + r.normal(0, 0.08, m)])
    d += side[:, None] * (n * 0.55 + np.c_[s * 0.08, -0.35 + r.normal(0, 0.10, m), -0.32 + r.normal(0, 0.10, m)])
    d += back[:, None] * (n * 0.70 + np.c_[r.normal(0, 0.08, m), -0.35 + r.normal(0, 0.10, m), -0.22 + 0 * a])
    d = d * (1.0 - top[:, None] * 0.55) + top[:, None] * 0.55 * (n * 0.65 + np.c_[0.18 + r.normal(0, 0.10, m), -0.45 + 0 * a, 0.22 + r.normal(0, 0.10, m)])
    sb = (a > 1.04) & (a < 1.48) & (y < 0.30)
    d[sb] = n[sb] * 0.20 + np.c_[s[sb] * 0.04, np.full(sb.sum(), -0.96), np.full(sb.sum(), -0.06)]
    lk[sb] = 0.50
    fr = edge & (a < 1.05)
    dr = fr & (r.uniform(0, 1, m) < 0.72)
    d[dr] = n[dr] * 0.55 + np.c_[s[dr] * 0.10 + 0.18 + r.normal(0, 0.12, dr.sum()), -0.85 + r.normal(0, 0.10, dr.sum()), np.full(dr.sum(), 0.32)]
    lk[dr] = 0.88
    lk[(a > 1.0) & ~sb] *= 0.86
    return d, lk


def _jack_hair_table(H_):
    if "T" not in _JACK_HTAB:
        _JACK_HTAB["T"] = SW.crop_set(H_, _jack_hl, _jack_flow, seed=13, dmin=0.068, cand=6800, L=(0.30, 0.54), WD=(0.11, 0.19))
    return _JACK_HTAB["T"]


# Elbows always drop naturally downward via _solve_ik; shoulders tuck smoothly at (+-1.08, 1.54).
_JACK_ARMS = {
    None: (
        dict(sh=(-1.08, 1.54), wr=(-1.42, 3.45), bend=+1, front=False, hand=None),
        dict(sh=(+1.06, 1.54), wr=(+1.40, 3.40), bend=-1, front=False, hand=None),
    ),
    "rest": (
        dict(sh=(-1.08, 1.54), wr=(-1.42, 3.45), bend=+1, front=False, hand=None),
        dict(sh=(+1.06, 1.54), wr=(+1.40, 3.40), bend=-1, front=False, hand=None),
    ),
    "slam": (
        dict(sh=(-1.08, 1.54), wr=(-1.38, 3.30), bend=+1, front=False, hand=None),
        dict(sh=(+1.06, 1.54), wr=(+0.84, 2.02), bend=-1, front=True, hand=("open", HD.euler(28, 32, -112), "R", 0.54)),
    ),
    "point": (
        dict(sh=(-1.08, 1.54), wr=(-1.35, 3.35), bend=+1, front=False, hand=None),
        dict(sh=(+1.06, 1.54), wr=(+1.42, 1.66), bend=-1, front=True, hand=("point", HD.euler(22, -40, -72), "R", 0.56)),
    ),
    "open": (
        dict(sh=(-1.08, 1.54), wr=(-1.38, 3.35), bend=+1, front=False, hand=None),
        dict(sh=(+1.06, 1.54), wr=(+1.36, 1.90), bend=-1, front=True, hand=("open", HD.euler(30, -28, -22), "R", 0.56)),
    ),
    "offer": (
        dict(sh=(-1.08, 1.54), wr=(-1.12, 2.02), bend=+1, front=True, hand=("open", HD.euler(-40, 22, 62), "L", 0.54)),
        dict(sh=(+1.06, 1.54), wr=(+1.18, 1.92), bend=-1, front=True, hand=("open", HD.euler(-40, -22, -62), "R", 0.56)),
    ),
    "wave": (
        dict(sh=(-1.08, 1.54), wr=(-1.40, 3.40), bend=+1, front=False, hand=None),
        dict(sh=(+1.06, 1.54), wr=(+1.66, 1.18), bend=-1, front=True, hand=("open", HD.euler(16, -20, -18), "R", 0.56)),
    ),
    "aim": (
        dict(sh=(-1.08, 1.54), wr=(-0.78, 1.78), bend=+1, front=True, hand=("fist", HD.euler(45, 25, 35), "L", 0.56)),
        dict(sh=(+1.06, 1.54), wr=(+0.78, 1.68), bend=-1, front=True, hand=("fist", HD.euler(45, -25, -35), "R", 0.56)),
    ),
}


def draw_jack(
    cx: float,
    cy: float,
    s: float,
    yaw: float = 0.24,
    pitch: float = -0.02,
    roll: float = 0.0,
    expr="smirk",
    li=None,
    f: int = 0,
    talk: float = 0.0,
    arm: str | None = None,
    seed: int = 300,
):
    x0, y0 = int(max(0, cx - 3.6 * s)), int(max(0, cy - 2.3 * s))
    x1, y1 = int(min(W, cx + 3.6 * s)), int(min(H, cy + 4.3 * s))
    if x1 - x0 < 8 or y1 - y0 < 8:
        return np.zeros((H, W, 4), f32)

    pal = JACK_PAL
    hp = JACK_HAIR
    c = SW.Cel(x1 - x0, y1 - y0, x0, y0)
    ex_name = expr if isinstance(expr, str) else "smirk"
    blink = ex_name == "blink"
    jaw_drop = max(0.0, 0.14 * min(1.0, talk)) if not blink and talk > 0.08 else 0.0

    H_ = OHead(a=JACK_A, nose=(0.10, -0.06, -0.40, -0.47, 0.18), cheek=0.055, socket=0.085)
    H_.drop = jaw_drop
    H_.pose(cx, cy, s, yaw, pitch, roll, persp=0.11)
    T = _jack_hair_table(H_)
    p = SW.Pen(c, H_, s, pal["line"], seed)
    lw = p.w
    k = 1 if yaw >= -0.05 else -1
    near = 1 if yaw < -0.02 else (-1 if yaw > 0.02 else 0)
    L = (-0.52, 0.58, 0.58)
    fac = (T["n"] @ H_.R.T)[:, 2]
    B = lambda P: ink.xf(np.asarray(P, float) + [-yaw * 0.24, -0.18], s, s, roll, cx, cy)
    sw = math.sin((f // 2) * 0.42) * 0.025

    pose_pair = _JACK_ARMS.get(arm, _JACK_ARMS["rest"])
    if yaw < -0.05:
        pose_pair = tuple(
            dict(
                cfg,
                sh=(-cfg["sh"][0], cfg["sh"][1]),
                wr=(-cfg["wr"][0], cfg["wr"][1]),
                bend=-cfg["bend"],
                hand=(cfg["hand"][0], cfg["hand"][1], "L" if cfg["hand"][2] == "R" else "R", cfg["hand"][3]) if cfg["hand"] else None,
            )
            for cfg in pose_pair[::-1]
        )

    hands_q = []

    def _emit_arm(cfg, idx):
        wr_px = _draw_ik_arm(
            c, B, cfg["sh"], cfg["wr"], cfg["bend"],
            w_sh=0.29, w_wr=0.20, s=s, pal=JACK_COAT, line_col=pal["line"], lw=lw,
            seed=seed + 110 + idx * 17, side_sh=(cfg["sh"][0] * k > 0), cuff_col=JACK_SHIRT["light"],
        )
        if cfg["hand"]:
            hname, rot_m, side, hsc = cfg["hand"]
            hands_q.append((hname, rot_m, wr_px, side, hsc, JACK_GLOVE))

    # Back arms tuck cleanly behind the open coat silhouette
    for idx, cfg in enumerate(pose_pair):
        if not cfg["front"]:
            _emit_arm(cfg, idx)

    # --- 1. Sleek Zoro-Proportion Neck, Teal Shirt & Open Dark Navy Jacket ---
    neck = ink.spl(B([(-0.42, 0.56), (-0.45, 1.00), (-0.64, 1.24), (-1.18, 1.46), (-1.18, 3.0), (1.18, 3.0), (1.18, 1.46), (0.64, 1.24), (0.45, 1.00), (0.42, 0.56)]), True, (3, 4, 5, 6), n=6)
    c.fill(neck, pal["base"])
    c.clip(neck)
    jaw_cast(c, H_, s, roll, k, pal, d=0.34)
    c.fill(ink.spl(B([(k * 0.08, 0.70), (k * 0.24, 1.15), (k * 0.06, 1.48), (k * 1.3, 1.65), (k * 1.3, 0.6)]), True, n=5), pal["shade"])
    c.unclip()
    for q in ([(-0.34, 0.80), (-0.18, 1.18)], [(0.34, 0.76), (0.20, 1.16)]):
        c.line(ink.spl(B(q), n=6), lw(2.6), pal["line"], taper=(0.12, 0.4), press=0.32, seed=seed + 8)
    SW.outline(c, neck, lw(3.6), pal["line"], seed + 9)

    shirt = ink.spl(B([(-0.50, 1.10), (-0.72, 1.26), (-1.20, 1.46), (-1.24, 4.3), (1.24, 4.3), (1.20, 1.46), (0.72, 1.26), (0.50, 1.10), (0.0, 1.24)]), True, (3, 4), n=6)
    SW.cloth(c, shirt, JACK_SHIRT["base"], JACK_SHIRT["shade"], [ink.spl(B([(k * 0.08, 1.18), (k * 0.24, 4.3), (k * 1.35, 4.3), (k * 1.35, 1.45)]), True, n=5)], JACK_SHIRT["light"], [], w=lw(3.8), folds=[B([(-0.22, 1.55), (-0.12, 2.20)]), B([(0.22, 1.55), (0.12, 2.20)])], fw=lw(1.6), seed=seed + 14)

    # Small clean signature jade gem pin on upper chest
    bp = B([(0.0, 1.62)])[0]
    a_ = np.linspace(0, 2 * math.pi, 20)
    ring = np.c_[bp[0] + np.cos(a_) * s * 0.145, bp[1] + np.sin(a_) * s * 0.145]
    gem = np.c_[bp[0] + np.cos(a_) * s * 0.095, bp[1] + np.sin(a_) * s * 0.095]
    c.fill(ring, JACK_C["gold"])
    SW.outline(c, ring, lw(2.6), pal["line"], seed + 16)
    c.fill(gem, "#2cf28c")
    c.fill(np.c_[bp[0] - s * 0.025 + np.cos(a_) * s * 0.036, bp[1] - s * 0.025 + np.sin(a_) * s * 0.030], "#dcfff0")
    SW.outline(c, gem, lw(1.8), pal["line"], seed + 17)

    # Slim open dark-navy jacket panels matching sleeve shoulders seamlessly
    for sg in (-1, 1):
        panel = ink.spl(B([
            (sg * 0.46, 1.06), (sg * 0.68, 1.08), (sg * 1.22, 1.40), (sg * 1.38, 2.25),
            (sg * 1.45, 4.3), (sg * (0.36 + sw * sg), 4.3), (sg * (0.34 + sw * sg), 2.55), (sg * 0.50, 1.60),
        ]), True, (3, 4, 5), n=6)
        SW.cloth(
            c, panel,
            JACK_COAT["base"] if sg != k else JACK_COAT["shade"],
            JACK_COAT["shade"] if sg != k else JACK_COAT["deep"],
            [ink.spl(B([(sg * 0.85, 1.45), (sg * 1.05, 2.45), (sg * 0.98, 4.3), (sg * 1.55, 4.3), (sg * 1.55, 1.50)]), True, n=5)],
            JACK_COAT["light"] if sg != k else JACK_COAT["base"],
            [ink.spl(B([(sg * 0.65, 1.16), (sg * 0.98, 1.40), (sg * 0.86, 1.75), (sg * 0.58, 1.52)]), True, n=4)],
            w=lw(4.4),
            folds=[B([(sg * 0.72, 1.45), (sg * 0.86, 2.15)]), B([(sg * 1.12, 1.70), (sg * 1.24, 2.55)])],
            fw=lw(2.0), seed=seed + 22 + sg,
        )
        lapel = ink.spl(B([(sg * 0.46, 1.06), (sg * 0.68, 1.08), (sg * 0.90, 1.46), (sg * 0.56, 2.25), (sg * 0.42, 1.62)]), True, (0, 1, 2, 3), n=5)
        SW.cloth(c, lapel, JACK_COAT["light"] if sg != k else JACK_COAT["base"], JACK_COAT["base"] if sg != k else JACK_COAT["shade"], [], w=lw(3.6), seed=seed + 28 + sg)

    # --- 2. Back Hair + Skull + Clean Face (Zero Hatching) ---
    back = SW.crop_draw(c, H_, T, (fac < 0.02) & (fac > -0.75), hp, L, lw=1.6, seed=seed)
    for q in SW.union(back, 1.0, sig=0.7, min_len=28):
        SW.outline(c, q, lw(3.4), pal["line"], seed + 30, press=0.38)
    c.fill(H_.skull(), hp["deep"])

    F = H_.face()
    c.fill(F, pal["base"])
    c.clip(F)
    side = [
        (0.30, 0.84), (0.34, 0.62), (0.41, 0.42), (0.51, 0.28), (0.46, 0.15), (0.59, 0.06),
        (0.55, -0.06), (0.43, -0.13), (0.49, -0.23), (0.45, -0.36), (0.35, -0.47),
        (0.32, -0.58), (0.35, -0.68), (0.28, -0.82), (0.16, -0.92), (0.09, -1.03),
        (0.60, -1.10), (1.0, -0.80), (1.0, 0.85),
    ]
    p.poly([((x - 0.020) * k, y - 0.004) for x, y in side], pal["term"])
    p.poly([(x * k, y) for x, y in side], pal["shade"])
    for sg in (1, -1):
        q = [(0.045, 0.075), (0.13, 0.095), (0.24, 0.145), (0.41, 0.20), (0.59, 0.18), (0.58, 0.08), (0.40, 0.075), (0.26, 0.035), (0.145, -0.035), (0.07, -0.02)]
        p.poly([(x * sg, y) for x, y in q], pal["shade"])
    p.poly([(-k * x, y) for x, y in [(0.58, -0.17), (0.49, -0.28), (0.42, -0.43), (0.41, -0.56), (0.48, -0.50), (0.58, -0.35)]], pal["shade"])
    p.poly([(-k * x, y) for x, y in [(0.28, -0.145), (0.46, -0.135), (0.49, -0.20), (0.38, -0.26), (0.27, -0.21)]], pal["light"], 0.80)
    c.fill([F, F + np.array([k * 0.028, 0.008]) * s], "#fff4dc", 0.88, evenodd=True)
    c.unclip()
    SW.outline(c, F, lw(5.0), pal["line"], seed + 34, press=0.40, breaks=2)

    sc_q = [(-0.46, -0.28), (-0.38, -0.39)]
    c.line(H_.P(np.array(sc_q)), lw(2.4), "#913f30", taper=(0.35, 0.35), press=0.2, seed=seed + 35)

    SW.nose(p, pal, k, near or k, tip=0.185, w=0.112)
    j_eye = (
        [(0.155, -0.024), (0.255, 0.048), (0.395, 0.072), (0.565, 0.045)],
        [(0.550, -0.004), (0.425, -0.072), (0.285, -0.076), (0.165, -0.046)],
        (0.345, -0.005),
    )
    open_v = 0.0 if blink else (0.86 if expr == "loud" else 0.96)
    look_x = 0.03 * (-1 if yaw < -0.05 else 1)
    for sd in (-1, 1):
        _sw_eye(
            p, sd, j_eye[0], j_eye[1], (j_eye[2][0] + look_x * sd, j_eye[2][1]),
            iris_col="#23e87f", iris_dark="#0b542f", iris_hi="#baffda",
            pr=0.056, open_=open_v,
            crease=[(0.185, 0.052), (0.34, 0.112), (0.54, 0.105)],
        )
        br_pts = [(sd * 0.11, 0.125), (sd * 0.25, 0.185), (sd * 0.43, 0.215), (sd * 0.60, 0.165)]
        SW.ribbon_fill(p, br_pts, lambda t: 0.005 + 0.026 * math.sin(math.pi * min(1, 0.08 + t * 0.85)) ** 0.8 * (1 - t ** 3), "#202538")
        p.line(br_pts, 2.0, taper=(0.2, 0.3))

    m_kind = "loud" if expr == "loud" else ("talk" if talk > 0.10 else "smirk")
    _sw_mouth(p, m_kind, pal, k, talk)

    # Recessed under-hair fill strictly inside skull bounds (covers hairline gap without poking above crown)
    crown_cap = ink.spl(H_.P3(np.array([
        (-0.80, 0.48, 0.12), (-0.64, 0.78, 0.22), (0.0, 0.88, 0.30), (0.64, 0.78, 0.22), (0.80, 0.48, 0.12),
        (0.58, 0.54, 0.44), (0.0, 0.50, 0.52), (-0.58, 0.54, 0.44),
    ])), True, (2,), n=5)
    c.fill(crown_cap, hp["shade"])

    # Ears + front swept blue-silver anime hair locks
    nearmask = fac >= 0.02
    be = nearmask & (np.abs(T["th"]) > 1.0) & (np.abs(T["th"]) < 1.5) & (T["y"] < 0.32)
    front_polys = SW.crop_draw(c, H_, T, be, hp, L, lw=1.6, seed=seed + 42)
    for sd in (-1, 1):
        if sd * yaw > 0.25:
            continue
        er = H_.ear(sd)
        c.fill(er["outer"], pal["base"] if sd != k else pal["shade"])
        c.clip(er["outer"])
        c.fill(er["inner"], pal["shade"] if sd != k else pal["deep"])
        c.fill(er["tragus"], pal["deep"])
        c.unclip()
        SW.outline(c, er["outer"], lw(3.6), pal["line"], seed + 45 + sd)
        p.line(er["inner"], 2.0, raw=True, taper=(0.1, 0.3))
    front_polys += SW.crop_draw(c, H_, T, nearmask & ~be, hp, L, lw=1.6, seed=seed + 48)
    for q in SW.union(front_polys, 1.0, sig=0.7, min_len=28):
        SW.outline(c, q, lw(3.6), pal["line"], seed + 52, press=0.38)

    # --- 3. Foreground Action Arms + Fingerless Gloves ---
    for idx, cfg in enumerate(pose_pair):
        if cfg["front"]:
            _emit_arm(cfg, idx)

    patch = _composite_hands(c.rgba(), hands_q, cx, cy, s, x0, y0, x1, y1, li, seed)
    lit = SW.light_layer(patch, dict(key=-1, rims=[((-8, 5), "#fff2cf", 0.72), ((7, 4), "#65f7ac", 0.35)], g=(("#fff8ee", "#d9bfb0"))), cx - x0, cy - y0, s, boost=0.95)
    out = np.zeros((H, W, 4), f32)
    out[y0:y1, x0:x1] = lit
    return out


# ==============================================================================
# 2. OWNER — Clean Veteran Samurai Appraiser (Zoro-tier OHead + crop_set + 2-Bone IK)
# ==============================================================================
OWNER_C = dict(brass="#dfc062")
OWNER_PAL = dict(base="#e7b184", shade="#ae6945", deep="#663022", light="#ffdcb4", line=INK, term="#d67844", bounce="#cc9273")
OWNER_HAIR = dict(deep="#434a59", shade="#7c8496", base="#c8cedc", light="#eaeef7", hot="#ffffff", line="#2b303d")
OWNER_KIMONO = dict(base="#222a42", shade="#131828", deep="#090c16", light="#3c4970")
OWNER_HAORI = dict(base="#7a5236", shade="#4c311e", deep="#2b190d", light="#a67450")
OWNER_HAND = dict(skin="#e7b184", shade="#ae6945", cuff="#222a42", cuff_shade="#131828", light="#ffe2be")

OWNER_A = [(-1.0, 0.14), (-0.97, 0.25), (-0.89, 0.38), (-0.75, 0.50), (-0.57, 0.59), (-0.36, 0.64), (-0.12, 0.675), (0.12, 0.69), (0.35, 0.695), (0.60, 0.67), (0.80, 0.54), (0.93, 0.34), (1.0, 0.05)]
_OWNER_HTAB = {}


def _owner_hl(th):
    a = np.abs(th)
    return np.interp(a, [0, 0.30, 0.62, 0.90, 1.15, 1.35, 1.55, 2.0, 3.15], [0.64, 0.66, 0.62, 0.52, 0.28, 0.06, 0.12, -0.25, -0.45])


def _owner_flow(th, y, n, edge, r):
    m = len(th)
    a = np.abs(th)
    s = np.sign(th)
    d = np.zeros((m, 3))
    lk = np.ones(m)
    top = _smooth(0.65, 0.90, y)
    front = 1.0 - _smooth(0.75, 1.15, a)
    back = _smooth(1.85, 2.55, a)
    side = np.clip(1.0 - front - back, 0.0, 1.0)
    d += front[:, None] * (n * 0.45 + np.c_[s * 0.05 + r.normal(0, 0.06, m), 0.78 + r.normal(0, 0.06, m), -0.35 + r.normal(0, 0.06, m)])
    d += side[:, None] * (n * 0.55 + np.c_[s * 0.05, 0.22 + r.normal(0, 0.06, m), -0.65 + r.normal(0, 0.06, m)])
    d += back[:, None] * (n * 0.68 + np.c_[r.normal(0, 0.06, m), 0.14 + r.normal(0, 0.06, m), -0.38 + 0 * a])
    d = d * (1.0 - top[:, None] * 0.70) + top[:, None] * 0.70 * (n * 0.75 + np.c_[r.normal(0, 0.06, m), 0.16 + 0 * a, -0.45 + r.normal(0, 0.06, m)])
    sb = (a > 1.05) & (a < 1.48) & (y < 0.25)
    d[sb] = n[sb] * 0.20 + np.c_[s[sb] * 0.02, np.full(sb.sum(), -0.95), np.full(sb.sum(), -0.05)]
    lk[sb] = 0.42
    return d, lk


def _owner_hair_table(H_):
    if "T" not in _OWNER_HTAB:
        _OWNER_HTAB["T"] = SW.crop_set(H_, _owner_hl, _owner_flow, seed=21, dmin=0.078, cand=4800, L=(0.14, 0.24), WD=(0.085, 0.14))
    return _OWNER_HTAB["T"]


_OWNER_ARMS = {
    None: (
        dict(sh=(-1.08, 1.54), wr=(-1.42, 3.45), bend=+1, front=False, hand=None),
        dict(sh=(+1.08, 1.54), wr=(+1.42, 3.45), bend=-1, front=False, hand=None),
    ),
    "rest": (
        dict(sh=(-1.08, 1.54), wr=(-1.42, 3.45), bend=+1, front=False, hand=None),
        dict(sh=(+1.08, 1.54), wr=(+1.42, 3.45), bend=-1, front=False, hand=None),
    ),
    "polish": (
        dict(sh=(-1.08, 1.54), wr=(-0.74, 2.02), bend=+1, front=True, hand=("fist", HD.euler(45, 18, 28), "L", 0.54)),
        dict(sh=(+1.08, 1.54), wr=(+1.38, 3.40), bend=-1, front=False, hand=None),
    ),
    "offer": (
        dict(sh=(-1.08, 1.54), wr=(-1.28, 1.96), bend=+1, front=True, hand=("open", HD.euler(-42, 24, 68), "L", 0.56)),
        dict(sh=(+1.08, 1.54), wr=(+1.38, 3.40), bend=-1, front=False, hand=None),
    ),
    "draw": (
        dict(sh=(-1.08, 1.54), wr=(-0.90, 2.22), bend=+1, front=True, hand=("fist", HD.euler(-45, 18, 120), "L", 0.54)),
        dict(sh=(+1.08, 1.54), wr=(+0.54, 2.18), bend=-1, front=True, hand=("fist", HD.euler(-45, -18, -120), "R", 0.54)),
    ),
    "point": (
        dict(sh=(-1.08, 1.54), wr=(-1.50, 1.66), bend=+1, front=True, hand=("point", HD.euler(22, 40, 72), "L", 0.56)),
        dict(sh=(+1.08, 1.54), wr=(+1.40, 3.40), bend=-1, front=False, hand=None),
    ),
    "lock": (
        dict(sh=(-1.08, 1.54), wr=(-1.40, 3.40), bend=+1, front=False, hand=None),
        dict(sh=(+1.08, 1.54), wr=(+0.88, 2.12), bend=-1, front=True, hand=("open", HD.euler(-48, 16, -110), "R", 0.54)),
    ),
}


def draw_owner(
    cx: float,
    cy: float,
    s: float,
    yaw: float = -0.22,
    pitch: float = 0.0,
    roll: float = 0.0,
    expr="calm",
    li=None,
    f: int = 0,
    talk: float = 0.0,
    hand_pose: str | None = None,
    seed: int = 500,
):
    x0, y0 = int(max(0, cx - 3.6 * s)), int(max(0, cy - 2.3 * s))
    x1, y1 = int(min(W, cx + 3.6 * s)), int(min(H, cy + 4.3 * s))
    if x1 - x0 < 8 or y1 - y0 < 8:
        return np.zeros((H, W, 4), f32)

    pal = OWNER_PAL
    hp = OWNER_HAIR
    c = SW.Cel(x1 - x0, y1 - y0, x0, y0)
    ex_name = expr if isinstance(expr, str) else "calm"
    blink = ex_name == "blink"
    jaw_drop = max(0.0, 0.13 * min(1.0, talk)) if not blink and (talk > 0.08 or ex_name == "shock") else 0.0
    if ex_name == "shock":
        jaw_drop = max(jaw_drop, 0.18)

    H_ = OHead(a=OWNER_A, nose=(0.11, -0.05, -0.40, -0.47, 0.21), cheek=0.068, socket=0.11)
    H_.drop = jaw_drop
    H_.pose(cx, cy, s, yaw, pitch, roll, persp=0.11)
    T = _owner_hair_table(H_)
    p = SW.Pen(c, H_, s, pal["line"], seed)
    lw = p.w
    k = 1 if yaw >= -0.05 else -1
    near = 1 if yaw < -0.02 else (-1 if yaw > 0.02 else 0)
    L = (-0.52, 0.58, 0.58)
    fac = (T["n"] @ H_.R.T)[:, 2]
    B = lambda P: ink.xf(np.asarray(P, float) + [-yaw * 0.24, -0.18], s, s, roll, cx, cy)
    a_ = np.linspace(0, 2 * math.pi, 18)

    pose_pair = _OWNER_ARMS.get(hand_pose, _OWNER_ARMS["rest"])
    if yaw > 0.05:
        pose_pair = tuple(
            dict(
                cfg,
                sh=(-cfg["sh"][0], cfg["sh"][1]),
                wr=(-cfg["wr"][0], cfg["wr"][1]),
                bend=-cfg["bend"],
                hand=(cfg["hand"][0], cfg["hand"][1], "L" if cfg["hand"][2] == "R" else "R", cfg["hand"][3]) if cfg["hand"] else None,
            )
            for cfg in pose_pair[::-1]
        )

    hands_q = []

    def _emit_arm(cfg, idx):
        wr_px = _draw_ik_arm(
            c, B, cfg["sh"], cfg["wr"], cfg["bend"],
            w_sh=0.31, w_wr=0.22, s=s, pal=OWNER_KIMONO, line_col=pal["line"], lw=lw,
            seed=seed + 115 + idx * 17, side_sh=(cfg["sh"][0] * k > 0), cuff_col="#efe8d8",
        )
        if cfg["hand"]:
            hname, rot_m, side, hsc = cfg["hand"]
            hands_q.append((hname, rot_m, wr_px, side, hsc, OWNER_HAND))

    for idx, cfg in enumerate(pose_pair):
        if not cfg["front"]:
            _emit_arm(cfg, idx)

    # --- 1. Sleek Zoro-Proportion Kimono + Ivory V-Collar + Umber Jacket Trim ---
    neck = ink.spl(B([(-0.42, 0.56), (-0.45, 0.98), (-0.64, 1.24), (-1.18, 1.46), (-1.18, 3.0), (1.18, 3.0), (1.18, 1.46), (0.64, 1.24), (0.45, 0.98), (0.42, 0.56)]), True, (3, 4, 5, 6), n=6)
    c.fill(neck, pal["base"])
    c.clip(neck)
    jaw_cast(c, H_, s, roll, k, pal, d=0.34)
    c.fill(ink.spl(B([(k * 0.08, 0.70), (k * 0.25, 1.16), (k * 0.06, 1.50), (k * 1.3, 1.65), (k * 1.3, 0.6)]), True, n=5), pal["shade"])
    c.unclip()
    for q in ([(-0.35, 0.80), (-0.20, 1.18)], [(0.35, 0.76), (0.22, 1.16)]):
        c.line(ink.spl(B(q), n=6), lw(2.6), pal["line"], taper=(0.12, 0.4), press=0.32, seed=seed + 6)
    SW.outline(c, neck, lw(3.6), pal["line"], seed + 7)

    # Dark indigo kimono torso + crisp crossed ivory inner V-collar
    torso = ink.spl(B([(-0.56, 1.12), (-1.22, 1.40), (-1.38, 2.30), (-1.45, 4.3), (1.45, 4.3), (1.38, 2.30), (1.22, 1.40), (0.56, 1.12)]), True, (2, 3, 4, 5), n=6)
    SW.cloth(c, torso, OWNER_KIMONO["base"], OWNER_KIMONO["shade"], [ink.spl(B([(k * 0.15, 1.18), (k * 0.38, 4.3), (k * 1.55, 4.3), (k * 1.55, 1.40)]), True, n=5)], OWNER_KIMONO["light"], [], w=lw(4.4), folds=[B([(-0.48, 2.50), (0.48, 2.58)])], fw=lw(1.8), seed=seed + 10)
    for cl_pts in ([(-0.52, 1.14), (-0.78, 1.34), (0.10, 2.65), (-0.16, 2.65)], [(0.52, 1.14), (0.78, 1.34), (-0.10, 2.65), (0.16, 2.65)]):
        col_p = ink.spl(B(cl_pts), True, (0, 1, 2, 3), n=5)
        SW.cloth(c, col_p, "#efe8d8", "#bfb49f", [ink.spl(B(cl_pts) + [0, s * 0.06], True, n=4)], w=lw(3.4), seed=seed + 14)

    # Slim umber haori lapel panels matching sleeve shoulders seamlessly
    for sg in (-1, 1):
        ha_p = ink.spl(B([(sg * 0.62, 1.12), (sg * 1.22, 1.40), (sg * 1.38, 2.30), (sg * 1.45, 4.3), (sg * 0.56, 4.3), (sg * 0.52, 2.25), (sg * 0.54, 1.55)]), True, (2, 3, 4), n=6)
        SW.cloth(
            c, ha_p, OWNER_HAORI["base"] if sg != k else OWNER_HAORI["shade"], OWNER_HAORI["shade"] if sg != k else OWNER_HAORI["deep"],
            [ink.spl(B([(sg * 0.95, 1.45), (sg * 1.15, 2.40), (sg * 1.10, 4.3), (sg * 1.55, 4.3), (sg * 1.55, 1.45)]), True, n=5)],
            OWNER_HAORI["light"] if sg != k else OWNER_HAORI["base"], [],
            w=lw(4.4), folds=[B([(sg * 0.85, 1.50), (sg * 0.98, 2.25)]), B([(sg * 1.18, 1.80), (sg * 1.28, 2.65)])], fw=lw(2.0), seed=seed + 20 + sg,
        )
    cord_q = B([(-0.56, 2.22), (0.0, 2.34), (0.56, 2.22)])
    c.line(cord_q, lw(4.6), "#8c2c24", taper=(0.15, 0.15), seed=seed + 24)
    kp = B([(0.0, 2.34)])[0]
    kn = np.c_[kp[0] + np.cos(a_) * s * 0.095, kp[1] + np.sin(a_) * s * 0.07]
    c.fill(kn, OWNER_C["brass"])
    SW.outline(c, kn, lw(2.2), pal["line"], seed + 26)

    # --- 2. Compact Samurai Topknot + Back Hair + Clean Face (No Clutter!) ---
    bp = H_.P3(np.array([(0.0, 1.24, -0.22)]))[0]
    bun = np.c_[bp[0] + np.cos(a_) * s * 0.30, bp[1] + np.sin(a_) * s * 0.24]
    SW.cloth(c, bun, hp["base"], hp["shade"], [bun + [k * s * 0.06, s * 0.05]], hp["light"], [], w=lw(3.8), seed=seed + 30)
    tie = np.c_[bp[0] + np.cos(a_) * s * 0.21, bp[1] + s * 0.16 + np.sin(a_) * s * 0.065]
    c.fill(tie, "#8f2c26")
    SW.outline(c, tie, lw(2.4), pal["line"], seed + 31)

    back = SW.crop_draw(c, H_, T, (fac < 0.02) & (fac > -0.75), hp, L, lw=1.6, seed=seed + 32)
    for q in SW.union(back, 1.0, sig=0.7, min_len=28):
        SW.outline(c, q, lw(3.4), pal["line"], seed + 33, press=0.38)
    c.fill(H_.skull(), hp["deep"])

    F = H_.face()
    c.fill(F, pal["base"])
    c.clip(F)
    side = [
        (0.30, 0.84), (0.34, 0.62), (0.41, 0.42), (0.51, 0.27), (0.46, 0.15), (0.59, 0.06),
        (0.55, -0.07), (0.43, -0.14), (0.50, -0.23), (0.47, -0.36), (0.37, -0.46),
        (0.33, -0.57), (0.37, -0.67), (0.30, -0.80), (0.18, -0.91), (0.11, -1.03),
        (0.6, -1.1), (1.0, -0.8), (1.0, 0.85),
    ]
    p.poly([((x - 0.020) * k, y - 0.004) for x, y in side], pal["term"])
    p.poly([(x * k, y) for x, y in side], pal["shade"])
    for sg in (1, -1):
        q = [(0.045, 0.075), (0.13, 0.095), (0.24, 0.145), (0.41, 0.205), (0.60, 0.185), (0.585, 0.085), (0.40, 0.080), (0.26, 0.035), (0.145, -0.035), (0.07, -0.02)]
        p.poly([(x * sg, y) for x, y in q], pal["shade"])
    p.poly([(-k * x, y) for x, y in [(0.60, -0.16), (0.50, -0.27), (0.43, -0.42), (0.425, -0.56), (0.50, -0.50), (0.60, -0.34)]], pal["shade"])
    p.poly([(-k * x, y) for x, y in [(0.28, -0.145), (0.47, -0.135), (0.50, -0.205), (0.38, -0.265), (0.27, -0.215)]], pal["light"], 0.80)
    c.fill([F, F + np.array([k * 0.028, 0.008]) * s], "#fff4dc", 0.85, evenodd=True)
    c.unclip()
    SW.outline(c, F, lw(5.0), pal["line"], seed + 40, press=0.40, breaks=2)

    # Clean nose + uncovered sharp amber eyes + clean silver eyebrows (NO clunky spectacles!)
    SW.nose(p, pal, k, near or k, tip=0.205, w=0.125)
    if ex_name == "narrow":
        o_eye = ([(0.155, -0.025), (0.255, 0.026), (0.395, 0.042), (0.565, 0.032)], [(0.550, -0.002), (0.42, -0.038), (0.28, -0.040), (0.165, -0.030)], (0.345, 0.0))
    elif ex_name == "shock":
        o_eye = ([(0.155, -0.01), (0.26, 0.082), (0.40, 0.112), (0.565, 0.058)], [(0.55, -0.01), (0.42, -0.080), (0.28, -0.085), (0.165, -0.04)], (0.345, 0.01))
    else:
        o_eye = ([(0.155, -0.02), (0.255, 0.044), (0.395, 0.068), (0.565, 0.042)], [(0.550, -0.004), (0.42, -0.062), (0.28, -0.064), (0.165, -0.038)], (0.345, 0.0))
    open_v = 0.0 if blink else (1.02 if ex_name == "shock" else 0.92)
    look_x = -0.03 if yaw < -0.05 else 0.02
    for sd in (-1, 1):
        _sw_eye(
            p, sd, o_eye[0], o_eye[1], (o_eye[2][0] + look_x * sd, o_eye[2][1]),
            iris_col="#b87a38", iris_dark="#4a2912", iris_hi="#f2cb91",
            pr=0.046 if ex_name != "shock" else 0.035, open_=open_v,
            crease=[(0.19, 0.06), (0.35, 0.115), (0.53, 0.10)],
        )
        b_y = 0.22 if ex_name == "shock" else (0.13 if ex_name == "narrow" else 0.18)
        br_pts = [(sd * 0.09, b_y - 0.015), (sd * 0.26, b_y + 0.052), (sd * 0.44, b_y + 0.035), (sd * 0.56, b_y - 0.025)]
        SW.ribbon_fill(p, br_pts, lambda t: 0.014 + 0.034 * math.sin(math.pi * min(1, 0.10 + t * 0.85)) ** 0.75, hp["base"])
        p.line(br_pts, 2.2, hp["line"], taper=(0.2, 0.3))

    # Mouth open & unobstructed + slim iconic chin goatee below mouth + sleek curved mustache above lip
    m_kind = "shock" if ex_name == "shock" else ("talk" if talk > 0.10 else ("narrow" if ex_name == "narrow" else "calm"))
    _sw_mouth(p, m_kind, pal, k, talk)

    go_pts = H_.P([
        (-0.16, -0.80 - jaw_drop * 0.6), (0.16, -0.80 - jaw_drop * 0.6),
        (0.08, -1.04 - jaw_drop), (0.0, -1.16 - jaw_drop), (-0.08, -1.04 - jaw_drop),
    ])
    SW.cloth(c, go_pts, hp["base"], hp["shade"], [], hp["light"], [], w=lw(3.4), seed=seed + 58)

    for sd in (-1, 1):
        ms_poly = H_.P3(np.array([
            (0.0, -0.44, 0.68), (sd * 0.20, -0.43, 0.64), (sd * 0.40, -0.52, 0.50),
            (sd * 0.30, -0.54, 0.56), (0.0, -0.50, 0.68),
        ]))
        SW.cloth(c, ms_poly, hp["light"], hp["shade"], [], w=lw(3.0), seed=seed + 65 + sd)

    # Recessed under-hair fill strictly inside skull bounds
    owner_cap = ink.spl(H_.P3(np.array([
        (-0.78, 0.40, 0.14), (-0.58, 0.78, 0.24), (0.0, 0.90, 0.30), (0.58, 0.78, 0.24), (0.78, 0.40, 0.14),
        (0.50, 0.56, 0.48), (0.0, 0.64, 0.56), (-0.50, 0.56, 0.48),
    ])), True, (2,), n=5)
    c.fill(owner_cap, hp["shade"])

    nearmask = fac >= 0.02
    be = nearmask & (np.abs(T["th"]) > 1.0) & (np.abs(T["th"]) < 1.5) & (T["y"] < 0.28)
    front_polys = SW.crop_draw(c, H_, T, be, hp, L, lw=1.6, seed=seed + 70)
    for sd in (-1, 1):
        if sd * yaw > 0.25:
            continue
        er = H_.ear(sd)
        c.fill(er["outer"], pal["base"] if sd != k else pal["shade"])
        c.clip(er["outer"])
        c.fill(er["inner"], pal["shade"] if sd != k else pal["deep"])
        c.fill(er["tragus"], pal["deep"])
        c.unclip()
        SW.outline(c, er["outer"], lw(3.6), pal["line"], seed + 72 + sd)
        p.line(er["inner"], 2.0, raw=True, taper=(0.1, 0.3))
    front_polys += SW.crop_draw(c, H_, T, nearmask & ~be, hp, L, lw=1.6, seed=seed + 76)
    for q in SW.union(front_polys, 1.0, sig=0.7, min_len=28):
        SW.outline(c, q, lw(3.6), pal["line"], seed + 80, press=0.38)

    # --- 3. Foreground Action Arms ---
    for idx, cfg in enumerate(pose_pair):
        if cfg["front"]:
            _emit_arm(cfg, idx)

    patch = _composite_hands(c.rgba(), hands_q, cx, cy, s, x0, y0, x1, y1, li, seed)
    lit = SW.light_layer(patch, dict(key=-1, rims=[((-8, 5), "#fff2cf", 0.72), ((7, 4), "#e8b468", 0.30)], g=(("#fff8ee", "#d9bfb0"))), cx - x0, cy - y0, s, boost=0.95)
    out = np.zeros((H, W, 4), f32)
    out[y0:y1, x0:x1] = lit
    return out


# ==============================================================================
# 3. HERO KABUTO SLINGSHOT + VELVET DISPLAY CASE + BERRY COINS
# ==============================================================================
def draw_kabuto_prop(li, cx: float, cy: float, scale: float = 1.0, angle: float = -0.18, pull: float = 0.0, aura_glow: float = 0.25, seed: int = 700):
    """Draw Usopp's 5-pronged Kabuto in crisp 2x PyCairo cel calligraphy."""
    c, sn = math.cos(angle), math.sin(angle)
    X = lambda lx, ly: np.array([cx + (lx * c - ly * sn) * scale, cy + (lx * sn + ly * c) * scale])
    P = lambda pts: np.array([X(x, y) for x, y in pts], float)

    T = GK.Rig(cx, cy, 180 * scale)
    st = GK.Stack()
    p = GK.Part(T, None, seed, k=4.5 * min(1.3, scale))

    # Main emerald bamboo pole + brown leather handle grip
    pole_spine = P([(-330, 0), (-120, 0), (80, 0)])
    PL = p.shape(GK.band_poly(pole_spine, [30 * scale, 28 * scale, 26 * scale], 10), "#275339", 1.15)
    p.shade(PL + [0, 8 * scale], "#142e1f", PL)
    p.hl(GK.band_poly(P([(-320, -6), (70, -6)]), 6 * scale), "#56a674", 0.8, PL)

    # Leather wrap + 4 brass collars
    grp = p.shape(GK.band_poly(P([(-205, 0), (-75, 0)]), 34 * scale, 8), "#4c2817", 0.9)
    p.shade(grp + [0, 9 * scale], "#2b140a", grp)
    for bx in (-330, -210, -70, 75):
        cr = p.shape(GK.band_poly(P([(bx - 10, 0), (bx + 10, 0)]), 38 * scale, 6), "#e5c260", 0.9)
        p.shade(cr + [0, 9 * scale], "#916b1d", cr)

    # 5 Curved Wooden Prongs flaring rightward into the Kabuto lotus crown
    prongs = [
        [(80, 0), (145, -52), (230, -108), (305, -138)],
        [(80, 0), (165, -24), (255, -56), (332, -74)],
        [(80, 0), (180, 0), (275, 0), (355, 0)],
        [(80, 0), (165, 24), (255, 56), (332, 74)],
        [(80, 0), (145, 52), (230, 108), (305, 138)],
    ]
    for pr in prongs:
        A = p.shape(GK.band_poly(P(pr), [22 * scale, 20 * scale, 18 * scale, 15 * scale], 10), "#1f422d", 1.05)
        p.shade(A + [0, 7 * scale], "#11261a", A)
        tip = X(*pr[-1])
        p.shape(GK.ell(tip[0], tip[1], 14 * scale, 14 * scale, 14), "#e5c260", 0.75)

    # Junction medallion
    jp = X(82, 0)
    J = p.shape(GK.ell(jp[0], jp[1], 28 * scale, 28 * scale, 18), "#e5c260", 0.9)
    p.shade(GK.ell(jp[0] + 6 * scale, jp[1] + 6 * scale, 22 * scale, 22 * scale, 16), "#916b1d", J)

    # Golden elastic bands + pulled pouch + glowing emerald Pop Green orb
    pouch_pt = X(220 - pull * 190, 0)
    for tip_xy in (prongs[0][-1], prongs[1][-1], prongs[3][-1], prongs[4][-1]):
        tp = X(*tip_xy)
        mid = (tp + pouch_pt) * 0.5 + np.array([0, 8 * scale])
        bpts = GK.spn([tp, mid, pouch_pt], False, n=8)
        p.shape(GK.band_poly(bpts, [12 * scale, 10 * scale, 8 * scale], 8), "#f0c44b", 0.75)

    # Pouch & glowing Star Orb
    p.shape(GK.ell(pouch_pt[0], pouch_pt[1], 24 * scale, 18 * scale, 14, rot=angle), "#4a2716", 0.85)
    p.shape(GK.ell(pouch_pt[0] + 6 * scale, pouch_pt[1], 14 * scale, 14 * scale, 14), "#45f593", 0.65)
    st.add(p, li)
    layer = st.a
    if aura_glow > 0.1:
        g = np.clip(comp.blur(layer[..., 3], 22) * 1.4, 0, 1) * min(0.85, aura_glow * 0.45)
        gc = np.dstack([g[..., None] * paint.rgb("#45f593"), g])
        layer = gc * (1 - layer[..., 3:4]) + layer
    return layer


def draw_katana_prop(li, cx: float, cy: float, scale: float = 1.0, angle: float = -0.06, kind: str = "wado", drawn: float = 0.0, glint: float | None = 0.42, aura_glow: float = 0.25, seed: int = 710):
    """Draw Wado Ichimonji or Sandai Kitetsu using don-film's SW.katana / SW.hilt / SW.scabbard with forged hamon & tsuka wrap."""
    c_a, s_a = math.cos(angle), math.sin(angle)
    dx, dy = np.array([c_a, s_a]), np.array([-s_a, c_a])
    # Tight bounding Cel so blur/glow stay cheap
    box_r = int(520 * scale)
    x0, y0 = int(max(0, cx - box_r)), int(max(0, cy - box_r * 0.55))
    x1, y1 = int(min(W, cx + box_r)), int(min(H, cy + box_r * 0.55))
    if x1 - x0 < 16 or y1 - y0 < 16:
        return np.zeros((H, W, 4), f32)
    cel = SW.Cel(x1 - x0, y1 - y0, x0, y0)
    origin = np.array([cx, cy], float)

    # Guard sits slightly left of center; hilt extends left, scabbard/blade extend right
    g = origin + dx * (-95 * scale)
    pom = g + dx * (-195 * scale)
    tip = g + dx * (405 * scale)
    w_blade = 24.0 * scale

    if drawn > 0.08:
        # Scabbard pushed leftward / below while bare steel gleams out rightward!
        saya_off = dy * (34 * scale * min(1.0, drawn)) - dx * (120 * scale * min(1.0, drawn))
        SW.scabbard(cel, g + saya_off, tip + saya_off, w_blade * 1.18, kind=kind, lw=2.6 * scale, curve=0.025)
        SW.katana(cel, g, tip, w_blade, w_blade * 0.74, kind=kind, curve=0.025, edge=-1, glint=glint, lw=2.8 * scale, seed=seed)
    else:
        # Sheathed katana resting cleanly across felt mat
        SW.scabbard(cel, g, tip, w_blade * 1.24, kind=kind, lw=2.8 * scale, curve=0.025)
    SW.hilt(cel, g, pom, w_blade * 1.12, kind=kind, lw=2.8 * scale, guard=1.15, asp=0.38, seed=seed + 5, hab=drawn > 0.08)

    patch = cel.rgba()
    if aura_glow > 0.1:
        col = "#ff384d" if kind == "kitetsu" else "#8ce0ff"
        g_a = np.clip(comp.blur(patch[..., 3], 18) * 1.4, 0, 1) * min(0.85, aura_glow * 0.45)
        gc = np.dstack([g_a[..., None] * paint.rgb(col), g_a])
        patch = gc * (1.0 - patch[..., 3:4]) + patch
    out = np.zeros((H, W, 4), f32)
    out[y0:y1, x0:x1] = patch
    return out


def draw_case_and_berries(li, locked: float = 0.0, show_coins: float = 0.0, cursed: bool = False, seed: int = 800):
    st = GK.Stack()
    p = GK.Part(GK.Rig(540, 1370, 200), None, seed, k=4.0)

    # --- Berries coin stacks + leather pouch sitting squarely ON green felt (y ~ 1265)
    if show_coins > 0.05:
        bx, by = 305, 1268
        # Leather Berry pouch
        bp = p.shape(GK.ell(bx, by - 36, 48, 44, 18), "#7a4e28", 1.0)
        p.shade(bp + [12, 10], "#4a2c15", bp)
        p.shape(np.array([[bx - 24, by - 72], [bx + 24, by - 72], [bx + 14, by - 52], [bx - 14, by - 52]], float), "#5e3b1d", 0.9)
        p.line(np.array([[bx - 18, by - 56], [bx + 18, by - 56]]), 1.2, "#e5c260")
        # Gold coin stacks
        for sx, cnt in ((bx + 76, 4), (bx + 132, 3), (bx - 70, 2)):
            for j in range(cnt):
                cy_ = by - j * 11
                co = p.shape(GK.ell(sx, cy_, 24, 9, 14), "#f2c84b", 0.75)
                p.shade(co + [0, 3], "#a87e22", co)

    # --- Illuminated Velvet & Glass Museum Display Case squarely ON counter felt (ky = 1272)
    if locked > 0.02:
        kx, ky = 720, 1272
        p.shape(np.array([[kx - 230, ky], [kx + 230, ky], [kx + 245, ky + 34], [kx - 245, ky + 34]], float), "#33170e", 1.0)
        p.shape(np.array([[kx - 210, ky - 8], [kx + 210, ky - 8], [kx + 225, ky], [kx - 225, ky]], float), "#5e111d", 0.85)
        lid_y = ky - 165 * locked
        # Glass lid box
        p.fill(np.array([[kx - 220, lid_y], [kx + 220, lid_y], [kx + 220, ky], [kx - 220, ky]], float), "#ffbfd0" if cursed else "#bfe8ff", 0.22)
        p.line(np.array([[kx - 220, lid_y], [kx + 220, lid_y], [kx + 220, ky], [kx - 220, ky], [kx - 220, lid_y]]), 1.1, "#e5c260")
        # Emerald / Cursed Crimson Lock Clasp
        if locked > 0.75:
            p.shape(GK.ell(kx, ky - 10, 16, 16, 14), "#e5c260", 0.85)
            p.shape(GK.ell(kx, ky - 10, 8, 8, 12), "#ff3a54" if cursed else "#4ef598", 0.5)

    st.add(p, li)
    return st.a


# ==============================================================================
# 4. ENIES LOBBY FLASHBACK — DON-FILM USOPP / SOGEKING & KABUTO SHOT
# ==============================================================================
def draw_usopp_sogeking_flashback(li, f_rel: int, dur: int):
    """
    Authentic don-film c3.py / chars/usopp.py vertical composition:
    Sogeking sun-mask emblem glowing behind Usopp pulling back & unleashing
    the golden Fire Bird Star (Hi no Tori Boshi) from his giant 5-pronged Kabuto!
    """
    t = f_rel / max(1, dur)
    st = GK.Stack()

    # Pull curve: raise Kabuto (0..0.28) -> tense rubber pull (0.28..0.68) -> SNAP RELEASE (0.68..1.0)!
    pull = min(1.12, max(0.0, (t - 0.12) / 0.52)) if t < 0.68 else max(-0.4, 1.12 - (t - 0.68) * 14.0)
    rel = t >= 0.68
    lean = math.sin(min(1.0, t * 1.4) * math.pi * 0.5) * 0.35 if not rel else -0.35
    shake_xy = np.array([math.sin(f_rel * 2.1), math.cos(f_rel * 3.3)]) * (3.5 if 0.32 <= t < 0.68 else 0.0)

    # Sogeking authentic detailed Sun-Mask glowing proudly in sky above Usopp
    p_bg = GK.Part(GK.Rig(540, 600, 180), None, 910, k=4.0)
    mx, my, mR = 235, 550, 128
    ray = []
    for i in range(32):
        a = i * math.pi / 16
        r_ = (1.40 if i % 4 == 0 else 1.20 if i % 2 == 0 else 0.98) * mR
        ray.append((mx + math.cos(a) * r_, my + math.sin(a) * r_))
    p_bg.shape(np.array(ray), "#d9582a", 0.9)
    p_bg.shape(GK.ell(mx, my, mR * 0.95, mR * 0.95, 36), "#7a2f18", 0.85)
    p_bg.shape(GK.ell(mx, my, mR * 0.89, mR * 0.89, 36), "#f3dfa6", 0.65)
    # Gold side cheek crest + eyes + dark brow crown
    cr_pts = GK.spn([(mx + mR * 0.2, my + mR * 0.85), (mx + mR * 0.52, my + mR * 0.4), (mx + mR * 0.42, my), (mx + mR * 0.54, my - mR * 0.4), (mx + mR * 0.2, my - mR * 0.85)], False)
    p_bg.fill(np.vstack([GK.ell(mx, my, mR * 0.88, mR * 0.88, 24, -1.2, 1.2), cr_pts[::-1]]), "#cfa862")
    for sd in (-1, 1):
        p_bg.shape(GK.ell(mx + sd * 36, my - 12, 22, 14, 14, rot=sd * 0.25), "#2a1712", 0.6)
        p_bg.line(np.array([[mx + sd * 18, my + 24], [mx + sd * 44, my + 40], [mx + sd * 68, my + 24]]), 1.2, "#8f4a22")
    p_bg.shape(GK.spn([(mx - 58, my - 56), (mx, my - 98), (mx + 58, my - 56), (mx + 25, my - 66), (mx - 25, my - 66)], True), "#7a2f18", 0.8)
    st.add(p_bg, li)

    # Heroic Usopp using don-film's chars/usopp.py Rig + Sogeking flowing crimson cape over shoulders!
    hx, hy = 540 + 36 * lean + shake_xy[0], 770 + 18 * lean + shake_xy[1] - (18 if rel else 0)
    s = 170
    yw = -0.52 + 0.14 * min(1.0, t * 2.0)
    T = GK.Rig(hx, hy, s, yw, 0.03 + 0.04 * lean, 0.04 + 0.06 * lean)

    p = GK.Part(T, None, 1500)
    # Sweeping Sniper King crimson cloak behind shoulders billowing in Enies wind
    cape_back = p.shape([(-0.95, 1.30, -0.35), (-2.15, 1.85, -0.45), (-2.65, 4.2, -0.5), (-2.85, 7.6, -0.5), (2.85, 7.6, -0.5), (2.55, 4.0, -0.5), (2.05, 1.80, -0.45), (0.95, 1.30, -0.35)], "#6e131b", 0.9, z=-0.55)
    # Muscular tan chest & shoulders
    B = p.shape([(-0.42, 1.12), (-1.18, 1.35), (-1.48, 1.72), (-1.28, 3.3), (-1.15, 7.6), (1.15, 7.6), (1.28, 3.3), (1.48, 1.72), (1.18, 1.35), (0.42, 1.12)], DON_USOPP.C["skin"], 1.1, z=-0.45)
    p.shade([(0.10, 1.1), (0.35, 2.0), (0.20, 7.8), (1.5, 7.8), (1.6, 1.2)], DON_USOPP.C["sh"], B, z=-0.45)
    # Olive-green sniper trousers / brown waist sash
    p.shape([(-1.24, 3.65, -0.35), (1.24, 3.65, -0.35), (1.30, 4.35, -0.35), (-1.30, 4.35, -0.35)], "#8c6122", 0.9, z=-0.42)
    p.shape([(-1.26, 4.25, -0.35), (1.26, 4.25, -0.35), (1.18, 7.6, -0.35), (-1.18, 7.6, -0.35)], "#38462c", 0.9, z=-0.42)
    # Draped front folds of red Sniper King cape over both shoulders (leaving muscular chest V open)
    for sd in (-1, 1):
        Q = p.shape([(sd * 0.58, 1.18), (sd * 1.45, 1.42), (sd * 1.98, 2.25), (sd * 2.25, 7.6), (sd * 0.72, 7.6), (sd * 0.84, 3.2), (sd * 0.52, 1.85)], "#b52630", 0.95, z=-0.38, co=(0, 3, 4))
        p.shade([(sd * 1.1, 1.3), (sd * 2.1, 2.0), (sd * 2.3, 7.8), (sd * 1.25, 7.8)], "#6b151d", Q, z=-0.38)
    # Golden cape brooch + chain across chest
    p.line([(-0.56, 1.56, 0.05), (0.0, 1.72, 0.1), (0.56, 1.56, 0.05)], 0.75, "#ebd067")
    for bx in (-0.56, 0.56):
        bp = T.at(bx, 1.56, 0.08)
        p.shape(GK.ell(bp[0], bp[1], s * 0.12, s * 0.12, 14), "#ebd067", 0.75)
    st.add(p, li)

    # Composite don-film's exact Usopp head (goggles, curly locks, aim wink & sweat!)
    ex = dict(DON_USOPP.EX["aim"]) if not rel else dict(DON_USOPP.EX["shout"])
    wind = math.sin((f_rel // 2) * 0.5) * 0.25 + (1.2 if rel else 0.15)
    u_head = DON_USOPP.draw(T, li, ex, f_rel, wink=(-1.0 if not rel else 0.0), wind=wind, nose=1.28)
    st.a = GK.over4(st.a, u_head)

    # Foreground giant 5-pronged Kabuto + Usopp's gripping left hand & pulling right hand!
    kb_cx, kb_cy = 585 + shake_xy[0], 1140 + shake_xy[1]
    kb_layer = draw_kabuto_prop(li, kb_cx, kb_cy, scale=1.35, angle=-0.28, pull=max(0.0, pull * 0.9), aura_glow=(1.4 if rel else 0.65), seed=940)
    st.a = GK.over4(st.a, kb_layer)

    p_arm = GK.Part(T, None, 1560)
    u_pal = dict(skin=DON_USOPP.C["skin"], shade=DON_USOPP.C["sh"], cuff="#4f74ab", cuff_shade="#294066", light="#ffe2b0")
    # Left arm emerging cleanly from beneath crimson cape shoulder -> gripping Kabuto shaft
    grip_pt = np.array([kb_cx - 190, kb_cy + 50], float)
    sh_l = np.array([hx - 195, hy + 345], float)
    arm_l = p_arm.shape(_capsule(sh_l, grip_pt + [-12, 8], s * 0.24, s * 0.17), DON_USOPP.C["skin"], 1.0)
    p_arm.shade(arm_l + [0, s * 0.14], DON_USOPP.C["sh"], arm_l)
    _hand(p_arm, "fist", float(grip_pt[0]), float(grip_pt[1]), s * 0.82, HD.euler(170, 65, 80), u_pal, "L", w=s * 0.017, seed=942)
    # Right drawing hand pulling / releasing pouch cleanly from right shoulder
    pouch_pull = max(0.0, pull * 0.9)
    ca, sa = math.cos(-0.28), math.sin(-0.28)
    px_loc, py_loc = (220 - pouch_pull * 190) * 1.35, 0.0
    pouch_xy = np.array([kb_cx + px_loc * ca - py_loc * sa, kb_cy + px_loc * sa + py_loc * ca], float)
    elb_r = np.array([kb_cx - 190, kb_cy + 335], float)
    sh_r = np.array([hx + 165, hy + 320], float)
    up_r = p_arm.shape(_capsule(sh_r, elb_r, s * 0.22, s * 0.18), DON_USOPP.C["skin"], 1.0)
    p_arm.shade(up_r + [0, s * 0.12], DON_USOPP.C["sh"], up_r)
    _hand(p_arm, "open" if rel else "pinch", float(pouch_xy[0] - 8), float(pouch_xy[1] + 10), s * 0.78, HD.euler(130, -35, -40), u_pal, "R", w=s * 0.016, seed=944)
    st.add(p_arm, li)

    # Fire Bird Star blazing phoenix burst upon release!
    if rel:
        rp = min(1.0, (t - 0.68) / 0.30)
        fx = kb_cx + 120 + rp * 380
        fy = kb_cy - 180 - rp * 380
        c = ink.Cel()
        kit.focus_lines(c, fx, fy, 120 + rp * 240, 1400, 130, 10, "#fff2c2", 70 + f_rel, ry=0.8)
        st.a = GK.over4(st.a, c.layer() * (0.75 * (1.0 - rp * 0.4)))
        p_fire = GK.Part(GK.Rig(fx, fy, 180), None, 990, k=4.5)
        sc = 0.75 + rp * 1.5
        # Phoenix wings + comet beak pointing toward upper right
        wing = GK.spn([
            (fx + 145 * sc, fy - 115 * sc),
            (fx + 20 * sc, fy - 125 * sc),
            (fx - 180 * sc, fy - 55 * sc),
            (fx - 95 * sc, fy + 25 * sc),
            (fx - 150 * sc, fy + 150 * sc),
            (fx + 25 * sc, fy + 45 * sc),
            (fx + 145 * sc, fy - 115 * sc),
        ], True)
        p_fire.shape(wing, "#ff5c12", 0.85)
        core = GK.spn([
            (fx + 105 * sc, fy - 82 * sc),
            (fx - 5 * sc, fy - 72 * sc),
            (fx - 110 * sc, fy + 65 * sc),
            (fx + 5 * sc, fy + 15 * sc),
            (fx + 105 * sc, fy - 82 * sc),
        ], True)
        p_fire.shape(core, "#ffe46e", 0.0)
        st.add(p_fire, li)

    return st.a


# ==============================================================================
# 5. EPISODE 1 FLASHBACK — LOGUETOWN ZORO CURSE TEST (SANDAI KITETSU)
# ==============================================================================
def draw_zoro_kitetsu_flashback(li, f_rel: int, dur: int):
    """Episode 1 Loguetown flashback: grinning Roronoa Zoro testing Sandai Kitetsu's curse on his outstretched arm."""
    t = f_rel / max(1, dur)
    out = np.zeros((H, W, 4), f32)

    # Panel 1 (t < 0.55): Spinning cursed Sandai Kitetsu falling from above past outstretched arm
    # Panel 2 (t >= 0.55): Fearless Zoro close-up smirk + blazing crimson Kitetsu steel!
    is_stance = t >= 0.52
    c = ink.Cel()
    kit.focus_lines(c, 540, 820, 150, 1400, 110, 8, "#ff9ca8" if not is_stance else "#ffe8c2", 90 + f_rel, ry=0.85)
    out = GK.over4(out, c.layer() * 0.55)

    if not is_stance:
        # Zoro throwing/testing sword full-bleed to bottom + whirling vertical crimson Sandai Kitetsu!
        z_layer = DON_ZORO.head(
            490, 995, 232, yaw=-0.24, pitch=0.06, roll=-0.03,
            expr="grin", light="day", f=f_rel, young=True, scar=False, bandana=False,
            body="coat", wind=0.8, earrings=False,
        )
        out = GK.over4(out, z_layer)
        # Spinning Sandai Kitetsu slicing past foreground
        tp = t / 0.52
        rot = -1.52 + tp * 6.28 * 1.15
        ky = 580 + tp * 540
        kb_s = draw_katana_prop(li, 595, ky, scale=1.32, angle=rot, kind="kitetsu", drawn=1.0, glint=(tp * 1.4) % 1.0, aura_glow=1.35, seed=960)
        out = GK.over4(out, kb_s)
    else:
        sp = (t - 0.52) / 0.48
        z_layer = DON_ZORO.head(
            540, 995, 236 + 12 * sp, yaw=0.18 - sp * 0.08, pitch=0.04, roll=0.02,
            expr="grin", light="day", f=f_rel, young=True, scar=False, bandana=False,
            body="coat", earrings=True, wind=1.1,
        )
        out = GK.over4(out, z_layer)
        # Gleaming drawn Sandai Kitetsu across foreground shoulder
        kb_s = draw_katana_prop(li, 550, 1280, scale=1.45, angle=-0.28 + sp * 0.05, kind="kitetsu", drawn=1.0, glint=0.15 + sp * 0.75, aura_glow=1.45, seed=965)
        out = GK.over4(out, kb_s)

    return out


# ==============================================================================
# 6. EPISODE 2 FLASHBACK — SHIMOTSUKI FORGE / 2001 DUELS / YOUNG ZORO OATH
# ==============================================================================
def draw_zoro_wado_flashback(li, f_rel: int, dur: int, panel: str = "oath"):
    """Episode 2 Wado Ichimonji flashbacks: forge sparks, 2001 Kuina duel, and young Zoro's tearful oath."""
    t = f_rel / max(1, dur)
    out = np.zeros((H, W, 4), f32)

    if panel == "forge":
        # Shimotsuki Kozaburo's glowing anvil & molten Wado Ichimonji quench + sparks
        c = SW.Cel()
        kit.focus_lines(c, 540, 1080, 140, 1300, 100, 7, "#ffd28a", 40 + f_rel, ry=0.75)
        # Chiseled anvil with warm orange forge rim bevel (full-bleed base)
        anvil = np.array([[180, 1320], [900, 1320], [820, 1445], [670, 1445], [760, 1920], [320, 1920], [410, 1445], [260, 1445]], float)
        c.fill(anvil, "#18151d")
        c.fill(np.array([[185, 1320], [895, 1320], [875, 1344], [205, 1344]], float), "#523222")
        c.line(np.array([[185, 1320], [895, 1320]], float), 4.5, "#ffae5c")
        out = GK.over4(out, c.rgba())
        # Glowing white-hot forged katana resting on anvil
        k_layer = draw_katana_prop(li, 540, 1220, scale=1.52, angle=-0.06, kind="wado", drawn=1.0, glint=(t * 2.2) % 1.0, aura_glow=1.25, seed=970)
        out = GK.over4(out, k_layer)
        # Flying golden forge sparks
        p_sp = GK.Part(GK.Rig(540, 1220, 180), None, 972, k=3.5)
        rng = np.random.default_rng(77 + f_rel // 2)
        for _ in range(32):
            sx = rng.uniform(160, 920)
            sy = rng.uniform(540, 1420) - t * rng.uniform(140, 320)
            p_sp.shape(GK.ell(sx, sy, rng.uniform(4, 11), rng.uniform(3, 8), 8), "#ffd875" if rng.random() > 0.4 else "#ff7b29", 0.0)
        st_sp = GK.Stack()
        st_sp.add(p_sp, li)
        return GK.over4(out, st_sp.a)

    if panel == "duel":
        # Young Zoro fierce grit full-bleed + clashing blade flare!
        c = ink.Cel()
        kit.focus_lines(c, 540, 860, 160, 1400, 115, 9, "#ffe9b8", 60 + f_rel, ry=0.8)
        out = GK.over4(out, c.layer() * 0.55)
        z_layer = DON_ZORO.head(
            535, 995, 234, yaw=-0.20 + t * 0.12, pitch=-0.04, roll=0.03,
            expr="bite", light="sun", f=f_rel, young=True, scar=False, bandana=False,
            body="coat", earrings=False, wind=0.6,
        )
        out = GK.over4(out, z_layer)
        k1 = draw_katana_prop(li, 480, 1300, scale=1.38, angle=-0.38 + math.sin(t * 6) * 0.04, kind="wado", drawn=1.0, glint=0.35, aura_glow=1.1, seed=975)
        k2 = draw_katana_prop(li, 600, 1300, scale=1.30, angle=2.55, kind="kitetsu", drawn=1.0, glint=0.65, aura_glow=0.0, seed=976)
        out = GK.over4(out, k1)
        out = GK.over4(out, k2)
        g_fl = np.clip(comp.radial(540, 1295, 240, power=2.2), 0, 1) * 0.65
        return GK.over4(out, np.dstack([g_fl[..., None] * paint.rgb("#fff0a8"), g_fl]))

    # Default 'oath': Tearful young Zoro holding gleaming white Wado Ichimonji full-bleed!
    c = ink.Cel()
    kit.focus_lines(c, 540, 820, 180, 1300, 100, 7, "#fff3cf", 80 + f_rel, ry=0.85)
    out = GK.over4(out, c.layer() * 0.48)
    z_layer = DON_ZORO.head(
        540, 995, 238 + t * 12, yaw=0.14, pitch=0.10, roll=-0.02,
        expr="cry", light="sun", f=f_rel, young=True, scar=False, bandana=False,
        body="coat", earrings=False, wind=0.5, lid=0.74,
    )
    out = GK.over4(out, z_layer)
    k_wado = draw_katana_prop(li, 545, 1320, scale=1.48, angle=-0.20, kind="wado", drawn=1.0, glint=0.20 + t * 0.75, aura_glow=1.35, seed=978)
    return GK.over4(out, k_wado)
