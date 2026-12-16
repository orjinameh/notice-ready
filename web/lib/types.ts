export interface ManifestDocument {
  path: string;
  executed: string;
  kind?: string;
}

export interface Manifest {
  case: string;
  note?: string;
  documents: ManifestDocument[];
}

export interface AnchorRef {
  date: string;
  quote: string;
  source: string;
  section?: string;
  page?: number;
}

export interface LeadRef {
  value: number;
  unit: "months" | "days";
  quote: string;
  source: string;
  section?: string;
  page?: number;
}

export interface SourceRef {
  source: string;
  section?: string;
  quote: string;
  value: string;
  page?: number;
}

export interface DateItem {
  id: string;
  kind: "date";
  label?: string;
  anchor: AnchorRef;
  leads: LeadRef[];
  governing?: string;
  proposed?: string;
}

export interface ValueItem {
  id: string;
  kind: "value";
  label?: string;
  sources: SourceRef[];
  governing?: string;
  proposed?: string;
}

export type Item = DateItem | ValueItem;

export interface DocumentReport {
  path: string;
  status: "applied" | "irrelevant" | "unread";
  reason?: string;
  evidence?: { section?: string; quote: string };
}

export interface Findings {
  documents: DocumentReport[];
  items: Item[];
}

export interface CaseInput {
  manifest: Manifest;
  documents: Record<string, string>;
  /** Per-page text for documents that have pages (PDFs). */
  pages?: Record<string, string[]>;
  findings: Findings;
}

export interface Refusal {
  itemId: string;
  kind: "conflict" | "rejected";
  reason: string;
  details: unknown;
}

export interface Verified {
  itemId: string;
  label: string;
  kind: "date" | "value";
  value: string;
  proof: Record<string, unknown>;
}

export interface LedgerEntry {
  path: string;
  executed: string;
  status: string | null;
  reason: string | null;
}

export interface GateResult {
  case: string;
  documents: LedgerEntry[];
  verified: Verified[];
  refusals: Refusal[];
  coverageIssues: string[];
  exitCode: number;
}
