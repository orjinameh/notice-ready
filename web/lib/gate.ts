/**
 * The deterministic gate.
 *
 * Savant proposes; this module disposes. Every quote is matched against the
 * source text, every date is recomputed from the quoted anchor and lead time,
 * precedence is checked against execution dates, and every document in the case
 * must be accounted for with a verified quote.
 */

import type {
  CaseInput,
  DateItem,
  GateResult,
  LedgerEntry,
  LeadRef,
  Refusal,
  SourceRef,
  ValueItem,
  Verified,
} from "./types";

const REPLACEMENTS: Array<[RegExp, string]> = [
  [/\u2019/g, "'"],
  [/\u2018/g, "'"],
  [/\u201c/g, '"'],
  [/\u201d/g, '"'],
  [/\u2013/g, "-"],
  [/\u2014/g, "-"],
  [/\u00a0/g, " "],
];

export function normalize(text: string): string {
  let out = text;
  for (const [pattern, replacement] of REPLACEMENTS) out = out.replace(pattern, replacement);
  return out.replace(/\s+/g, " ").trim().toLowerCase();
}

export type YMD = [number, number, number];

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function parseIso(value: string | undefined): YMD | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? "");
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return null;
  return [year, month, day];
}

export function formatIso([year, month, day]: YMD): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function subtractMonths([year, month, day]: YMD, months: number): YMD {
  const total = year * 12 + (month - 1) - months;
  const nextYear = Math.floor(total / 12);
  const nextMonth = (((total % 12) + 12) % 12) + 1;
  return [nextYear, nextMonth, Math.min(day, daysInMonth(nextYear, nextMonth))];
}

export function subtractDays([year, month, day]: YMD, days: number): YMD {
  const value = new Date(Date.UTC(year, month - 1, day) - days * 86_400_000);
  return [value.getUTCFullYear(), value.getUTCMonth() + 1, value.getUTCDate()];
}

export function subtract(value: YMD, amount: number, unit: string): YMD {
  if (unit === "months") return subtractMonths(value, amount);
  if (unit === "days") return subtractDays(value, amount);
  throw new Error(`unsupported lead unit ${unit} (use "months" or "days")`);
}

function quoteIn(quote: string, document: string): boolean {
  return Boolean(quote) && normalize(quote).length > 0 && document.includes(normalize(quote));
}

function sectionIn(section: string | undefined, document: string): boolean {
  return !section || document.includes(normalize(section));
}

function verifySource(
  entry: { source?: string; quote?: string; section?: string; page?: number },
  docs: Record<string, string>,
  pages?: Record<string, string[]>,
): string | null {
  const source = entry.source ?? "";
  const document = docs[source];
  if (document === undefined) return `unknown source "${source}"`;
  if (!quoteIn(entry.quote ?? "", document)) {
    return `quote not found in ${source}: "${(entry.quote ?? "").slice(0, 90)}"`;
  }
  if (entry.page && pages?.[source]) {
    const pageText = pages[source][entry.page - 1];
    if (pageText === undefined) return `page ${entry.page} does not exist in ${source}`;
    if (!quoteIn(entry.quote ?? "", normalize(pageText))) {
      return `quote not found on page ${entry.page} of ${source}`;
    }
  }
  if (!sectionIn(entry.section, document)) {
    return `section "${entry.section}" not found in ${source}`;
  }
  return null;
}

function latestExecuted(sources: string[], executed: Record<string, string>): string {
  return sources.reduce((latest, source) => {
    const value = executed[source] ?? "";
    return value > latest ? value : latest;
  }, "");
}

