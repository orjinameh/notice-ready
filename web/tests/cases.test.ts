import { describe, expect, it } from "vitest";

import { runGate } from "../lib/gate";
import { loadAnyCase } from "../lib/load-case";

async function run(id: string) {
  return runGate((await loadAnyCase(id))!);
}

describe("golden cases", () => {
  it("case-001 verifies the full amendment chain", async () => {
    const result = await run("case-001");
    expect(result.exitCode).toBe(0);
    expect(result.coverageIssues).toEqual([]);
    expect(result.refusals).toEqual([]);
    expect(result.verified).toHaveLength(5);

    const renewal = result.verified.find((item) => item.itemId === "renewal_notice");
    expect(renewal?.value).toBe("2028-06-30");
    const otherReads = renewal?.proof.otherReads as Array<{ date: string }>;
    expect(otherReads[0].date).toBe("2028-12-30");

    const landlord = result.verified.find((item) => item.itemId === "landlord_notice_address");
    expect(landlord?.value).toContain("Stamford, CT 06901");
  });

  it("case-002 refuses conflicting lead times", async () => {
    const result = await run("case-002");
    expect(result.exitCode).toBe(2);
    expect(result.verified).toEqual([]);
    expect(result.refusals).toHaveLength(1);
    expect(result.refusals[0].kind).toBe("conflict");
  });

  it("case-003 rejects a quote that is not in the lease", async () => {
    const result = await run("case-003");
    expect(result.exitCode).toBe(2);
    expect(result.refusals[0].kind).toBe("rejected");
    expect(result.refusals[0].reason).toContain("quote not found");
  });

  it("case-004 blocks on an unread amendment", async () => {
    const result = await run("case-004");
    expect(result.exitCode).toBe(3);
    expect(result.coverageIssues).toHaveLength(1);
    expect(result.coverageIssues[0]).toContain("amendment-3.md");
  });
});
