/**
 * Savant extraction (live mode).
 *
 * Text documents are sent inline; PDFs are sent as file parts. Savant only
 * proposes findings - lib/gate.ts decides what survives.
 */

import fs from "node:fs";
import path from "node:path";

import OpenAI from "openai";

import type { Findings, Manifest } from "./types";

const BASE_URL = "https://api.subq.ai/v1";
const MODEL = "subq-savant-latest";

const INSTRUCTIONS = `You are a lease analyst. Read the attached lease documents and return JSON only.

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
}`;

export function parseJson(text: string): Findings {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error(`Savant did not return JSON: ${text.slice(0, 200)}`);
  }
  return JSON.parse(text.slice(start, end + 1)) as Findings;
}

export async function extract(dir: string, manifest: Manifest, documents: Record<string, string>): Promise<Findings> {
  const apiKey = process.env.SUBQ_API_KEY;
  if (!apiKey) throw new Error("SUBQ_API_KEY is not set");

  const client = new OpenAI({ apiKey, baseURL: BASE_URL });

  const blocks = manifest.documents.map((entry) => {
    const text = documents[entry.path] ?? fs.readFileSync(path.join(dir, entry.path), "utf8");
    return `--- ${entry.path} (executed ${entry.executed}) ---\n${text}`;
  });
  const prompt = `${INSTRUCTIONS}\n\nManifest:\n${JSON.stringify(manifest, null, 2)}\n\n${blocks.join("\n\n")}`;

  const pdfs = manifest.documents
    .filter((entry) => entry.path.toLowerCase().endsWith(".pdf"))
    .map((entry) => ({
      type: "file" as const,
      filename: path.basename(entry.path),
      file_data: fs.readFileSync(path.join(dir, entry.path)).toString("base64"),
    }));

  // The flat file part is a SubQ extension of the OpenAI schema, so it is sent
  // untyped; text-only cases use a plain string.
  const content = pdfs.length === 0 ? prompt : ([{ type: "text", text: prompt }, ...pdfs] as never);

  const completion = await client.chat.completions.create({
    model: MODEL,
    messages: [{ role: "user", content }],
  });

  return parseJson(completion.choices[0]?.message?.content ?? "");
}
