"""Synthesises the ASMR sounds for the Anime Kitchen test shot.

    python scripts/food-test-sfx.py

Writes public/sfx/food-test/{steam-bed,butter-plop,sizzle,sprinkle}.wav (48 kHz stereo).
"""
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter

SR = 48000
OUT = Path(__file__).resolve().parent.parent / "public" / "sfx" / "food-test"
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7)


def band(x, lo, hi, order=2):
    b, a = butter(order, [lo / (SR / 2), hi / (SR / 2)], btype="band")
    return lfilter(b, a, x)


def low(x, f, order=2):
    b, a = butter(order, f / (SR / 2), btype="low")
    return lfilter(b, a, x)


def high(x, f, order=2):
    b, a = butter(order, f / (SR / 2), btype="high")
    return lfilter(b, a, x)


def pink(n):
    w = rng.standard_normal(n)
    f = np.fft.rfft(w)
    k = np.arange(len(f))
    k[0] = 1
    return np.fft.irfft(f / np.sqrt(k), n)


def save(name, mono_l, mono_r=None, peak=0.8):
    r = mono_l if mono_r is None else mono_r
    st = np.stack([mono_l, r], axis=1)
    st = st / (np.max(np.abs(st)) + 1e-9) * peak
    wavfile.write(OUT / f"{name}.wav", SR, (st * 32767).astype(np.int16))
    print("wrote", OUT / f"{name}.wav")


def env(n, attack, release):
    e = np.ones(n)
    a = int(attack * SR)
    r = int(release * SR)
    if a:
        e[:a] = np.linspace(0, 1, a)
    if r:
        e[-r:] *= np.linspace(1, 0, r)
    return e


# --- steam bed: soft airy hiss that breathes, 10.5 s ---
n = int(10.5 * SR)
t = np.arange(n) / SR
breath = 0.75 + 0.25 * np.sin(2 * np.pi * 0.23 * t) * np.sin(2 * np.pi * 0.11 * t + 1)
l = band(pink(n), 2500, 9000) * breath
r = band(pink(n), 2400, 8800) * breath
puff = 1 + 1.6 * np.exp(-np.clip(t - 2.72, 0, None) * 1.4) * (t > 2.72)
save("steam-bed", l * puff * env(n, 1.2, 0.8), r * puff * env(n, 1.2, 0.8), peak=0.35)

# --- butter plop: soft wet landing ---
n = int(0.6 * SR)
t = np.arange(n) / SR
thump = np.sin(2 * np.pi * (140 * t - 60 * t * t * 3)) * np.exp(-t * 26)
squelch = low(rng.standard_normal(n), 900) * np.exp(-t * 18) * 0.5
save("butter-plop", thump + squelch, peak=0.7)

# --- sizzle: butter crackle on hot potato, 5 s, fading ---
n = int(5.0 * SR)
t = np.arange(n) / SR
bed = band(rng.standard_normal(n), 3500, 11000) * (np.exp(-t * 0.55)) * 0.35
clicks = np.zeros(n)
rate = 70 * np.exp(-t * 0.6) + 8
for i in range(n):
    if rng.random() < rate[i] / SR:
        L = int(SR * (0.001 + rng.random() * 0.004))
        if i + L < n:
            clicks[i : i + L] += rng.standard_normal(L) * np.exp(-np.arange(L) / (L / 4)) * (0.4 + rng.random())
clicks = high(clicks, 1800)
save("sizzle", bed + clicks * 0.9 * np.exp(-t * 0.45), bed * 0.95 + np.roll(clicks, 37) * 0.85 * np.exp(-t * 0.45), peak=0.6)

# --- sprinkle: salt + chives raining onto the potato ---
n = int(1.3 * SR)
t = np.arange(n) / SR
ticks = np.zeros(n)
for i in range(n):
    if rng.random() < (90 * np.exp(-((t[i] - 0.35) ** 2) / 0.06)) / SR:
        L = int(SR * 0.002)
        if i + L < n:
            ticks[i : i + L] += rng.standard_normal(L) * np.exp(-np.arange(L) / (L / 5))
ticks = band(ticks, 2500, 12000)
save("sprinkle", ticks, np.roll(ticks, 61), peak=0.5)
