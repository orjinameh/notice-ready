import type { GateResult } from "./types";

function stamp(): string {
  return new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC";
}

export function renderCalendar(result: GateResult): string {
  const lines = [
    `# Critical dates and notice mechanics - ${result.case}`,
    "",
    `Generated ${stamp()} by NoticeReady. Every value below passed the gate:`,
    "verbatim quote, execution-date precedence, and recomputed arithmetic.",
    "",
    "| Item | Verified | Governing source |",
    "| --- | --- | --- |",
  ];
  for (const item of result.verified) {
    lines.push(
      `| ${item.label} | **${item.value}** | ${String(item.proof.governing ?? "")} (${String(item.proof.executed ?? "")}) |`,
    );
  }

  for (const item of result.verified) {
    lines.push("", `## ${item.label}`, "");
    if (item.kind === "date") {
      const anchor = item.proof.anchor as { date: string; quote: string; source: string; section?: string };
      const lead = item.proof.lead as { value: number; unit: string; quote: string; source: string; section?: string };
      const otherReads = (item.proof.otherReads ?? []) as Array<{ date: string; value: number; unit: string; source: string }>;
      lines.push(
        `- Deadline: **${item.value}**`,
        `- Anchor: ${anchor.date} - "${anchor.quote}" (${anchor.source}, ${anchor.section ?? "-"})`,
        `- Lead time: ${lead.value} ${lead.unit} - "${lead.quote}" (${lead.source}, ${lead.section ?? "-"})`,
        `- Governing document: ${String(item.proof.governing)} (executed ${String(item.proof.executed)})`,
        `- Arithmetic: ${String(item.proof.arithmetic)}`,
      );
      for (const other of otherReads) {
        lines.push(`- Superseded read: ${other.date} from ${other.value} ${other.unit} (${other.source})`);
      }
    } else {
      const superseded = (item.proof.superseded ?? []) as Array<{ value: string; source: string }>;
      lines.push(
        `- Value: **${item.value}**`,
        `- Quote: "${String(item.proof.quote ?? "")}" (${String(item.proof.governing)}, ${String(item.proof.section ?? "-")})`,
        `- Governing document: ${String(item.proof.governing)} (executed ${String(item.proof.executed)})`,
      );
      for (const old of superseded) lines.push(`- Superseded: ${old.value} (${old.source})`);
    }
  }

  lines.push("", "## Document ledger", "", "| Document | Executed | Status | Note |", "| --- | --- | --- | --- |");
  for (const record of result.documents) {
    lines.push(`| ${record.path} | ${record.executed} | ${record.status} | ${record.reason ?? ""} |`);
  }
  return lines.join("\n") + "\n";
}

export function renderConflicts(result: GateResult): string {
  const lines = [`# Conflicts and rejections - ${result.case}`, ""];
  if (result.coverageIssues.length > 0) {
    lines.push("## Coverage failures (no calendar published)", "");
    for (const issue of result.coverageIssues) lines.push(`- ${issue}`);
    lines.push("");
  }
  for (const refusal of result.refusals) {
    lines.push(
      `## ${refusal.kind.toUpperCase()} - ${refusal.itemId}`,
      "",
      refusal.reason,
      "",
      "```json",
      JSON.stringify(refusal.details, null, 2),
      "```",
      "",
    );
  }
  return lines.join("\n") + "\n";
}

export function renderProofs(result: GateResult): string {
  return (
    JSON.stringify(
      {
        case: result.case,
        generated: stamp(),
        exitCode: result.exitCode,
        documents: result.documents,
        verified: result.verified.map((item) => ({
          id: item.itemId,
          label: item.label,
          kind: item.kind,
          value: item.value,
          proof: item.proof,
        })),
        refused: result.refusals,
        coverageIssues: result.coverageIssues,
      },
      null,
      2,
    ) + "\n"
  );
}
