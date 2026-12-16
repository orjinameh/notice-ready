/**
 * Generate a deterministic synthetic lease portfolio for the long-context demo.
 *
 * - N leases, each a base lease plus 0-3 amendments
 * - planted "needles": notice-changing amendments on the last leases, so they sit
 *   at the end of the corpus where similarity-based retrieval is weakest
 * - planted cross-lease duplicates: two leases on the same premises
 * - planted conflicts: body vs. Exhibit F notice periods with no precedence clause
 *
 * findings.offline.json is a replay fixture generated from the corpus ground
 * truth. It is NOT a recorded Savant run; live mode runs Savant over the corpus.
 */

import fs from "node:fs";
import path from "node:path";

import { formatIso, subtract, type YMD } from "../lib/gate";

const LEASES = Number(process.env.PORTFOLIO_LEASES ?? 250);
const SEED = 20261216;
const ROOT = path.resolve(import.meta.dirname, "..", "data", "portfolio");
const DOCS = ROOT;

function mulberry32(seed: number) {
  return function next() {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(SEED);
const pick = <T,>(items: T[]): T => items[Math.floor(rand() * items.length)];
const int = (min: number, max: number) => min + Math.floor(rand() * (max - min + 1));

const LANDLORDS = ["Harbor Property Management LLC", "Cedar Gate Realty Trust", "Meridian Square Partners LP", "Ashford Commons LLC", "Bayside Holding Company"];
const TENANTS = ["Northwind Analytics LLC", "Lumen Health Systems Inc.", "Cobalt Freight Co.", "Juniper Legal Group LLP", "Redwood Foods Inc.", "Atlas Engineering PC"];
const STREETS = ["Sixth Avenue", "Park Avenue", "Madison Avenue", "Hudson Street", "Lexington Avenue", "Broad Street", "W 34th Street", "Union Square East"];
const CITIES = [["New York", "NY", "10036"], ["New York", "NY", "10022"], ["Stamford", "CT", "06901"], ["Jersey City", "NJ", "07302"], ["White Plains", "NY", "10601"]];

function address(): string {
  const [city, state, zip] = pick(CITIES);
  return `${int(100, 1500)} ${pick(STREETS)}, Suite ${int(100, 1900)}, ${city}, ${state} ${zip}`;
}

function addYears([y, m, d]: YMD, years: number): YMD {
  const ny = y + years;
  const maxDay = new Date(Date.UTC(ny, m, 0)).getUTCDate();
  return [ny, m, Math.min(d, maxDay)];
}

function noticeWord(value: number, unit: string): string {
  const words: Record<string, string> = { "6": "six (6)", "9": "nine (9)", "12": "twelve (12)", "180": "one hundred eighty (180)" };
  return `${words[String(value)] ?? String(value)} ${unit === "months" ? "months" : "days"}`;
}

interface Fact {
  doc: string;
  executed: string;
  section: string;
  quote: string;
  value?: string;
  amount?: number;
  unit?: "months" | "days";
}

interface LeaseState {
  id: string;
  landlord: string;
  tenant: string;
  premises: string;
  termEnd: YMD;
  notice: { value: number; unit: "months" | "days" };
  landlordAddress: string;
  method: string;
  termEndSource: Fact;
  noticeSource: Fact;
  addressSource: Fact;
  noticeHistory: Fact[];
  addressHistory: Fact[];
  conflict: boolean;
  needle: boolean;
}

const documents: Array<{ path: string; executed: string; kind: string }> = [];
const leases: LeaseState[] = [];
const findingsDocs: Array<{ path: string; status: string; reason: string; evidence: { section: string; quote: string } }> = [];
const needleDocs = new Set<string>();

function writeDoc(name: string, text: string, executed: string, kind: string) {
  fs.writeFileSync(path.join(DOCS, name), text);
  documents.push({ path: name, executed, kind });
}

function baseLease(state: LeaseState, effective: string, termEnd: YMD, notice: { value: number; unit: "months" | "days" }, conflict: boolean) {
  const name = `${state.id}-lease.md`;
  const termIso = formatIso(termEnd);
  const noticeText = noticeWord(notice.value, notice.unit);
  const jurisdiction = state.premises.includes(", NY ") ? "New York" : state.premises.includes(", CT ") ? "Connecticut" : "New Jersey";
  const text = `# OFFICE LEASE

This Office Lease (the "Lease") is made as of ${effective}, between ${state.landlord} ("Landlord") and ${state.tenant} ("Tenant").

## Section 1.1 - Premises

Landlord leases to Tenant approximately ${int(3, 40) * 500} rentable square feet on the ${int(2, 30)}th floor of the building located at ${state.premises} (the "Premises").

## Section 3.1 - Term

The Term shall commence on ${effective} and shall expire on ${termIso}, unless earlier terminated or extended as provided herein.

## Section 3.2 - Renewal Option

Tenant may extend the Term for one (1) additional period of ${int(3, 7)} years, provided that Tenant delivers written notice to Landlord not less than ${noticeText} prior to the expiration of the Term.
${conflict ? `
## Exhibit F - Notice Requirements

For purposes of Section 3.2, written notice must be delivered at least one hundred eighty (180) days prior to the expiration date.
` : ""}
## Section 9.1 - Notices to Landlord

All notices to Landlord shall be in writing and delivered to ${state.landlordAddress}, by ${state.method}. Email notice is not permitted.

## Section 9.2 - Notices to Tenant

All notices to Tenant shall be delivered to the Premises, Attention: General Counsel.

## Section 12.1 - Maintenance

Tenant shall keep the Premises in good order and repair, reasonable wear and tear excepted, and Landlord shall maintain the building systems, roof and structure.

## Section 12.2 - Insurance

Tenant shall maintain commercial general liability insurance of not less than $2,000,000 per occurrence and shall name Landlord as an additional insured.

## Section 14.1 - Default

Tenant shall be in default if it fails to pay rent when due and such failure continues for ten (10) days after written notice, or if it fails to perform any other obligation and such failure continues for thirty (30) days after written notice.

## Section 16.1 - Surrender

Upon expiration or earlier termination of the Term, Tenant shall surrender the Premises in broom-clean condition, ordinary wear and tear excepted.

## Section 5.1 - Operating Expenses

Tenant shall pay, as additional rent, its Proportionate Share of Operating Expenses for each calendar year. Operating Expenses include real estate taxes, insurance, utilities, janitorial service, repairs and maintenance of the common areas, and management fees not to exceed four percent of gross rents. Landlord shall deliver an annual reconciliation statement within one hundred twenty (120) days after the end of each calendar year, and Tenant may audit the statement within ninety (90) days after receipt, upon reasonable notice and at Tenant's expense. Amounts not disputed within that period shall be deemed final and binding.

## Section 6.1 - Alterations

Tenant shall not make any alterations, installations or improvements to the Premises without Landlord's prior written consent, which shall not be unreasonably withheld for non-structural work costing less than fifty thousand dollars ($50,000). All approved alterations shall be performed by licensed contractors, in compliance with applicable law, and in a workmanlike manner. Tenant shall reimburse Landlord for reasonable review costs.

## Section 7.1 - Assignment and Subletting

Tenant shall not assign this Lease or sublet all or any part of the Premises without Landlord's prior written consent, which shall not be unreasonably withheld, conditioned or delayed. Any request shall include the proposed transferee's financial statements and the economic terms. Landlord may recapture the space if it consents to a sublease at a rent below the rent then payable. No transfer shall release Tenant from its obligations under this Lease.

## Section 8.1 - Hazardous Materials

Tenant shall not bring or permit any hazardous materials on the Premises except ordinary office supplies maintained in compliance with applicable law. Tenant shall indemnify Landlord against any loss arising from Tenant's violation of this Section. Landlord represents that, to its knowledge, the building does not contain asbestos-containing materials except as disclosed in the building condition report.

## Section 10.1 - Indemnity and Waiver

Tenant shall indemnify and hold Landlord harmless from claims arising from Tenant's use or occupancy of the Premises, except to the extent caused by Landlord's negligence or willful misconduct. Landlord shall indemnify Tenant for claims arising from the building systems and common areas. Each party waives subrogation rights to the extent permitted by its insurance policies, and both parties waive consequential damages.

## Section 11.1 - Casualty

If the Premises are damaged by fire or other casualty, Landlord shall restore them within a reasonable time, subject to force majeure. If restoration would take more than two hundred seventy (270) days, either party may terminate this Lease upon thirty (30) days' notice. Rent shall abate proportionally during the period of restoration to the extent the Premises are untenantable.

## Section 11.2 - Condemnation

If all or substantially all of the Premises are taken by eminent domain, this Lease shall terminate as of the date of taking. If a lesser portion is taken, this Lease shall continue with a proportionate reduction in rent, and Landlord shall be entitled to the entire award, except for Tenant's moving expenses and trade fixtures.

## Section 13.1 - Subordination and Attornment

This Lease is subordinate to all present and future mortgages and ground leases encumbering the building, provided that the holder agrees to recognize this Lease so long as Tenant is not in default. Tenant shall attorn to any successor landlord upon request.

## Section 13.2 - Estoppel Certificates

Within fifteen (15) business days after Landlord's request, Tenant shall execute and deliver an estoppel certificate stating the rent, the term dates, any defaults known to Tenant, and such other matters as a lender may reasonably require. Failure to deliver shall be deemed Tenant's confirmation of the matters stated in the request.

## Section 15.1 - Landlord Access

Landlord may enter the Premises upon twenty-four (24) hours' notice (except in an emergency) to inspect, make repairs, show the space to lenders or prospective purchasers, and during the final twelve (12) months of the Term, to show the space to prospective tenants. Landlord shall use reasonable efforts to minimize interference with Tenant's business.

## Section 15.2 - Signs

Tenant may install building-standard signage at its own cost, subject to Landlord's approval and applicable law. Landlord shall provide building directory listings for Tenant's name at no charge.

## Section 16.2 - Holdover

If Tenant remains in possession after expiration of the Term without Landlord's consent, the tenancy shall be month-to-month on all terms of this Lease except rent, which shall be one hundred fifty percent (150%) of the last month's rent. Tenant shall indemnify Landlord against damages from any holdover.

## Section 17.1 - Late Charges

Any rent not paid within five (5) days after its due date shall incur a late charge of five percent (5%) of the overdue amount, and shall bear interest at the lesser of one and one-half percent (1.5%) per month or the maximum rate permitted by law.

## Section 18.1 - Brokers

Each party represents that it has dealt with no broker in connection with this Lease other than the brokers named in the preamble. Each party shall indemnify the other against claims by any other broker.

## Section 19.1 - Entire Agreement

This Lease, together with its Exhibits, constitutes the entire agreement between the parties and supersedes all prior negotiations and understandings. No modification shall be effective unless in writing and signed by both parties.

## Section 20.1 - Rules and Regulations

Tenant shall comply with the reasonable rules and regulations of the building, including those governing moving, deliveries, noise, and use of common areas. Landlord shall not enforce such rules against Tenant in a discriminatory manner, and shall not be liable for other tenants' violations.

## Section 22.1 - Waiver of Jury Trial

To the fullest extent permitted by law, Landlord and Tenant each waive trial by jury in any proceeding arising out of this Lease or the use or occupancy of the Premises.

## Section 23.1 - Force Majeure

Neither party shall be liable for delays caused by events beyond its reasonable control, including strikes, acts of God, epidemics, governmental action, and shortages of materials, provided the affected party gives prompt notice and uses reasonable efforts to mitigate.

## Section 21.1 - Governing Law

This Lease shall be governed by the laws of the State of ${jurisdiction}.
`;

  writeDoc(name, text, effective, "lease");
  findingsDocs.push({
    path: name,
    status: "applied",
    reason: "base lease: term, renewal option, notice address and method",
    evidence: { section: "Section 3.1", quote: `shall expire on ${termIso}` },
  });

  state.termEnd = termEnd;
  state.termEndSource = { doc: name, executed: effective, section: "Section 3.1", quote: `shall expire on ${termIso}`, value: termIso };
  state.notice = notice;
  state.noticeSource = { doc: name, executed: effective, section: "Section 3.2", quote: `not less than ${noticeText} prior to the expiration of the Term`, amount: notice.value, unit: notice.unit };
  state.noticeHistory = [{ ...state.noticeSource }];
  state.addressSource = { doc: name, executed: effective, section: "Section 9.1", quote: state.landlordAddress, value: state.landlordAddress };
  state.addressHistory = [{ ...state.addressSource }];
  state.conflict = conflict;
  if (conflict) {
    state.noticeHistory.push({ doc: name, executed: effective, section: "Exhibit F", quote: "at least one hundred eighty (180) days prior to the expiration date", amount: 180, unit: "days" });
  }
}

function amendment(state: LeaseState, n: number, executed: string, kind: "term" | "notice" | "address" | "parking", needle: boolean) {
  const name = `${state.id}-amendment-${n}.md`;
  let text: string;
  let quote: string;
  let status = "applied";
  let reason: string;

  if (kind === "term") {
    const next = addYears(state.termEnd, int(1, 3));
    quote = `shall expire on ${formatIso(next)}`;
    text = `# AMENDMENT NUMBER ${n} TO OFFICE LEASE

Executed ${executed}, between ${state.landlord} and ${state.tenant}.

## Section 1 - Term Extension

Section 3.1 of the Lease is amended so that the Term ${quote}, unless earlier terminated as provided herein.
`;
    state.termEnd = next;
    state.termEndSource = { doc: name, executed, section: "Section 1", quote, value: formatIso(next) };
    reason = "extends the term end";
  } else if (kind === "notice") {
    const next = pick([{ value: 12, unit: "months" as const }, { value: 9, unit: "months" as const }, { value: 180, unit: "days" as const }]);
    quote = `inserting ${noticeWord(next.value, next.unit)} in its place`;
    text = `# AMENDMENT NUMBER ${n} TO OFFICE LEASE

Executed ${executed}, between ${state.landlord} and ${state.tenant}.

## Section 1 - Renewal Notice Period

Section 3.2 of the Lease is amended by deleting the prior notice period and ${quote}.
`;
    state.notice = next;
    state.noticeSource = { doc: name, executed, section: "Section 1", quote, amount: next.value, unit: next.unit };
    state.noticeHistory.push({ ...state.noticeSource });
    reason = "changes the renewal notice period";
    if (needle) {
      state.needle = true;
      needleDocs.add(name);
    }
  } else if (kind === "address") {
    const next = address();
    quote = next;
    text = `# AMENDMENT NUMBER ${n} TO OFFICE LEASE

Executed ${executed}, between ${state.landlord} and ${state.tenant}.

## Section 1 - Landlord Notice Address

Section 9.1 of the Lease is amended by replacing the Landlord notice address with ${next}. Notice by ${state.method} remains required, and email notice remains prohibited.
`;
    state.landlordAddress = next;
    state.addressSource = { doc: name, executed, section: "Section 1", quote, value: next };
    state.addressHistory.push({ ...state.addressSource });
    reason = "changes the landlord notice address";
  } else {
    quote = "increase Tenant's reserved parking spaces from twelve (12) to fourteen (14)";
    text = `# AMENDMENT NUMBER ${n} TO OFFICE LEASE

Executed ${executed}, between ${state.landlord} and ${state.tenant}.

## Section 1 - Parking

Section 4.5 of the Lease is amended to ${quote}. No other term of the Lease is modified.
`;
    status = "irrelevant";
    reason = "parking spaces only; no defined term affecting the term, notice period, notice address or method";
  }

  writeDoc(name, text, executed, "amendment");
  findingsDocs.push({ path: name, status, reason, evidence: { section: "Section 1", quote } });
}

function executedDate(n: number, index: number): string {
  const day = new Date(Date.UTC(2026, 11, 16) - (800 - n * 180 - (index % 30)) * 86_400_000);
  return day.toISOString().slice(0, 10);
}

fs.rmSync(ROOT, { recursive: true, force: true });
fs.mkdirSync(DOCS, { recursive: true });

for (let i = 0; i < LEASES; i++) {
  const id = `lease-${String(i + 1).padStart(3, "0")}`;
  const state: LeaseState = {
    id,
    landlord: pick(LANDLORDS),
    tenant: pick(TENANTS),
    premises: i > 0 && i % 40 === 39 ? leases[i - 1].premises : address(),
    termEnd: [int(2028, 2031), int(1, 12), int(1, 28)],
    notice: { value: pick([6, 9, 12]), unit: "months" },
    landlordAddress: address(),
    method: pick([
      "certified mail, return receipt requested, or nationally recognized overnight courier",
      "nationally recognized overnight courier only",
      "certified mail, return receipt requested",
    ]),
    termEndSource: {} as Fact,
    noticeSource: {} as Fact,
    addressSource: {} as Fact,
    noticeHistory: [],
    addressHistory: [],
    conflict: false,
    needle: false,
  };

  const effective = `${int(2016, 2021)}-${String(int(1, 12)).padStart(2, "0")}-${String(int(1, 28)).padStart(2, "0")}`;
  baseLease(state, effective, state.termEnd, state.notice, i % 37 === 12);

  const count = i >= LEASES - 6 ? int(1, 3) : int(0, 3);
  for (let n = 1; n <= count; n++) {
    // The last six leases always get a notice-changing amendment, placed at the
    // end of the corpus, as the retrieval needle.
    const forcedNeedle = i >= LEASES - 6 && n === 1;
    let kind = forcedNeedle ? "notice" : pick(["term", "notice", "address", "parking", "parking"] as const);
    // A notice amendment would supersede the planted body-vs-Exhibit-F conflict.
    if (state.conflict && kind === "notice") kind = "address";
    const needle = kind === "notice" && i >= LEASES - 6;
    amendment(state, n, executedDate(n, i), kind, needle);
  }
  leases.push(state);
}

const items: Array<Record<string, unknown>> = [];
for (const lease of leases) {
  items.push({
    id: `${lease.id}/renewal`,
    kind: "date",
    label: `${lease.id} renewal notice deadline`,
    anchor: { date: formatIso(lease.termEnd), quote: lease.termEndSource.quote, source: lease.termEndSource.doc, section: lease.termEndSource.section },
    leads: lease.noticeHistory.map((fact) => ({ value: fact.amount, unit: fact.unit, quote: fact.quote, source: fact.doc, section: fact.section })),
    governing: lease.noticeSource.doc,
    proposed: formatIso(subtract(lease.termEnd, lease.notice.value, lease.notice.unit)),
  });
  items.push({
    id: `${lease.id}/landlord-notice-address`,
    kind: "value",
    label: `${lease.id} landlord notice address`,
    sources: lease.addressHistory.map((fact) => ({ source: fact.doc, section: fact.section, quote: fact.quote, value: fact.value })),
    governing: lease.addressSource.doc,
    proposed: lease.landlordAddress,
  });
  items.push({
    id: `${lease.id}/premises`,
    kind: "value",
    label: `${lease.id} premises`,
    sources: [{ source: `${lease.id}-lease.md`, section: "Section 1.1", quote: lease.premises, value: lease.premises }],
    governing: `${lease.id}-lease.md`,
    proposed: lease.premises,
  });
}

const ordered = documents.filter((doc) => !needleDocs.has(doc.path)).concat(documents.filter((doc) => needleDocs.has(doc.path)));

fs.writeFileSync(
  path.join(ROOT, "case.json"),
  JSON.stringify(
    {
      case: "portfolio-001",
      note: `Synthetic portfolio of ${LEASES} leases and ${documents.length} documents. The offline findings are a replay fixture generated from the corpus ground truth, not a recorded model run.`,
      documents: ordered,
    },
    null,
    2,
  ),
);

fs.writeFileSync(
  path.join(ROOT, "findings.offline.json"),
  JSON.stringify(
    {
      note: "Offline replay fixture generated from the corpus ground truth. Not a recorded Savant run.",
      documents: findingsDocs,
      items,
    },
    null,
    2,
  ),
);

fs.writeFileSync(
  path.join(ROOT, "ground-truth.json"),
  JSON.stringify(
    {
      leases: leases.map((lease) => ({
        id: lease.id,
        premises: lease.premises,
        termEnd: formatIso(lease.termEnd),
        noticeDeadline: formatIso(subtract(lease.termEnd, lease.notice.value, lease.notice.unit)),
        landlordNoticeAddress: lease.landlordAddress,
        conflict: lease.conflict,
        needle: lease.needle,
      })),
    },
    null,
    2,
  ),
);

const chars = ordered.reduce((total, doc) => total + fs.statSync(path.join(DOCS, doc.path)).size, 0);
console.log(`generated ${documents.length} documents for ${LEASES} leases in ${ROOT}`);
console.log(`corpus size: ${(chars / 1_000_000).toFixed(2)} MB, roughly ${Math.round(chars / 4 / 1000)}k tokens`);
console.log(`needles: ${needleDocs.size}, conflicts: ${leases.filter((lease) => lease.conflict).length}, duplicate premises: ${leases.filter((lease, index) => index > 0 && lease.premises === leases[index - 1].premises).length}`);
