const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = path.join(__dirname, "readme-shots");
fs.mkdirSync(OUT, { recursive: true });

const SHOTS = [
  { name: "home", url: "/" },
  { name: "case-001", url: "/cases/case-001" },
  { name: "case-002", url: "/cases/case-002" },
  { name: "case-003", url: "/cases/case-003" },
  { name: "case-004", url: "/cases/case-004" },
  { name: "portfolio", url: "/cases/portfolio-001", scrollTo: "text=Same address, two different deadlines" },
  { name: "playground", url: "/play" },
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });

  for (const shot of SHOTS) {
    await page.goto(BASE + shot.url, { waitUntil: "networkidle" });
    if (shot.scrollTo) {
      await page.locator(shot.scrollTo).first().scrollIntoViewIfNeeded();
      await page.waitForTimeout(350);
    }
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(OUT, `${shot.name}.png`) });
    console.log("captured", shot.name);
  }

  // GIF frames: the proof mockup's base/amended toggle, captured mid-transition.
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  const mockup = page.locator(".mockup").first();
  const frames = [];
  async function snap(label) {
    const file = path.join(OUT, `gif-${String(frames.length).padStart(2, "0")}-${label}.png`);
    await mockup.screenshot({ path: file });
    frames.push(file);
  }
  await snap("amended");
  await page.getByRole("button", { name: "Base lease" }).click();
  for (let i = 0; i < 3; i++) {
    await page.waitForTimeout(90);
    await snap("to-base");
  }
  await snap("base");
  await page.getByRole("button", { name: "Amended" }).click();
  for (let i = 0; i < 3; i++) {
    await page.waitForTimeout(90);
    await snap("to-amended");
  }
  await snap("amended-2");

  fs.writeFileSync(path.join(OUT, "gif-frames.txt"), frames.join("\n") + "\n");
  console.log(`captured ${frames.length} gif frames`);
  await browser.close();
})();
