const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const frames = fs.readFileSync(path.join(__dirname, "readme-shots", "gif2x", "frames.txt"), "utf8").trim().split("\n");
const holds = [4, 1, 1, 1, 5, 1, 1, 1, 4];
const seqDir = path.join(__dirname, "readme-shots", "gif2x", "seq");
fs.rmSync(seqDir, { recursive: true, force: true });
fs.mkdirSync(seqDir, { recursive: true });

let count = 0;
frames.forEach((frame, index) => {
  for (let repeat = 0; repeat < holds[index]; repeat++) {
    fs.copyFileSync(frame, path.join(seqDir, `${String(count++).padStart(3, "0")}.png`));
  }
});

const output = path.join(__dirname, "..", "..", "docs", "screens", "proof-toggle.gif");
execFileSync(
  "ffmpeg",
  [
    "-y", "-hide_banner", "-loglevel", "error",
    "-framerate", "6",
    "-i", path.join(seqDir, "%03d.png"),
    "-vf", "split[s0][s1];[s0]palettegen=stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3",
    "-loop", "0",
    output,
  ],
  { stdio: "inherit" },
);
console.log(`wrote ${output} (${count} frames)`);
