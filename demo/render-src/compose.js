const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "manifest.json"), "utf8"));
const OUT = path.join(__dirname, "out");
const CLIPS = path.join(__dirname, "clips");
fs.mkdirSync(OUT, { recursive: true });
fs.rmSync(CLIPS, { recursive: true, force: true });
fs.mkdirSync(CLIPS, { recursive: true });

const list = [];
for (const [index, slide] of manifest.entries()) {
  const clip = path.join(CLIPS, `${String(index).padStart(2, "0")}.mp4`);
  const fade = Math.min(0.4, slide.duration / 4);
  execFileSync(
    "ffmpeg",
    [
      "-y", "-hide_banner", "-loglevel", "error",
      "-loop", "1", "-framerate", "30", "-t", String(slide.duration),
      "-i", slide.png,
      "-vf",
      `scale=1920:1080,format=yuv420p,fade=t=in:st=0:d=${fade},fade=t=out:st=${(slide.duration - fade).toFixed(2)}:d=${fade}`,
      "-c:v", "libx264", "-preset", "medium", "-crf", "20",
      "-profile:v", "high", "-level", "4.0", "-pix_fmt", "yuv420p", "-r", "30",
      clip,
    ],
    { stdio: ["ignore", "ignore", "inherit"] },
  );
  list.push(`file '${clip}'`);
  console.log(`clip ${index + 1}/${manifest.length}`);
}

fs.writeFileSync(path.join(CLIPS, "list.txt"), list.join("\n") + "\n");

const output = path.join(OUT, "notice-ready-demo.mp4");
execFileSync(
  "ffmpeg",
  [
    "-y", "-hide_banner", "-loglevel", "error",
    "-f", "concat", "-safe", "0", "-i", path.join(CLIPS, "list.txt"),
    "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100",
    "-map", "0:v", "-map", "1:a",
    "-c:v", "copy", "-c:a", "aac", "-b:a", "96k",
    "-shortest", "-movflags", "+faststart",
    output,
  ],
  { stdio: ["ignore", "inherit", "inherit"] },
);
console.log(`wrote ${output}`);
