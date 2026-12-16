"""Generate narration per slide with Kokoro, then check each line fits its slot.

Requires Python 3.12 (spaCy/thinc have no wheels for 3.14) and CPU torch:

    python3 -m venv .venv && .venv/bin/pip install kokoro soundfile
    .venv/bin/pip install torch --index-url https://download.pytorch.org/whl/cpu
    .venv/bin/python tts.py
"""

import json
import os
import sys

import numpy as np
import soundfile as sf
import torch
from kokoro import KPipeline

torch.set_num_threads(1)

SAMPLE_RATE = 24000
VOICE = os.environ.get("KOKORO_VOICE", "af_heart")
SPEED = float(os.environ.get("KOKORO_SPEED", "1.0"))

narration = json.load(open("narration.json"))
manifest = {i: slide["duration"] for i, slide in enumerate(json.load(open("manifest.json")))}

os.makedirs("voice", exist_ok=True)
pipeline = KPipeline(lang_code="a")

total = 0
overruns = []
for entry in narration:
    index = entry["slide"]
    chunks = []
    for _, _, audio in pipeline(entry["text"], voice=VOICE, speed=SPEED):
        chunks.append(audio.numpy() if hasattr(audio, "numpy") else np.asarray(audio))
    samples = np.concatenate(chunks) if chunks else np.zeros(1, dtype=np.float32)
    sf.write(os.path.join("voice", f"{index:02d}.wav"), samples, SAMPLE_RATE)
    seconds = len(samples) / SAMPLE_RATE
    total += seconds
    slot = manifest[index]
    flag = "OVER" if seconds > slot else ""
    if flag:
        overruns.append((index, round(seconds, 2), slot))
    print(f"slide {index:02d}: {seconds:5.2f}s / slot {slot:2d}s {flag}", flush=True)

print(f"\nnarration total {total:.1f}s")
if overruns:
    print("overruns:", overruns)
    sys.exit(1)
