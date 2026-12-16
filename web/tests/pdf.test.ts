import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { runGate } from "../lib/gate";
import { pdfPages } from "../lib/pdf";
import type { CaseInput } from "../lib/types";

const buffer = fs.readFileSync(path.join(process.cwd(), "tests", "fixtures", "two-page.pdf"));

async function caseInput(): Promise<CaseInput> {
  const pages = await pdfPages(buffer);
  return {
    manifest: { case: "pdf", documents: [{ path: "lease.pdf", executed: "2020-01-01" }] },
    documents: { "lease.pdf": pages.join("\n") },
    pages: { "lease.pdf": pages },
    findings: {
      documents: [
        {
          path: "lease.pdf",
          status: "applied",
          reason: "base lease",
          evidence: { section: "Section 3.1", quote: "The Term shall expire on June 30, 2029" },
        },
      ],
      items: [
        {
          id: "renewal",
          kind: "date",
          label: "renewal notice",
          anchor: {
            date: "2029-06-30",
            quote: "The Term shall expire on June 30, 2029",
            source: "lease.pdf",
            section: "Section 3.1",
            page: 2,
          },
          leads: [
            { value: 12, unit: "months", quote: "twelve (12) months", source: "lease.pdf", section: "Section 3.2", page: 1 },
          ],
          governing: "lease.pdf",
          proposed: "2028-06-30",
        },
      ],
    },
  };
}

describe("pdf page extraction", () => {
  it("returns text per page", async () => {
    const pages = await pdfPages(buffer);
    expect(pages).toHaveLength(2);
    expect(pages[0]).toContain("twelve (12) months");
    expect(pages[1]).toContain("June 30, 2029");
  });

  it("accepts a quote cited on the page it appears on", async () => {
    const result = runGate(await caseInput());
    expect(result.exitCode).toBe(0);
    expect(result.verified[0].proof.pageCheck).toBe("page-level");
  });

  it("rejects a quote cited on the wrong page", async () => {
    const input = await caseInput();
    const item = input.findings.items[0];
    if (item.kind === "date") item.leads[0].page = 2;
    const result = runGate(input);
    expect(result.exitCode).toBe(2);
    expect(result.refusals[0].reason).toContain("quote not found on page 2");
  });

  it("falls back to document-level checking for text sources", async () => {
    const input = await caseInput();
    delete input.pages;
    const result = runGate(input);
    expect(result.exitCode).toBe(0);
    expect(result.verified[0].proof.pageCheck).toBe("document-level");
  });
});
