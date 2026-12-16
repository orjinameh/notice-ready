"""The deterministic gate.

Savant proposes; this module disposes. Every quote is matched against the
source text, every date is recomputed from the quoted anchor and lead time,
precedence is checked against execution dates, and every document in the case
must be accounted for with a verified quote.
"""

from __future__ import annotations

import calendar
import json
import re
from dataclasses import dataclass, field
from datetime import date, timedelta
from pathlib import Path

_REPLACEMENTS = {
    "\u2019": "'",
    "\u2018": "'",
    "\u201c": '"',
    "\u201d": '"',
    "\u2013": "-",
    "\u2014": "-",
    "\u00a0": " ",
}


def normalize(text: str) -> str:
    for old, new in _REPLACEMENTS.items():
        text = text.replace(old, new)
    return re.sub(r"\s+", " ", text).strip().lower()


def load_manifest(case_dir: Path) -> dict:
    return json.loads((case_dir / "case.json").read_text(encoding="utf-8"))


def load_documents(case_dir: Path, manifest: dict) -> dict[str, str]:
    return {
        entry["path"]: normalize((case_dir / entry["path"]).read_text(encoding="utf-8"))
        for entry in manifest["documents"]
    }


def subtract_months(value: date, months: int) -> date:
    month_index = value.month - 1 - months
    year = value.year + month_index // 12
    month = month_index % 12 + 1
    day = min(value.day, calendar.monthrange(year, month)[1])
    return date(year, month, day)


def subtract(value: date, amount: int, unit: str) -> date:
    if unit == "months":
        return subtract_months(value, amount)
    if unit == "days":
        return value - timedelta(days=amount)
    raise ValueError(f"unsupported lead unit {unit!r} (use 'months' or 'days')")


def _quote_in(quote: str, document: str) -> bool:
    return bool(quote) and normalize(quote) in document


def _section_in(section: str, document: str) -> bool:
    return not section or normalize(section) in document


@dataclass
class Refusal:
    item_id: str
    kind: str  # "conflict" or "rejected"
    reason: str
    details: dict = field(default_factory=dict)


@dataclass
class Verified:
    item_id: str
    label: str
    kind: str
    value: str
    proof: dict = field(default_factory=dict)


@dataclass
class GateResult:
    case: str
    documents: list[dict]
    verified: list[Verified]
    refusals: list[Refusal]
    coverage_issues: list[str]

    @property
    def exit_code(self) -> int:
        if self.coverage_issues:
            return 3
        if self.refusals:
            return 2
        return 0

    @property
    def ok(self) -> bool:
        return self.exit_code == 0


def _verify_source(entry: dict, docs: dict[str, str]) -> str | None:
    source = entry.get("source", "")
    if source not in docs:
        return f"unknown source {source!r}"
    if not _quote_in(entry.get("quote", ""), docs[source]):
        return f"quote not found in {source}: {entry.get('quote', '')[:90]!r}"
    if not _section_in(entry.get("section", ""), docs[source]):
        return f"section {entry.get('section')!r} not found in {source}"
    return None


def _ledger(manifest: dict, findings: dict, docs: dict[str, str]) -> tuple[list[dict], list[str]]:
    reported = {entry.get("path"): entry for entry in findings.get("documents", [])}
    known = {entry["path"] for entry in manifest["documents"]}
    issues: list[str] = []
    ledger: list[dict] = []

    for path in reported:
        if path not in known:
            issues.append(f"{path}: reported but not in the case manifest")

    for entry in manifest["documents"]:
        path = entry["path"]
        report = reported.get(path)
        record = {"path": path, "executed": entry.get("executed"), "status": None, "reason": None}
        if report is None:
            issues.append(f"{path}: not accounted for in the findings")
        elif report.get("status") == "unread":
            record["status"] = "unread"
            record["reason"] = report.get("reason")
            issues.append(f"{path}: unread - {report.get('reason', 'no reason given')}")
        else:
            evidence = report.get("evidence") or {}
            if not _quote_in(evidence.get("quote", ""), docs[path]):
                issues.append(f"{path}: no verified evidence quote")
                record["status"] = "unverified"
            elif not _section_in(evidence.get("section", ""), docs[path]):
                issues.append(f"{path}: evidence section not found")
                record["status"] = "unverified"
            else:
                record["status"] = report.get("status")
            record["reason"] = report.get("reason")
        ledger.append(record)
    return ledger, issues


