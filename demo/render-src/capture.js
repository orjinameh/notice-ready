const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const OUT = path.join(__dirname, "shots");
fs.mkdirSync(OUT, { recursive: true });

const SHOTS = [
  { name: "home-top", url: "/" },
  { name: "home-cases", url: "/", scrollTo: "text=Examples you can open" },
  { name: "case-001-top", url: "/cases/case-001" },
  { name: "case-001-verified", url: "/cases/case-001", scrollTo: "text=What we could prove" },
  { name: "case-001-ledger", url: "/cases/case-001", scrollTo: "text=Every document, accounted for" },
  { name: "case-002-top", url: "/cases/case-002" },
  { name: "case-003-top", url: "/cases/case-003" },
  { name: "case-004-top", url: "/cases/case-004" },
  { name: "portfolio-top", url: "/cases/portfolio-001" },
  { name: "portfolio-dupes", url: "/cases/portfolio-001", scrollTo: "text=Same address, two different deadlines" },
  { name: "play-top", url: "/play" },
  { name: "play-upload", url: "/play", scrollTo: "text=Use your own lease" },
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  for (const shot of SHOTS) {
    await page.goto(BASE + shot.url, { waitUntil: "networkidle" });
    if (shot.scrollTo) {
      await page.locator(shot.scrollTo).first().scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
    }
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, `${shot.name}.png`) });
    console.log("captured", shot.name);
  }
  await browser.close();
})();
