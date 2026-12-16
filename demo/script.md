# NoticeReady demo - narration script and captions

Video: `notice-ready-demo.mp4` (177s, 1920x1080, 30fps, H.264 High + AAC-LC, iPad-compatible).
Captions: `captions.srt`. Generated with Kokoro (`af_heart`), aligned to slides by `align.py`.

| In | Slide | Narration |
| --- | --- | --- |
| 0:00 | 00-problem | A renewal option can be worth millions. |
| 0:04 | 01-deadline-moved | But it is only useful if the notice reaches the right address, through the right method, before the actual deadline. |
| 0:12 | 02-did-your-abstract | And that deadline might not be in the original lease anymore. The deadline changed. Did your lease abstract? |
| 0:19 | 03-app-home | NoticeReady reads the lease and every amendment using SubQ Savant. |
| 0:25 | 04-flow | Then it subjects every proposed result to a deterministic verification gate. The model finds the evidence. Code decides what can be trusted. |
| 0:35 | 05-doc-lease | In this example, the original lease ends June 30, 2029, and requires six months' notice. |
| 0:43 | 06-doc-amendment-1 | A later amendment changes that to twelve months, and updates both notice addresses. |
| 0:50 | 07-doc-amendment-2 | Another amendment concerns parking only. NoticeReady must account for all three documents before accepting the result. |
| 0:59 | 08-checks-intro | NoticeReady does not simply accept an AI-generated answer. It verifies five things. |
| 1:06 | 09-check-1 | One: every quotation is checked against its source. |
| 1:11 | 10-check-2 | Two: every section reference must exist. |
| 1:16 | 11-check-3 | Three: the full document chain must be accounted for. |
| 1:21 | 12-check-4 | Four: precedence is resolved using execution dates. |
| 1:26 | 13-check-5 | Five: deadline arithmetic is recomputed in code. |
| 1:31 | 14-no-evidence | No evidence. No verified date. |
| 1:35 | 15-app-verified | For this case, the gate verifies five items, each with its source. |
| 1:41 | 16-verified-deadline | A June 30, 2028 renewal deadline, replacing the outdated December 30, 2028 calculation. The amendment moved the deadline six months earlier. |
| 1:53 | 17-app-addresses | It also verifies the updated notice addresses and permitted delivery methods. Every accepted item carries its supporting evidence. |
| 2:02 | 18-refusal-intro | And when the evidence does not hold up, NoticeReady refuses. |
| 2:07 | 19-refuse-conflict | Conflicting clauses are flagged. Here, nine months against 180 days, with no precedence clause. |
| 2:16 | 20-refuse-phantom | Quotes that cannot be found are rejected. This sentence is nowhere in the lease. |
| 2:22 | 21-refuse-unreadable | An unreadable amendment blocks publication of the calendar entirely. A refusal is not a crash. It is the system protecting you from a false sense of certainty. |
| 2:33 | 22-files | Verified results are available as human-readable calendars, machine-readable proofs, conflict reports and extraction findings. |
| 2:42 | 23-ics | Verified dates can also be exported to an ICS calendar with a 90-day reminder. |
| 2:49 | 24-closing | NoticeReady. Because a lease deadline should be verified before it becomes a calendar event. |

## Production notes

- Visuals: real screenshots of the running app (`capture.js`), the repo's own lease
  excerpts and gate code (`deck.js`), rendered to 1080p slides and cut with ffmpeg.
- The narration is a local TTS reading of `narration.json`; replace the voice by
  changing `KOKORO_VOICE` and re-running `tts.py`.
- Rebuild: `npm install && npm run capture && npm run render && npm run tts && npm run align && npm run compose`, then mux `master.wav` over the video.
