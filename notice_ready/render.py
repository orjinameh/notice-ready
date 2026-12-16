"""Render gate results as a calendar, a proof file and a conflict queue."""

from __future__ import annotations

import json
from datetime import datetime, timezone

from .gate import GateResult


def _stamp() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")


def render_calendar(result: GateResult) -> str:
    lines = [
        f"# Critical dates and notice mechanics - {result.case}",
        "",
        f"Generated {_stamp()} by NoticeReady. Every value below passed the gate:",
        "verbatim quote, execution-date precedence, and recomputed arithmetic.",
        "",
        "| Item | Verified | Governing source |",
        "| --- | --- | --- |",
    ]
    for item in result.verified:
        source = item.proof.get("governing", "")
        executed = item.proof.get("executed", "")
        lines.append(f"| {item.label} | **{item.value}** | {source} ({executed}) |")

    for item in result.verified:
        lines += ["", f"## {item.label}", ""]
        if item.kind == "date":
            anchor = item.proof["anchor"]
            lead = item.proof["lead"]
            lines += [
                f"- Deadline: **{item.value}**",
                f"- Anchor: {anchor['date']} - \"{anchor['quote']}\" ({anchor['source']}, {anchor.get('section', '-')})",
                f"- Lead time: {lead['value']} {lead['unit']} - \"{lead['quote']}\" ({lead['source']}, {lead.get('section', '-')})",
                f"- Governing document: {item.proof['governing']} (executed {item.proof['executed']})",
                f"- Arithmetic: {item.proof['arithmetic']}",
            ]
            for other in item.proof["other_reads"]:
                lines.append(
                    f"- Superseded read: {other['date']} from {other['value']} {other['unit']} ({other['source']})"
                )
        else:
            lines += [
                f"- Value: **{item.value}**",
                f"- Quote: \"{item.proof.get('quote', '')}\" ({item.proof['governing']}, {item.proof.get('section', '-')})",
                f"- Governing document: {item.proof['governing']} (executed {item.proof['executed']})",
            ]
            for superseded in item.proof.get("superseded", []):
                lines.append(
                    f"- Superseded: {superseded.get('value')} ({superseded.get('source')})"
                )

    lines += ["", "## Document ledger", "", "| Document | Executed | Status | Note |", "| --- | --- | --- | --- |"]
    for record in result.documents:
        lines.append(
            f"| {record['path']} | {record['executed']} | {record['status']} | {record.get('reason') or ''} |"
        )
    return "\n".join(lines) + "\n"


def render_conflicts(result: GateResult) -> str:
    lines = [f"# Conflicts and rejections - {result.case}", ""]
    if result.coverage_issues:
        lines += ["## Coverage failures (no calendar published)", ""]
        lines += [f"- {issue}" for issue in result.coverage_issues]
        lines.append("")
    for refusal in result.refusals:
        lines += [
            f"## {refusal.kind.upper()} - {refusal.item_id}",
            "",
            refusal.reason,
            "",
            "```json",
            json.dumps(refusal.details, indent=2, ensure_ascii=False),
            "```",
            "",
        ]
    return "\n".join(lines) + "\n"


def proofs(result: GateResult) -> str:
    payload = {
        "case": result.case,
        "generated": _stamp(),
        "exit_code": result.exit_code,
        "documents": result.documents,
        "verified": [
            {
                "id": item.item_id,
                "label": item.label,
                "kind": item.kind,
                "value": item.value,
                "proof": item.proof,
            }
            for item in result.verified
        ],
        "refused": [
            {"id": refusal.item_id, "kind": refusal.kind, "reason": refusal.reason, "details": refusal.details}
            for refusal in result.refusals
        ],
        "coverage_issues": result.coverage_issues,
    }
    return json.dumps(payload, indent=2, ensure_ascii=False) + "\n"
