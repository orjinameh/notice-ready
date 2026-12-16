const fs = require("fs");
const path = require("path");

const SHOTS = path.join(__dirname, "shots");

function img(name) {
  const data = fs.readFileSync(path.join(SHOTS, `${name}.png`)).toString("base64");
  return `data:image/png;base64,${data}`;
}

const CSS = `
  * { box-sizing: border-box; }
  html, body { margin: 0; width: 1920px; height: 1080px; overflow: hidden; }
  body { background: #0d1319; color: #f2efe9; font-family: ui-sans-serif, system-ui, "Segoe UI", Helvetica, Arial, sans-serif; }
  .frame { position: relative; width: 1920px; height: 1080px; display: flex; flex-direction: column; padding: 60px 96px 0; }
  header { display: flex; justify-content: space-between; align-items: center; flex: none; }
  .wordmark { font-size: 24px; font-weight: 700; letter-spacing: -0.01em; display: flex; align-items: center; gap: 14px; }
  .wordmark::before { content: ""; width: 28px; height: 28px; border: 2px solid #46b98a; border-radius: 8px; }
  .scene { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 17px; color: #8fa0ad; text-transform: uppercase; letter-spacing: 0.16em; }
  .content { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; }
  .caption { flex: none; min-height: 110px; display: flex; align-items: center; justify-content: center; padding: 8px 140px 64px; font-size: 33px; line-height: 1.35; color: #c6ced4; text-align: center; }
  .caption b { color: #ffffff; font-weight: 600; }
  .caption .amber { color: #e3a33b; }
  .caption .green { color: #46b98a; }

  h1.hero { font-size: 104px; line-height: 1.04; letter-spacing: -0.03em; margin: 0; max-width: 1500px; font-weight: 650; }
  h1.hero .thin { color: #8fa0ad; font-weight: 400; }
  .kicker { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 20px; letter-spacing: 0.18em; text-transform: uppercase; color: #46b98a; margin-bottom: 28px; }
  .hero-wrap { max-width: 1560px; }

  .app-frame { border-radius: 16px; overflow: hidden; border: 1px solid rgba(255,255,255,0.14); box-shadow: 0 40px 90px rgba(0,0,0,0.55); background: #f7f5f0; }
  .app-frame img { display: block; width: 1920px; }

  .paper { width: 1520px; background: #f7f4ee; color: #23211d; border-radius: 12px; box-shadow: 0 40px 90px rgba(0,0,0,0.5); overflow: hidden; }
  .paper-head { display: flex; justify-content: space-between; padding: 22px 40px; border-bottom: 1px solid #ddd6c9; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 19px; color: #6b665e; }
  .paper-body { padding: 36px 44px 44px; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 25px; line-height: 1.6; }
  .paper-body p { margin: 0 0 22px; }
  .paper-body p:last-child { margin-bottom: 0; }
  .paper-body .sec { color: #8a7f6d; font-size: 19px; letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: 8px; }
  mark { background: #f6e3b8; color: inherit; padding: 1px 6px; border-radius: 5px; }
  mark.green { background: #cfe9dc; }
  mark.red { background: #f3cfcf; }
  .doc-note { margin-top: 26px; font-size: 24px; color: #c6ced4; display: flex; gap: 14px; align-items: center; }
  .doc-note .chip { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 18px; padding: 6px 14px; border-radius: 999px; background: rgba(70,185,138,0.14); color: #46b98a; border: 1px solid rgba(70,185,138,0.4); }

  .checks { width: 1480px; display: flex; flex-direction: column; gap: 16px; }
  .check { display: flex; align-items: center; gap: 28px; padding: 24px 32px; border-radius: 14px; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); }
  .check .num { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 22px; width: 56px; height: 56px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 1px solid rgba(255,255,255,0.2); color: #8fa0ad; flex: none; }
  .check h3 { margin: 0 0 4px; font-size: 30px; letter-spacing: -0.01em; }
  .check p { margin: 0; font-size: 22px; color: #9aa7b1; }
  .check .state { margin-left: auto; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 19px; color: #6d7a85; }
  .check.done { border-color: rgba(70,185,138,0.35); background: rgba(70,185,138,0.07); }
  .check.done .num { border-color: #46b98a; color: #46b98a; }
  .check.done .state { color: #46b98a; }
  .check.active { border-color: rgba(227,163,59,0.65); background: rgba(227,163,59,0.08); }
  .check.active .num { border-color: #e3a33b; color: #e3a33b; }
  .check.active .state { color: #e3a33b; }
  .check.active h3 { color: #ffffff; }

  .code { margin-top: 22px; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 20px; color: #9fb4a8; background: #0a1014; border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; padding: 18px 24px; }
  .code .file { color: #6d7a85; }

  .compare { display: flex; align-items: center; gap: 60px; }
  .read { display: flex; flex-direction: column; gap: 10px; padding: 40px 48px; border-radius: 16px; border: 1px solid rgba(255,255,255,0.12); min-width: 520px; }
  .read .label { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 19px; text-transform: uppercase; letter-spacing: 0.12em; color: #8fa0ad; }
  .read .date { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 84px; font-weight: 600; letter-spacing: -0.03em; }
  .read .why { font-size: 22px; color: #9aa7b1; }
  .read.old { opacity: 0.7; }
  .read.old .date { text-decoration: line-through; text-decoration-color: #e3a33b; text-decoration-thickness: 5px; }
  .read.new { border-color: rgba(70,185,138,0.5); background: rgba(70,185,138,0.07); }
  .read.new .date { color: #46b98a; }
  .arrow { font-size: 64px; color: #6d7a85; }

  .flow { display: flex; align-items: center; gap: 22px; }
  .node { padding: 28px 34px; border-radius: 14px; border: 1px solid rgba(255,255,255,0.16); font-size: 30px; background: rgba(255,255,255,0.03); }
  .node.accent { border-color: rgba(227,163,59,0.6); color: #e3a33b; }
  .node.green { border-color: rgba(70,185,138,0.6); color: #46b98a; }
  .flow .arrow { font-size: 40px; }
  .flow-sub { margin-top: 40px; font-size: 30px; color: #9aa7b1; text-align: center; }
  .flow-wrap { display: flex; flex-direction: column; align-items: center; }

  .files { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; width: 1300px; }
  .file { padding: 26px 30px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.03); }
  .file code { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 26px; color: #46b98a; }
  .file p { margin: 8px 0 0; font-size: 21px; color: #9aa7b1; }

  .code-card { width: 1280px; background: #0a1014; border: 1px solid rgba(255,255,255,0.12); border-radius: 14px; padding: 30px 36px; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 23px; line-height: 1.55; color: #b9c7bf; }
  .code-card .dim { color: #6d7a85; }
  .code-card .warm { color: #e3a33b; }
  .code-card .grn { color: #46b98a; }

  .closing { text-align: center; }
  .closing .logo { font-size: 120px; font-weight: 700; letter-spacing: -0.03em; margin: 0; }
  .closing .logo::before { content: ""; display: inline-block; width: 84px; height: 84px; border: 5px solid #46b98a; border-radius: 22px; margin-right: 34px; vertical-align: 6px; }
  .closing .tag { margin: 28px 0 0; font-size: 38px; color: #c6ced4; }
  .closing .repo { margin-top: 40px; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 24px; color: #8fa0ad; }
`;

