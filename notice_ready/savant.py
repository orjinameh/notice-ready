"""Savant extraction (live mode).

Text documents are sent inline; PDFs are sent as file parts. Savant only
proposes findings - notice_ready.gate decides what survives.
"""

from __future__ import annotations

import base64
import json
import os
from pathlib import Path

BASE_URL = "https://api.subq.ai/v1"
MODEL = "subq-savant-latest"

INSTRUCTIONS = """You are a lease analyst. Read the attached lease documents and return JSON only.

Find every item that carries a deadline or defines how a notice must be delivered:
- renewal / extension / termination option notice deadlines
- audit or objection deadlines
- landlord notice address, tenant notice address, required notice method
- the premises address

For each item quote the EXACT text that supports it, copied from the document, and name the section.
For dates, give the anchor (the date the clock runs from, e.g. term expiration), every lead time you
found for that item (from every document, including superseded ones), and the deadline you believe
is correct. For addresses and methods, list every document that states a value.

Every item MUST declare "governing": the path of the document that controls it. That is normally the
latest executed document that addresses the item; when two documents conflict and nothing resolves
which controls, still declare the one you believe controls and list the other under the same item.
"proposed" must be the value from that governing document.

Account for EVERY document in the manifest. If a document is unreadable, say so with status "unread".
Never invent a quote: if you cannot quote it, do not claim it.

Return this JSON shape:
{
  "documents": [{"path": "...", "status": "applied|irrelevant|unread", "reason": "...",
                 "evidence": {"section": "...", "quote": "..."}}],
  "items": [
    {"id": "...", "kind": "date", "label": "...",
     "anchor": {"date": "YYYY-MM-DD", "quote": "...", "source": "...", "section": "..."},
     "leads": [{"value": 9, "unit": "months", "quote": "...", "source": "...", "section": "..."}],
     "governing": "...", "proposed": "YYYY-MM-DD"},
    {"id": "...", "kind": "value", "label": "...",
     "sources": [{"source": "...", "section": "...", "quote": "...", "value": "..."}],
     "governing": "...", "proposed": "..."}
  ]
}"""


def parse_json(text: str) -> dict:
    start, end = text.find("{"), text.rfind("}")
    if start == -1 or end == -1:
        raise ValueError(f"Savant did not return JSON: {text[:200]!r}")
    return json.loads(text[start : end + 1])


def extract(case_dir: Path, manifest: dict) -> dict:
    from dotenv import load_dotenv
    from openai import OpenAI

    load_dotenv()
    api_key = os.environ.get("SUBQ_API_KEY")
    if not api_key:
        raise SystemExit("SUBQ_API_KEY is not set (put it in .env or export it)")

    client = OpenAI(api_key=api_key, base_url=BASE_URL)
    content: list[dict] = [
        {"type": "text", "text": INSTRUCTIONS + "\n\nManifest:\n" + json.dumps(manifest, indent=2)}
    ]
    for entry in manifest["documents"]:
        path = case_dir / entry["path"]
        if path.suffix.lower() == ".pdf":
            content.append(
                {
                    "type": "file",
                    "filename": path.name,
                    "file_data": base64.b64encode(path.read_bytes()).decode("ascii"),
                }
            )
        else:
            content.append({"type": "text", "text": f"\n--- {entry['path']} ---\n{path.read_text(encoding='utf-8')}"})

    completion = client.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": content}],
    )
    return parse_json(completion.choices[0].message.content or "")
