import type { GateResult } from "./types";

/**
 * Draft a notice letter only from fully verified fields.
 * Anything unresolved - a refusal or an unreadable document - means no letter.
 */
export function buildNotice(result: GateResult): string | null {
  if (result.coverageIssues.length > 0 || result.refusals.length > 0) return null;

  const deadline = result.verified.find((item) => item.kind === "date");
  const landlord = result.verified.find((item) => /landlord.*notice.*address/.test(item.itemId));
  const method = result.verified.find((item) => /notice.*method/.test(item.itemId));
  const premises = result.verified.find((item) => /premises/.test(item.itemId));
  if (!deadline || !landlord || !method || !premises) return null;

  const anchor = deadline.proof.anchor as { date: string; source: string; section?: string };
  const lead = deadline.proof.lead as { value: number; unit: string; source: string };

  return `# Notice of intent to renew

> **Draft.** Generated only from fields the gate verified. A person must review, sign and
> send it. Not legal advice.

**Send by: ${deadline.value}** - the last day. Earlier is safer.

| | |
| --- | --- |
| Deliver to | ${landlord.value} |
| Allowed method | ${method.value} |
| Premises | ${premises.value} |

To the landlord named above:

Please accept this letter as Tenant's written notice of intent to renew the lease for the
Premises. The deadline above was computed as the term expiration (${anchor.date}, per
${anchor.source}${anchor.section ? ` ${anchor.section}` : ""}) minus the required notice period
(${lead.value} ${lead.unit}, per ${lead.source}).

Sincerely,

- Tenant legal name: ______________________
- Signatory and title: ____________________
- Signature: _____________________________
- Date: _________________________________

---

*Proof: ${deadline.proof.arithmetic as string}. Governing document: ${deadline.proof.governing as string} (executed ${deadline.proof.executed as string}). Address and method governed by ${landlord.proof.governing as string} and ${method.proof.governing as string}.*
`;
}
