"""
Bootstrap ChetasLua/don-film's pure-code PyCairo + OpenCV + Numba anime engine at 1080x1920 @ 30fps.
"""
import os
import sys

DON_DIR = r"C:\Users\reega\.gemini\antigravity\brain\ecb42ddb-098b-4cd1-80f1-73aa0732de96\scratch\don-film"
if DON_DIR not in sys.path:
    sys.path.insert(0, DON_DIR)

import op  # noqa: E402

# Configure vertical Shorts resolution cleanly BEFORE importing op submodules
W, H, FPS = 1080, 1920, 30
op.W = W
op.H = H
op.FPS = FPS

from op import comp, hands as HD, head3, ink, kit, paint  # noqa: E402
from chars import gang_kit as GK, swkit as SW, usopp as DON_USOPP, zoro as DON_ZORO  # noqa: E402
from chars.zoro import OHead, jaw_cast  # noqa: E402

__all__ = [
    "DON_DIR",
    "W",
    "H",
    "FPS",
    "op",
    "paint",
    "ink",
    "kit",
    "comp",
    "head3",
    "HD",
    "GK",
    "SW",
    "OHead",
    "jaw_cast",
    "DON_USOPP",
    "DON_ZORO",
]
