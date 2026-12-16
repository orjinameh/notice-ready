"""Lay the per-slide narration onto the slide timeline into one master track."""

import json

import numpy as np
import soundfile as sf

SAMPLE_RATE = 24000
LEAD = 0.35  # seconds after the slide appears

manifest = json.load(open("manifest.json"))
starts = np.cumsum([0] + [slide["duration"] for slide in manifest])

master = np.zeros(int((starts[-1] + 2) * SAMPLE_RATE), dtype=np.float32)
for index, slide in enumerate(manifest):
    wav, _ = sf.read(f"voice/{index:02d}.wav", dtype="float32")
    offset = int((starts[index] + LEAD) * SAMPLE_RATE)
    end = min(len(master), offset + len(wav))
    master[offset:end] += wav[: end - offset]

peak = float(np.abs(master).max())
if peak > 0.95:
    master *= 0.95 / peak

sf.write("master.wav", master, SAMPLE_RATE)
print(f"master.wav: {len(master) / SAMPLE_RATE:.1f}s, peak {float(np.abs(master).max()):.2f}")
