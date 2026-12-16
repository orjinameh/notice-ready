import { loadCaseSource } from "../lib/load-case";
import { extract } from "../lib/savant";

const source = await loadCaseSource("case-001");
if (!source) throw new Error("case-001 not found");

const findings = await extract(source.dir, source.manifest, source.documents);
console.log(
  JSON.stringify({
    documents: findings.documents.length,
    items: findings.items.map((item) => item.id),
  }),
);
