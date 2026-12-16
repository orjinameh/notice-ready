# NoticeReady demo video

`notice-ready-demo.mp4` - 2:57, 1920x1080, 30fps, H.264 High + AAC-LC stereo, `+faststart`
(moov atom first). Plays on an iPad, in Safari, QuickTime, VLC and any editor.

`captions.srt` - the narration as captions. `script.md` - the narration per slide with timings.

## What the video shows

The story: a renewal option's notice deadline is buried in the original lease, an amendment
changes the notice period, another changes the notice address. The app reads the whole
chain, then a deterministic gate decides what may be published - and refuses when it
cannot prove a value.

Scenes: the costly problem, the product, the amendment chain, the five checks, the verified
result, the three refusals, the outputs, closing.

## Accuracy notes

- Not legal advice; NoticeReady is not described as a legal adviser.
- The gate verifies proposed evidence, coverage, precedence and arithmetic. It does not
  guarantee that Savant found every clause - clause recall stays the model's job.
- Precedence is by execution date and can refuse unresolved disagreements for human review.
- Page-level PDF citation verification is not claimed (roadmap).
- Scanned documents are not auto-OCR'd; unreadable documents block the result.
- The portfolio's offline findings are a replay fixture generated from corpus ground truth,
  not a recorded model run.
- No invented features, integrations, customers, revenue or performance statistics.
- The 90-day ICS alarm is a reminder, not the notice deadline.
- The demo cases are fixtures, not customer leases.
- AI proposals and accepted deterministic results are shown as distinct steps.

## How it was made

- App footage: real screenshots of the running Next app (`capture.js`).
- Document and code evidence: excerpts from this repo's own `examples/` and `web/lib/gate.ts`
  (`deck.js`).
- Slides: HTML at 1920x1080, rendered with Playwright (`slides.js`, `deck.js`, `render.js`).
- Edit: one clip per slide with fades, concatenated by ffmpeg (`compose.js`).
- Narration: Kokoro (`af_heart`) reading `narration.json` (`tts.py`), aligned to the slide
  timeline (`align.py`), then muxed over the video.
- The slides were retimed to the generated narration (177s total) rather than speeding up
  the voice.

## Rebuild

Requires Node, ffmpeg, and Python 3.12 for Kokoro (spaCy/thinc have no wheels for 3.14).

```bash
cd demo/render-src
npm install
# with the app running on http://localhost:3000:
npm run capture
npm run render
# one-time TTS env (Python 3.12):
python3.12 -m venv .venv-tts && .venv-tts/bin/pip install kokoro soundfile
.venv-tts/bin/pip install torch --index-url https://download.pytorch.org/whl/cpu
npm run tts
.venv-tts/bin/python align.py
npm run compose
ffmpeg -y -i out/notice-ready-demo.mp4 -i master.wav -map 0:v -map 1:a \
  -c:v copy -c:a aac -b:a 128k -ar 44100 -ac 2 -shortest -movflags +faststart \
  out/notice-ready-demo-narrated.mp4
```

Generated assets (`shots/`, `frames/`, `clips/`, `out/`, `voice/`, `.venv-tts/`) are
gitignored.