function verifyDate(
  item: DateItem,
  docs: Record<string, string>,
  executed: Record<string, string>,
  pages?: Record<string, string[]>,
): Verified | Refusal {
  const itemId = item.id ?? "?";
  const anchor = item.anchor;
  const leads: LeadRef[] = item.leads ?? [];

  const anchorProblem = anchor ? verifySource(anchor, docs, pages) : "anchor is missing";
  if (anchorProblem) {
    return { itemId, kind: "rejected", reason: `anchor: ${anchorProblem}`, details: { anchor } };
  }
  const anchorDate = parseIso(anchor.date);
  if (!anchorDate) {
    return { itemId, kind: "rejected", reason: "anchor date is missing or not ISO", details: { anchor } };
  }

  if (leads.length === 0) {
    return { itemId, kind: "conflict", reason: "no operative lead-time source was listed", details: {} };
  }

  for (const lead of leads) {
    const problem = verifySource(lead, docs, pages);
    if (problem) return { itemId, kind: "rejected", reason: `lead: ${problem}`, details: { lead } };
    if (!Number.isInteger(lead.value) || (lead.unit !== "months" && lead.unit !== "days")) {
      return { itemId, kind: "rejected", reason: "lead needs an integer value and unit months|days", details: { lead } };
    }
  }

  const sources = [...new Set(leads.map((lead) => lead.source))];
  const latest = latestExecuted(sources, executed);
  const newest = leads.filter((lead) => (executed[lead.source] ?? "") === latest);
  const formulas = new Set(newest.map((lead) => `${lead.value}:${lead.unit}`));
  if (formulas.size > 1) {
    return {
      itemId,
      kind: "conflict",
      reason: `two operative lead-time sources dated ${latest} disagree; no precedence clause resolves them`,
      details: { leads: newest },
    };
  }

  const governing = item.governing;
  if (!governing || !sources.includes(governing)) {
    return { itemId, kind: "conflict", reason: "no governing source declared", details: { sources } };
  }
  if ((executed[governing] ?? "") !== latest) {
    return {
      itemId,
      kind: "conflict",
      reason: `governing source ${governing} is not the latest executed source (${latest})`,
      details: { governing },
    };
  }

  const winning = newest[0];
  const computed = formatIso(subtract(anchorDate, winning.value, winning.unit));
  if (item.proposed !== computed) {
    return {
      itemId,
      kind: "rejected",
      reason: `proposed "${item.proposed}" does not equal recomputed ${computed}`,
      details: { proposed: item.proposed, computed },
    };
  }

  const otherReads = leads
    .filter((lead) => lead !== winning)
    .map((lead) => ({
      source: lead.source,
      value: lead.value,
      unit: lead.unit,
      date: formatIso(subtract(anchorDate, lead.value, lead.unit)),
    }));

  return {
    itemId,
    label: item.label ?? itemId,
    kind: "date",
    value: computed,
    proof: {
      anchor,
      lead: winning,
      governing,
      executed: executed[governing],
      arithmetic: `${formatIso(anchorDate)} minus ${winning.value} ${winning.unit} = ${computed}`,
      otherReads,
      anchorPage: anchor.page ?? null,
      leadPage: winning.page ?? null,
      pageCheck: pages && (pages[anchor.source] || pages[winning.source]) ? "page-level" : "document-level",
    },
  };
}

