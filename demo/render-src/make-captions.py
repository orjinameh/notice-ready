"""Build captions.srt and script.md from the narration and the retimed manifest."""

import json

import soundfile as sf

LEAD = 0.35
TAIL = 0.25

manifest = json.load(open("manifest.json"))
narration = {entry["slide"]: entry["text"] for entry in json.load(open("narration.json"))}
starts = []
clock = 0.0
for slide in manifest:
    starts.append(clock)
    clock += slide["duration"]


def stamp(seconds: float) -> str:
    ms = int(round(seconds * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


cues = []
rows = []
for index, slide in enumerate(manifest):
    wav, rate = sf.read(f"voice/{index:02d}.wav")
    duration = len(wav) / rate
    begin = starts[index] + LEAD
    end = min(begin + duration + TAIL, starts[index] + slide["duration"] + 0.4)
    text = narration.get(index, "")
    cues.append(f"{index + 1}\n{stamp(begin)} --> {stamp(end)}\n{text}\n")
    rows.append(f"| {int(begin // 60)}:{int(begin % 60):02d} | {slide['name']} | {text} |")

open("../captions.srt", "w").write("\n".join(cues))

script = f"""# NoticeReady demo - narration script and captions

Video: `notice-ready-demo.mp4` ({int(clock)}s, 1920x1080, 30fps, H.264 High + AAC-LC, iPad-compatible).
Captions: `captions.srt`. Generated with Kokoro (`af_heart`), aligned to slides by `align.py`.

| In | Slide | Narration |
| --- | --- | --- |
{chr(10).join(rows)}

## Production notes

- Visuals: real screenshots of the running app (`capture.js`), the repo's own lease
  excerpts and gate code (`deck.js`), rendered to 1080p slides and cut with ffmpeg.
- The narration is a local TTS reading of `narration.json`; replace the voice by
  changing `KOKORO_VOICE` and re-running `tts.py`.
- Rebuild: `npm install && npm run capture && npm run render && npm run tts && npm run align && npm run compose`, then mux `master.wav` over the video.
"""
open("../script.md", "w").write(script)
print(f"wrote captions.srt ({len(cues)} cues) and script.md ({clock:.0f}s)")
