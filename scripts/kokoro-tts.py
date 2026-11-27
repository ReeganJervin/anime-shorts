"""Kokoro (offline) narration.

Speaks each phrase separately, trims its silence, and joins them with fixed pauses,
so the exact start/end of every phrase is known. Called by scripts/voice.mjs.

usage: python scripts/kokoro-tts.py <job.json>
job.json: { "models": dir, "voice": "bm_george", "lang": "en-gb", "speed": 1.0,
            "phrases": ["..."], "gaps": [seconds after each phrase], "out_wav": path, "out_json": path }
out_json: { "phrases": [[start, end], ...], "duration": seconds }
"""
import json
import re
import os
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

job = json.load(open(sys.argv[1], encoding="utf-8"))
models = job["models"]
for f in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
    if not os.path.exists(os.path.join(models, f)):
        sys.exit(f"Missing {models}/{f}. Run: npm run setup-kokoro")

k = Kokoro(os.path.join(models, "kokoro-v1.0.onnx"), os.path.join(models, "voices-v1.0.bin"))


def trim(x, sr, thresh=0.01, pad=0.03):
    idx = np.where(np.abs(x) > thresh)[0]
    if len(idx) == 0:
        return x
    a = max(0, idx[0] - int(pad * sr))
    b = min(len(x), idx[-1] + int(pad * sr))
    return x[a:b]


IPA = re.compile(r"\[\[(.+?)\]\]")  # exact phonemes from pronunciations.txt:  word = /ipa/


def speak(text):
    lang = job.get("lang", "en-us")
    if not IPA.search(text):
        return k.create(text, voice=job["voice"], speed=job.get("speed", 1.0), lang=lang)
    # mix normal text with exact phonemes: phonemize the plain parts, keep the [[...]] parts as written
    pieces = []
    for i, part in enumerate(IPA.split(text)):
        if i % 2:
            pieces.append(part)
        elif part.strip():
            pieces.append(k.tokenizer.phonemize(part, lang=lang))
    return k.create(" ".join(p.strip() for p in pieces if p.strip()), voice=job["voice"], speed=job.get("speed", 1.0), lang=lang, is_phonemes=True)


parts, spans, t, sr = [], [], 0.0, 24000
for text, gap in zip(job["phrases"], job["gaps"]):
    audio, sr = speak(text)
    audio = trim(np.asarray(audio, dtype=np.float32), sr)
    spans.append([round(t, 3), round(t + len(audio) / sr, 3)])
    parts.append(audio)
    parts.append(np.zeros(int(gap * sr), dtype=np.float32))
    t += len(audio) / sr + gap

full = np.concatenate(parts)
peak = float(np.max(np.abs(full))) or 1.0
full = full * (0.89 / peak)  # normalise to about -1 dB
sf.write(job["out_wav"], full, sr, subtype="PCM_16")
json.dump({"phrases": spans, "duration": round(len(full) / sr, 3)}, open(job["out_json"], "w", encoding="utf-8"))
