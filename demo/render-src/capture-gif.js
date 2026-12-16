const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

(async () => {
  const OUT = path.join(__dirname, "readme-shots", "gif2x");
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
  const mockup = page.locator(".mockup").first();
  const frames = [];
  async function snap(label) {
    const file = path.join(OUT, `${String(frames.length).padStart(2, "0")}-${label}.png`);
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
  fs.writeFileSync(path.join(OUT, "frames.txt"), frames.join("\n") + "\n");
  console.log(`${frames.length} frames at 2x`);
  await browser.close();
})();