def _verify_date(item: dict, docs: dict[str, str], executed: dict[str, str]) -> Verified | Refusal:
    item_id = item.get("id", "?")
    anchor = item.get("anchor") or {}
    leads = item.get("leads") or []

    problem = _verify_source(anchor, docs)
    if problem:
        return Refusal(item_id, "rejected", f"anchor: {problem}", {"anchor": anchor})
    try:
        anchor_date = date.fromisoformat(anchor["date"])
    except (KeyError, ValueError):
        return Refusal(item_id, "rejected", "anchor date is missing or not ISO", {"anchor": anchor})

    if not leads:
        return Refusal(item_id, "conflict", "no operative lead-time source was listed")

    for lead in leads:
        problem = _verify_source(lead, docs)
        if problem:
            return Refusal(item_id, "rejected", f"lead: {problem}", {"lead": lead})
        if not isinstance(lead.get("value"), int) or lead.get("unit") not in {"months", "days"}:
            return Refusal(item_id, "rejected", "lead needs an integer value and unit months|days", {"lead": lead})

    sources = {lead["source"] for lead in leads}
    latest = max(executed[source] for source in sources)
    newest = [lead for lead in leads if executed[lead["source"]] == latest]
    formulas = {(lead["value"], lead["unit"]) for lead in newest}
    if len(formulas) > 1:
        return Refusal(
            item_id,
            "conflict",
            f"two operative lead-time sources dated {latest} disagree; no precedence clause resolves them",
            {"leads": newest},
        )

    governing = item.get("governing")
    if governing not in sources:
        return Refusal(item_id, "conflict", "no governing source declared", {"sources": sorted(sources)})
    if executed[governing] != latest:
        return Refusal(
            item_id,
            "conflict",
            f"governing source {governing} is not the latest executed source ({latest})",
            {"governing": governing},
        )

    winning = newest[0]
    computed = subtract(anchor_date, winning["value"], winning["unit"])
    proposed = item.get("proposed")
    if proposed != computed.isoformat():
        return Refusal(
            item_id,
            "rejected",
            f"proposed {proposed!r} does not equal recomputed {computed.isoformat()}",
            {"proposed": proposed, "computed": computed.isoformat()},
        )

    other_reads = [
        {
            "source": lead["source"],
            "value": lead["value"],
            "unit": lead["unit"],
            "date": subtract(anchor_date, lead["value"], lead["unit"]).isoformat(),
        }
        for lead in leads
        if lead is not winning
    ]
    return Verified(
        item_id=item_id,
        label=item.get("label", item_id),
        kind="date",
        value=computed.isoformat(),
        proof={
            "anchor": anchor,
            "lead": winning,
            "governing": governing,
            "executed": executed[governing],
            "arithmetic": f"{anchor_date.isoformat()} minus {winning['value']} {winning['unit']} = {computed.isoformat()}",
            "other_reads": other_reads,
        },
    )


def _verify_value(item: dict, docs: dict[str, str], executed: dict[str, str]) -> Verified | Refusal:
    item_id = item.get("id", "?")
    sources = item.get("sources") or []
    if not sources:
        return Refusal(item_id, "conflict", "no source was listed")

    for source in sources:
        problem = _verify_source(source, docs)
        if problem:
            return Refusal(item_id, "rejected", problem, {"source": source})

    paths = {source["source"] for source in sources}
    latest = max(executed[path] for path in paths)
    newest = [source for source in sources if executed[source["source"]] == latest]
    values = {normalize(source.get("value", "")) for source in newest}
    if len(values) > 1:
        return Refusal(
            item_id,
            "conflict",
            f"two operative sources dated {latest} state different values",
            {"sources": newest},
        )

    governing = item.get("governing")
    if governing not in paths:
        return Refusal(item_id, "conflict", "no governing source declared", {"sources": sorted(paths)})
    if executed[governing] != latest:
        return Refusal(
            item_id,
            "conflict",
            f"governing source {governing} is not the latest executed source ({latest})",
            {"governing": governing},
        )

    winning = newest[0]
    proposed = item.get("proposed")
    if normalize(proposed or "") != normalize(winning.get("value", "")):
        return Refusal(
            item_id,
            "rejected",
            "proposed value does not match the governing source",
            {"proposed": proposed, "governing_value": winning.get("value")},
        )

    return Verified(
        item_id=item_id,
        label=item.get("label", item_id),
        kind="value",
        value=winning["value"],
        proof={
            "governing": governing,
            "executed": executed[governing],
            "superseded": [source for source in sources if source is not winning],
            "quote": winning.get("quote"),
            "section": winning.get("section"),
        },
    )


def run_gate(case_dir: Path | str, findings: dict) -> GateResult:
    case_dir = Path(case_dir)
    manifest = load_manifest(case_dir)
    docs = load_documents(case_dir, manifest)
    executed = {entry["path"]: entry.get("executed", "") for entry in manifest["documents"]}

    ledger, coverage_issues = _ledger(manifest, findings, docs)

    verified: list[Verified] = []
    refusals: list[Refusal] = []
    for item in findings.get("items", []):
        if item.get("kind") == "date":
            result = _verify_date(item, docs, executed)
        else:
            result = _verify_value(item, docs, executed)
        if isinstance(result, Refusal):
            refusals.append(result)
        else:
            verified.append(result)

    return GateResult(
        case=manifest.get("case", case_dir.name),
        documents=ledger,
        verified=verified,
        refusals=refusals,
        coverage_issues=coverage_issues,
    )
