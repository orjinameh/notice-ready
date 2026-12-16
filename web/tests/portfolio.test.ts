import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { runGate } from "../lib/gate";
import { loadPortfolio } from "../lib/load-case";
import { duplicatePremises } from "../lib/portfolio";

const groundTruthPath = path.join(process.cwd(), "data", "portfolio", "ground-truth.json");
const generated = fs.existsSync(groundTruthPath);
const input = generated ? await loadPortfolio() : null;
const result = input ? runGate(input) : null;

interface LeaseTruth {
  id: string;
  premises: string;
  noticeDeadline: string;
  conflict: boolean;
  needle: boolean;
}

describe.skipIf(!generated)("portfolio", () => {
  const truth = JSON.parse(fs.readFileSync(groundTruthPath, "utf8")) as { leases: LeaseTruth[] };

  it("accounts for every document", () => {
    expect(result!.coverageIssues).toEqual([]);
    expect(result!.documents).toHaveLength(input!.manifest.documents.length);
  });

  it("refuses exactly the leases whose notice sources conflict", () => {
    expect(result!.exitCode).toBe(2);
    const conflicts = truth.leases.filter((lease) => lease.conflict);
    expect(conflicts.length).toBeGreaterThan(0);
    const refused = new Set(result!.refusals.map((refusal) => refusal.itemId.split("/")[0]));
    for (const lease of conflicts) expect(refused.has(lease.id)).toBe(true);
    for (const refusal of result!.refusals) expect(refusal.kind).toBe("conflict");
  });

  it("resolves every needle to the amended deadline", () => {
    const needles = truth.leases.filter((lease) => lease.needle);
    expect(needles.length).toBeGreaterThan(0);
    for (const lease of needles) {
      const item = result!.verified.find((entry) => entry.itemId === `${lease.id}/renewal`);
      expect(item?.value).toBe(lease.noticeDeadline);
    }
  });

  it("detects the same premises leased with different deadlines", () => {
    const conflicts = duplicatePremises(result!.verified);
    expect(conflicts.length).toBeGreaterThan(0);
    const expected = new Set(
      truth.leases
        .map((lease) => lease.premises)
        .filter((premises, index, all) => all.indexOf(premises) !== index),
    );
    for (const conflict of conflicts) expect(expected.has(conflict.premises)).toBe(true);
  });
});
