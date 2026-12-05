"""
Gouache-painted 1080x1920 vertical backdrops (with overscan caching) built via don-film's paint + ink + comp engine:
  - Pawn Shop Interior (warm timber shelves with relic silhouettes, rain-streaked window, mahogany counter, lanterns)
  - Rainy Street Exterior (tiled roof, swinging 質 ANIME PAWN SHOP sign, glowing transom door)
  - Enies Lobby Battle Sky & Stormy Sea (golden battle sunset/storm rays + churning teal waves + Tower of Law parapet)
"""
import math
import os
import cv2
import numpy as np

from .engine import W, H, comp, ink, kit, paint, GK

OW, OH = 1260, 2160
CACHE_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "cache", "pawn_don")
os.makedirs(CACHE_DIR, exist_ok=True)
f32 = paint.f32


def cached(name: str, fn):
    p = os.path.join(CACHE_DIR, f"{name}.npy")
    if not os.path.exists(p):
        arr = np.clip(fn(), 0, 4).astype(np.float16)
        tmp = f"{p}.{os.getpid()}.npy"
        np.save(tmp, arr)
        os.replace(tmp, p)
    return np.load(p, mmap_mode="r")


def view(plate, dx: float = 0.0, dy: float = 0.0, zoom: float = 1.0, rot: float = 0.0):
    border = cv2.BORDER_REFLECT_101 if plate.shape[2] == 3 else cv2.BORDER_CONSTANT
    return comp.cam2d(np.asarray(plate, f32), OW / 2 + dx, OH / 2 + dy, zoom, rot, border=border)


def painted_gouache(g, seed=1, sizes=(34, 16, 8), angle=None, density=1.0, **kw):
    return paint.mottle(paint.repaint(g, sizes, seed, angle, density=density, **kw), 0.016, seed + 3)


def _overscan_flare(base, cx: float, cy: float, r: float, col: str, amt: float = 0.35, streak: float = 0.0):
    h, w = base.shape[:2]
    g = comp.radial(cx, cy, r, power=2.2, h=h, w=w) + 0.45 * comp.radial(cx, cy, r * 0.3, power=1.5, h=h, w=w)
    if streak > 0:
        x, y = paint.grid(h, w)
        g = g + streak * np.exp(-np.abs(y - cy) / (r * 0.015)) * np.exp(-np.abs(x - cx) / (r * 1.5))
    return base + np.clip(g, 0, 2)[..., None] * paint.rgb(col) * amt