function verifyValue(
  item: ValueItem,
  docs: Record<string, string>,
  executed: Record<string, string>,
  pages?: Record<string, string[]>,
): Verified | Refusal {
  const itemId = item.id ?? "?";
  const sources: SourceRef[] = item.sources ?? [];
  if (sources.length === 0) {
    return { itemId, kind: "conflict", reason: "no source was listed", details: {} };
  }

  for (const source of sources) {
    const problem = verifySource(source, docs, pages);
    if (problem) return { itemId, kind: "rejected", reason: problem, details: { source } };
  }

  const paths = [...new Set(sources.map((source) => source.source))];
  const latest = latestExecuted(paths, executed);
  const newest = sources.filter((source) => (executed[source.source] ?? "") === latest);
  const values = new Set(newest.map((source) => normalize(source.value)));
  if (values.size > 1) {
    return {
      itemId,
      kind: "conflict",
      reason: `two operative sources dated ${latest} state different values`,
      details: { sources: newest },
    };
  }

  const governing = item.governing;
  if (!governing || !paths.includes(governing)) {
    return { itemId, kind: "conflict", reason: "no governing source declared", details: { sources: paths } };
  }
  if ((executed[governing] ?? "") !== latest) {
    return {
      itemId,
      kind: "conflict",
      reason: `governing source ${governing} is not the latest executed source (${latest})`,
      details: { governing },
    };
  }

  const winning = newest[0];
  if (normalize(item.proposed ?? "") !== normalize(winning.value)) {
    return {
      itemId,
      kind: "rejected",
      reason: "proposed value does not match the governing source",
      details: { proposed: item.proposed, governingValue: winning.value },
    };
  }

  return {
    itemId,
    label: item.label ?? itemId,
    kind: "value",
    value: winning.value,
    proof: {
      governing,
      executed: executed[governing],
      superseded: sources.filter((source) => source !== winning),
      quote: winning.quote,
      section: winning.section,
      page: winning.page ?? null,
      pageCheck: pages && pages[winning.source] ? "page-level" : "document-level",
    },
  };
}

function buildLedger(
  manifest: CaseInput["manifest"],
  findings: CaseInput["findings"],
  docs: Record<string, string>,
): { ledger: LedgerEntry[]; issues: string[] } {
  const reported = new Map((findings.documents ?? []).map((entry) => [entry.path, entry]));
  const known = new Set(manifest.documents.map((entry) => entry.path));
  const issues: string[] = [];
  const ledger: LedgerEntry[] = [];

  for (const path of reported.keys()) {
    if (!known.has(path)) issues.push(`${path}: reported but not in the case manifest`);
  }

  for (const entry of manifest.documents) {
    const path = entry.path;
    const report = reported.get(path);
    const record: LedgerEntry = { path, executed: entry.executed, status: null, reason: null };
    if (!report) {
      issues.push(`${path}: not accounted for in the findings`);
    } else if (report.status === "unread") {
      record.status = "unread";
      record.reason = report.reason ?? null;
      issues.push(`${path}: unread - ${report.reason ?? "no reason given"}`);
    } else if (!quoteIn(report.evidence?.quote ?? "", docs[path])) {
      issues.push(`${path}: no verified evidence quote`);
      record.status = "unverified";
      record.reason = report.reason ?? null;
    } else if (!sectionIn(report.evidence?.section, docs[path])) {
      issues.push(`${path}: evidence section not found`);
      record.status = "unverified";
      record.reason = report.reason ?? null;
    } else {
      record.status = report.status;
      record.reason = report.reason ?? null;
    }
    ledger.push(record);
  }

  return { ledger, issues };
}

export function runGate({ manifest, documents, pages, findings }: CaseInput): GateResult {
  const docs: Record<string, string> = {};
  for (const [path, text] of Object.entries(documents)) docs[path] = normalize(text);

  const executed: Record<string, string> = {};
  for (const entry of manifest.documents) executed[entry.path] = entry.executed ?? "";

  const { ledger, issues } = buildLedger(manifest, findings, docs);

  const verified: Verified[] = [];
  const refusals: Refusal[] = [];
  for (const item of findings.items ?? []) {
    const result = item.kind === "date" ? verifyDate(item, docs, executed, pages) : verifyValue(item, docs, executed, pages);
    if ("itemId" in result && "kind" in result && (result.kind === "conflict" || result.kind === "rejected")) {
      refusals.push(result as Refusal);
    } else {
      verified.push(result as Verified);
    }
  }

  const exitCode = issues.length > 0 ? 3 : refusals.length > 0 ? 2 : 0;

  return {
    case: manifest.case,
    documents: ledger,
    verified,
    refusals,
    coverageIssues: issues,
    exitCode,
  };
}
