const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const deck = require("./deck");

(async () => {
  const htmlDir = path.join(__dirname, "frames", "html");
  const pngDir = path.join(__dirname, "frames", "png");
  fs.mkdirSync(htmlDir, { recursive: true });
  fs.mkdirSync(pngDir, { recursive: true });

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });

  const manifest = [];
  for (let index = 0; index < deck.length; index++) {
    const slide = deck[index];
    const name = `${String(index).padStart(2, "0")}-${slide.id}`;
    const file = path.join(htmlDir, `${name}.html`);
    fs.writeFileSync(file, slide.html);
    await page.goto(`file://${file}`);
    await page.waitForTimeout(120);
    await page.screenshot({ path: path.join(pngDir, `${name}.png`) });
    manifest.push({ name, png: path.join(pngDir, `${name}.png`), duration: slide.duration });
    console.log(`rendered ${name} (${slide.duration}s)`);
  }

  fs.writeFileSync(path.join(__dirname, "manifest.json"), JSON.stringify(manifest, null, 2));
  const total = manifest.reduce((sum, entry) => sum + entry.duration, 0);
  console.log(`\n${manifest.length} slides, ${total}s before transitions`);
  await browser.close();
})();
