import { describe, expect, it } from "vitest";

import { runGate } from "../lib/gate";
import { loadAnyCase } from "../lib/load-case";
import { buildNotice } from "../lib/notice";

describe("notice packet", () => {
  it("drafts a letter from fully verified fields", async () => {
    const input = (await loadAnyCase("case-001"))!;
    const letter = buildNotice(runGate(input));
    expect(letter).toBeTruthy();
    expect(letter).toContain("2028-06-30");
    expect(letter).toContain("Stamford, CT 06901");
    expect(letter).toContain("certified mail");
    expect(letter).toContain("Not legal advice");
  });

  it("refuses to draft when anything is unresolved", async () => {
    for (const id of ["case-002", "case-003", "case-004"]) {
      const input = (await loadAnyCase(id))!;
      expect(buildNotice(runGate(input))).toBeNull();
    }
  });
});