def _make_shop_bg():
    c = ink.Cel(OW, OH, ss=1)
    # Warm dark timber wall gradient
    wall = np.array([[0, 0], [OW, 0], [OW, OH], [0, OH]], float)
    c.fill(wall, "#1d1310")

    # Vertical wood paneling slats + horizontal shelf tiers
    for x in range(0, OW, 105):
        col = "#241713" if (x // 105) % 2 == 0 else "#1a110e"
        c.fill(np.array([[x, 0], [x + 102, 0], [x + 102, OH], [x, OH]], float), col)
        c.line(np.array([[x, 0], [x, OH]], float), 3.0, "#100907")

    # Rainy arched/mullioned street window on left-mid wall
    wx, wy, ww, wh = 90, 260, 320, 620
    c.fill(np.array([[wx, wy], [wx + ww, wy], [wx + ww, wy + wh], [wx, wy + wh]], float), "#142640")
    c.fill(np.array([[wx + 18, wy + 18], [wx + ww - 18, wy + 18], [wx + ww - 18, wy + wh - 18], [wx + 18, wy + wh - 18]], float), "#24436b")
    for rx in (wx + ww // 2,):
        c.line(np.array([[rx, wy], [rx, wy + wh]], float), 14.0, "#120a08")
    for ry in (wy + 205, wy + 410):
        c.line(np.array([[wx, ry], [wx + ww, ry]], float), 14.0, "#120a08")
    c.line(np.array([[wx, wy], [wx + ww, wy], [wx + ww, wy + wh], [wx, wy + wh], [wx, wy]], float), 18.0, "#120a08")

    # Right & center display shelving loaded with antique One Piece/anime curios
    sx0, sx1 = 460, 1210
    for sy in (420, 740, 1060):
        # Shelf plank + deep cast under-shadow
        c.fill(np.array([[sx0, sy], [sx1, sy], [sx1, sy + 26], [sx0, sy + 26]], float), "#3e2416")
        c.fill(np.array([[sx0, sy + 26], [sx1, sy + 26], [sx1, sy + 52], [sx0, sy + 52]], float), "#110a08", 0.72)
        c.line(np.array([[sx0, sy], [sx1, sy]], float), 4.0, "#5c3924")

    # Props resting on upper shelves: crimson katana (Ep 1!), glowing goblet (Ep 2!), scrolls, skull, orbs
    # Crimson Katana on upper shelf (y=420)
    c.line(np.array([[530, 385], [840, 355]], float), 14.0, "#7c151c")
    c.line(np.array([[840, 355], [960, 344]], float), 12.0, "#f2ede0")
    c.fill(GK.ell(840, 355, 10, 22, 16), "#d9af4f")
    # Azure goblet beside katana
    c.fill(np.array([[1040, 418], [1072, 418], [1062, 376], [1095, 336], [1017, 336], [1050, 376]], float), "#d9af4f")
    c.fill(GK.ell(1056, 332, 24, 14, 14), "#32b4ff")
    # Middle shelf (y=740): leather tomes, violet crystal ball, brass balance scale
    for bx, bw, bh, bcol in ((520, 44, 130, "#631e24"), (568, 40, 118, "#22463a"), (612, 48, 138, "#3e2b1d"), (664, 38, 124, "#283254")):
        c.fill(np.array([[bx, 740 - bh], [bx + bw, 740 - bh], [bx + bw, 740], [bx, 740]], float), bcol)
        c.line(np.array([[bx, 740 - bh], [bx, 740]], float), 3.0, "#0e0807")
    c.fill(GK.ell(860, 682, 46, 46, 20), "#7b40f5")
    c.fill(GK.ell(846, 668, 14, 10, 12, rot=-0.5), "#dfbaff")
    c.fill(np.array([[826, 725], [894, 725], [880, 740], [840, 740]], float), "#cfa244")
    # Ceramic jars
    c.fill(GK.ell(1045, 678, 42, 62, 18), "#2c4c57")
    c.fill(np.array([[1022, 616], [1068, 616], [1060, 635], [1030, 635]], float), "#213a44")

    # Apply subtle painterly brush pass over the interior plate
    rgb_arr = c.rgba()[..., :3]
    p = painted_gouache(rgb_arr, seed=11, sizes=(36, 16, 7), density=0.8)

    # Warm radial lantern pool + cool window moonlight contrast
    p = _overscan_flare(p, 250, 560, 420, "#4c88d8", amt=0.32)
    p = _overscan_flare(p, 640, 320, 540, "#ffb25c", amt=0.45, streak=0.35)
    p = _overscan_flare(p, 1056, 332, 140, "#38baff", amt=0.32)
    p = _overscan_flare(p, 860, 682, 160, "#8f5bff", amt=0.28)
    return p


def _make_counter_fg():
    """Separate mahogany counter plate so characters sit cleanly behind it and props rest on top."""
    c = ink.Cel(OW, OH, ss=1)
    y_top = 1360
    # Dark emerald appraisal felt + beveled mahogany ledge
    c.fill(np.array([[0, y_top], [OW, y_top], [OW, y_top + 68], [0, y_top + 68]], float), "#593019")
    c.fill(np.array([[220, y_top + 10], [OW - 180, y_top + 10], [OW - 160, y_top + 52], [200, y_top + 52]], float), "#143526")
    # Brass front trim rail
    c.fill(np.array([[0, y_top + 68], [OW, y_top + 68], [OW, y_top + 88], [0, y_top + 88]], float), "#d1a345")
    # Lower paneled wood front
    c.fill(np.array([[0, y_top + 88], [OW, y_top + 88], [OW, OH], [0, OH]], float), "#2c160c")
    for px in range(70, OW - 60, 280):
        c.line(np.array([[px, y_top + 120], [px + 220, y_top + 120], [px + 220, OH - 60], [px, OH - 60], [px, y_top + 120]], float), 5.0, "#140905")
    c.line(np.array([[0, y_top], [OW, y_top]], float), 5.0, "#120906")
    return c.rgba()


def _make_enies_sky_bg():
    """Epic golden-crimson Enies Lobby sky & churning storm sea in don-film c3/sea gouache style."""
    x, y = paint.grid(OH, OW)
    cx, cy = OW / 2, OH * 0.40
    ang = np.arctan2(y - cy, x - cx)
    dist = np.hypot(x - cx, (y - cy) * 1.15) / 760.0
    ray = paint.smooth(-0.25, 0.25, np.sin(ang * 22 + 0.5 * np.sin(ang * 3)))
    c1 = paint.ramp(dist, [(0, "#fff4c6"), (0.35, "#f7cb5e"), (0.78, "#cf7a24"), (1.4, "#612516")])
    c2 = paint.ramp(dist, [(0, "#ffefc0"), (0.35, "#eba93a"), (0.78, "#ab561b"), (1.4, "#421614")])
    sky = paint.mix(c1, c2, ray[..., None])

    # Stormy churning turquoise ocean below horizon
    hz = OH * 0.62
    t_sea = np.clip((y - hz) / (OH - hz), 0, 1)
    sea = paint.ramp(t_sea, [(0, "#75bfb8"), (0.3, "#2b7e8a"), (1.0, "#0f2e42")])
    gleam = paint.smooth(0.15, 1.1, paint.fbm(OH, OW, (14, 5), (1, 0.5), seed=9)) * np.exp(-((x - cx) / 380.0) ** 2)
    sea = sea + gleam[..., None] * paint.rgb("#ffe69a") * 0.55
    g = paint.mix(sky, sea, paint.smooth(hz - 4, hz + 4, y)[..., None])
    brush_ang = np.where(y > hz, 0.0, ang + 0.05 * paint.fbm(OH, OW, (140, 50), (1, 0.5), seed=4))
    p = g * 0.4 + painted_gouache(g, seed=21, sizes=(44, 20, 9), angle=brush_ang, bristle=0.06) * 0.6

    # Paint Tower of Law stone parapet & distant World Government courthouse flag silhouette
    c = ink.Cel(OW, OH, ss=1)
    # Left Tower of Law battlement silhouette
    c.fill(np.array([[0, hz + 120], [360, hz + 80], [410, hz + 340], [410, OH], [0, OH]], float), "#1b1d28")
    # Distant Courthouse & WG flag at right horizon
    c.fill(np.array([[760, hz + 10], [1180, hz + 10], [1180, hz + 160], [760, hz + 160]], float), "#2a2b36")
    c.line(np.array([[930, hz + 10], [930, hz - 210]], float), 7.0, "#1b1c24")
    c.fill(np.array([[934, hz - 205], [1120, hz - 190], [1100, hz - 95], [934, hz - 105]], float), "#eee8da")
    # WG 5-circle emblem on flag
    for fx, fy in ((1020, hz - 150), (982, hz - 150), (1058, hz - 150), (1020, hz - 178), (1020, hz - 122)):
        c.fill(GK.ell(fx, fy, 11, 11, 14), "#1b1c24")
        c.fill(GK.ell(fx, fy, 5, 5, 10), "#eee8da")
    layer = c.rgba()
    return comp.over(p, layer)


def _make_loguetown_bg():
    """Episode 1 flashback: dramatic Loguetown storm-lit weapon shop & barrel counter (1260x2160 overscan)."""
    y, x = np.mgrid[0:OH, 0:OW].astype(f32)
    t = y / OH
    sky = paint.ramp(t, [(0.0, "#101628"), (0.35, "#232a46"), (0.72, "#3a1e2b"), (1.0, "#140b14")])
    streak = paint.fbm(OH, OW, (18, 9), (1, 0.5), seed=51)
    sky = np.clip(sky * (0.86 + 0.24 * streak[..., None]), 0, 1)
    p = sky * 0.4 + painted_gouache(sky, seed=52, sizes=(44, 20, 8), angle=np.full((OH, OW), -0.35, f32), bristle=0.06) * 0.6

    c = ink.Cel(OW, OH, ss=1)
    # Dark cedar eaves + wooden barrel rack + crimson shop lanterns
    c.fill(np.array([[0, 1340], [OW, 1290], [OW, OH], [0, OH]], float), "#1b1416")
    c.fill(np.array([[0, 0], [OW, 0], [OW, 240], [0, 290]], float), "#141016")
    for lx in (230, 1020):
        c.line(np.array([[lx, 0], [lx, 420]], float), 5.0, "#120c10")
        c.fill(GK.ell(lx, 470, 56, 76, 18), "#8f221d")
        c.fill(GK.ell(lx, 470, 34, 54, 16), "#e87838")
    p = comp.over(p, c.rgba())
    p = _overscan_flare(p, 630, 760, 520, "#ff5c42", amt=0.28)
    return _overscan_flare(p, 230, 470, 260, "#ffa85c", amt=0.32)


def _make_dojo_bg():
    """Episode 2 flashback: Shimotsuki forge embers & sunlit bamboo dojo shoji (1260x2160 overscan)."""
    y, x = np.mgrid[0:OH, 0:OW].astype(f32)
    t = y / OH
    sky = paint.ramp(t, [(0.0, "#1d273b"), (0.38, "#3e485c"), (0.70, "#b86b35"), (1.0, "#381c14")])
    glow = np.exp(-(((x - 630) / 480.0) ** 2 + ((y - 1250) / 520.0) ** 2))
    sky = np.clip(sky + glow[..., None] * paint.rgb("#ff9a3c") * 0.45, 0, 1)
    p = sky * 0.4 + painted_gouache(sky, seed=63, sizes=(42, 18, 8), angle=np.full((OH, OW), -0.12, f32), bristle=0.06) * 0.6

    c = ink.Cel(OW, OH, ss=1)
    # Dojo shoji lattice beams & tatami floor horizon
    for bx in (95, 1140):
        c.fill(np.array([[bx, 0], [bx + 36, 0], [bx + 36, OH], [bx, OH]], float), "#1e1612")
    c.fill(np.array([[0, 1460], [OW, 1460], [OW, OH], [0, OH]], float), "#261b14")
    c.fill(np.array([[0, 1445], [OW, 1445], [OW, 1465], [0, 1465]], float), "#735432")
    p = comp.over(p, c.rgba())
    return _overscan_flare(p, 630, 1280, 480, "#ffb85c", amt=0.36)


def get_shop_bg():
    return cached("shop_bg_v1", _make_shop_bg)


def get_counter_fg():
    return cached("counter_fg_v1", _make_counter_fg)


def get_enies_bg():
    return cached("enies_bg_v1", _make_enies_sky_bg)


def get_loguetown_bg():
    return cached("loguetown_bg_v1", _make_loguetown_bg)


def get_dojo_bg():
    return cached("dojo_bg_v1", _make_dojo_bg)
