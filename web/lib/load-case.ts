import fs from "node:fs";
import path from "node:path";

import type { CaseInput, Findings, Manifest } from "./types";

export function dataDir(): string {
  return path.join(process.cwd(), "data");
}

export function listCases(): string[] {
  const dir = path.join(dataDir(), "cases");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

export interface CaseSource {
  dir: string;
  manifest: Manifest;
  documents: Record<string, string>;
}

function caseDir(id: string): string | null {
  const dir = id === "portfolio-001" ? path.join(dataDir(), "portfolio") : path.join(dataDir(), "cases", id);
  return fs.existsSync(path.join(dir, "case.json")) ? dir : null;
}

export function loadCaseSource(id: string): CaseSource | null {
  const dir = caseDir(id);
  if (!dir) return null;
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, "case.json"), "utf8")) as Manifest;
  const documents: Record<string, string> = {};
  for (const entry of manifest.documents) {
    documents[entry.path] = fs.readFileSync(path.join(dir, entry.path), "utf8");
  }
  return { dir, manifest, documents };
}

export function loadFindings(id: string): Findings | null {
  const dir = caseDir(id);
  if (!dir) return null;
  const file = path.join(dir, "findings.offline.json");
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, "utf8")) as Findings;
}

export function loadAnyCase(id: string): CaseInput | null {
  const source = loadCaseSource(id);
  const findings = loadFindings(id);
  if (!source || !findings) return null;
  return { ...source, findings };
}

export function hasPortfolio(): boolean {
  return caseDir("portfolio-001") !== null;
}

export function portfolioStats(): { leases: number; documents: number; tokens: number } | null {
  const dir = path.join(dataDir(), "portfolio");
  const truthFile = path.join(dir, "ground-truth.json");
  if (!fs.existsSync(truthFile)) return null;
  const truth = JSON.parse(fs.readFileSync(truthFile, "utf8")) as { leases: unknown[] };
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, "case.json"), "utf8")) as Manifest;
  let chars = 0;
  for (const entry of manifest.documents) chars += fs.statSync(path.join(dir, entry.path)).size;
  return { leases: truth.leases.length, documents: manifest.documents.length, tokens: Math.round(chars / 4) };
}

export function loadPortfolio(): CaseInput | null {
  return loadAnyCase("portfolio-001");
}
