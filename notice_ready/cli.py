"""Command line entry point."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from .gate import run_gate
from .render import proofs, render_calendar, render_conflicts


def _summary(result) -> str:
    count = len(result.documents)
    lines = [f"{result.case}: {count} document{'s' if count != 1 else ''}"]
    unread = [record["path"] for record in result.documents if record["status"] == "unread"]
    if unread:
        lines.append(f"  unread: {', '.join(unread)}")
    for item in result.verified:
        extra = ""
        if item.kind == "date":
            others = item.proof.get("other_reads") or []
            if others:
                extra = f"  (superseded read: {others[0]['date']})"
        lines.append(f"  verified  {item.item_id:<26} {item.value}{extra}")
    for refusal in result.refusals:
        lines.append(f"  refused   {refusal.item_id:<26} {refusal.kind}: {refusal.reason}")
    for issue in result.coverage_issues:
        lines.append(f"  coverage  {issue}")
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="notice_ready", description="Verified critical dates and notice mechanics.")
    sub = parser.add_subparsers(dest="command", required=True)
    run = sub.add_parser("run", help="run one case")
    run.add_argument("case_dir", type=Path)
    run.add_argument("--offline", action="store_true", help="use findings.offline.json instead of calling Savant")
    run.add_argument("--findings", type=Path, help="explicit findings JSON file")
    run.add_argument("--out", type=Path, default=None, help="output directory (default: <case>/out)")
    args = parser.parse_args(argv)

    case_dir: Path = args.case_dir
    if not (case_dir / "case.json").is_file():
        print(f"not a case directory: {case_dir}", file=sys.stderr)
        return 1

    if args.findings:
        findings = json.loads(args.findings.read_text(encoding="utf-8"))
    elif args.offline:
        findings = json.loads((case_dir / "findings.offline.json").read_text(encoding="utf-8"))
    else:
        from .savant import extract

        manifest = json.loads((case_dir / "case.json").read_text(encoding="utf-8"))
        findings = extract(case_dir, manifest)

    result = run_gate(case_dir, findings)
    out_dir = args.out or case_dir / "out"
    out_dir.mkdir(parents=True, exist_ok=True)

    # Keep exactly what the model proposed next to what the gate accepted.
    (out_dir / "findings.json").write_text(json.dumps(findings, indent=2, ensure_ascii=False), encoding="utf-8")

    print(_summary(result))

    if result.coverage_issues:
        (out_dir / "conflicts.md").write_text(render_conflicts(result), encoding="utf-8")
        print(f"no calendar published; see {out_dir / 'conflicts.md'}")
        return result.exit_code

    if not result.verified:
        (out_dir / "conflicts.md").write_text(render_conflicts(result), encoding="utf-8")
        print(f"no dates published; see {out_dir / 'conflicts.md'}")
        return result.exit_code

    (out_dir / "calendar.md").write_text(render_calendar(result), encoding="utf-8")
    (out_dir / "proofs.json").write_text(proofs(result), encoding="utf-8")
    if result.refusals:
        (out_dir / "conflicts.md").write_text(render_conflicts(result), encoding="utf-8")
    print(f"wrote {out_dir / 'calendar.md'}, {out_dir / 'proofs.json'}" + (f", {out_dir / 'conflicts.md'}" if result.refusals else ""))
    return result.exit_code


if __name__ == "__main__":
    raise SystemExit(main())
