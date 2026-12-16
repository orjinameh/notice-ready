import fs from "node:fs";
import path from "node:path";

const examples = path.resolve(import.meta.dirname, "..", "..", "examples");
const target = path.resolve(import.meta.dirname, "..", "data", "cases");

if (!fs.existsSync(examples)) {
  console.log(`no examples directory at ${examples}; leaving data/cases unchanged`);
  process.exit(0);
}

fs.rmSync(target, { recursive: true, force: true });
fs.mkdirSync(target, { recursive: true });

for (const entry of fs.readdirSync(examples, { withFileTypes: true })) {
  if (!entry.isDirectory() || !entry.name.startsWith("case-")) continue;
  const destination = path.join(target, entry.name);
  fs.cpSync(path.join(examples, entry.name), destination, { recursive: true });
  fs.rmSync(path.join(destination, "out"), { recursive: true, force: true });
}

console.log(`synced cases to ${target}`);