function page(scene, content, caption) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>
  <div class="frame">
    <header><span class="wordmark">NoticeReady</span><span class="scene">${scene}</span></header>
    <div class="content">${content}</div>
    <footer class="caption">${caption}</footer>
  </div>
  </body></html>`;
}

function titleSlide(scene, kicker, title, caption) {
  return page(scene, `<div class="hero-wrap"><div class="kicker">${kicker}</div><h1 class="hero">${title}</h1></div>`, caption);
}

function appSlide(scene, shot, caption, crop) {
  const [top, height] = crop ?? [0, 1080];
  return page(
    scene,
    `<div class="app-frame" style="height:${height}px"><img src="${img(shot)}" style="margin-top:-${top}px" alt=""></div>`,
    caption,
  );
}

function docSlide(scene, file, section, body, caption, note) {
  return page(
    scene,
    `<div><div class="paper">
      <div class="paper-head"><span>${file}</span><span>${section}</span></div>
      <div class="paper-body">${body}</div>
    </div>${note ? `<div class="doc-note">${note}</div>` : ""}</div>`,
    caption,
  );
}

const CHECKS = [
  ["Quote verification", "Does the cited text actually appear in the document?", "quoteIn(quote, document)"],
  ["Section verification", "Does the cited section exist?", "sectionIn(section, document)"],
  ["Document coverage", "Has every document been accounted for?", "path: not accounted for in the findings"],
  ["Precedence", "Is the governing source the latest executed one? Do the newest sources agree?", "latestExecuted(sources, executed)"],
  ["Arithmetic", "Does the proposed date equal the anchor minus the quoted lead time?", "subtract(anchorDate, winning.value, winning.unit)"],
];

function checksSlide(active, caption) {
  const rows = CHECKS.map(([name, question], index) => {
    const state = index < active ? "done" : index === active ? "active" : "";
    const status = index < active ? "passed" : index === active ? "checking" : "waiting";
    return `<div class="check ${state}">
      <span class="num">${index + 1}</span>
      <div><h3>${name}</h3><p>${question}</p></div>
      <span class="state">${status}</span>
    </div>`;
  }).join("");
  return page(
    "04 · the verification gate",
    `<div class="checks">${rows}<div class="code"><span class="file">web/lib/gate.ts</span> &middot; ${CHECKS[active][2]}</div></div>`,
    caption,
  );
}

module.exports = { CSS, page, titleSlide, appSlide, docSlide, checksSlide, CHECKS };
