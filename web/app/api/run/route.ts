import { NextResponse } from "next/server";

import { runGate } from "@/lib/gate";
import { loadCaseSource, loadFindings, type CaseSource } from "@/lib/load-case";
import { extract } from "@/lib/savant";

export const maxDuration = 300;

interface UploadedDocument {
  path: string;
  executed: string;
  text: string;
}

function fromUploads(uploads: UploadedDocument[]): CaseSource | string {
  const documents: Record<string, string> = {};
  const manifestDocuments: Array<{ path: string; executed: string }> = [];
  for (const upload of uploads) {
    if (typeof upload.path !== "string" || typeof upload.text !== "string") return "each document needs a path and text";
    if (upload.path in documents) return `duplicate document name ${upload.path}`;
    documents[upload.path] = upload.text;
    manifestDocuments.push({ path: upload.path, executed: typeof upload.executed === "string" ? upload.executed : "" });
  }
  return { dir: process.cwd(), manifest: { case: "upload", documents: manifestDocuments }, documents };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }

  const { caseId, mode = "offline", documents: uploads } = (body ?? {}) as {
    caseId?: string;
    mode?: string;
    documents?: UploadedDocument[];
  };

  let source: CaseSource;
  if (caseId) {
    const loaded = await loadCaseSource(caseId);
    if (!loaded) return NextResponse.json({ error: `unknown case ${caseId}` }, { status: 404 });
    source = loaded;
  } else if (Array.isArray(uploads) && uploads.length > 0) {
    const built = fromUploads(uploads);
    if (typeof built === "string") return NextResponse.json({ error: built }, { status: 400 });
    source = built;
  } else {
    return NextResponse.json({ error: "provide a caseId or documents" }, { status: 400 });
  }

  if (mode === "live") {
    try {
      const findings = await extract(source.dir, source.manifest, source.documents);
      return NextResponse.json({ mode, result: runGate({ ...source, findings }) });
    } catch (error) {
      return NextResponse.json({ error: (error as Error).message }, { status: 502 });
    }
  }

  if (!caseId) return NextResponse.json({ error: "offline mode needs a caseId" }, { status: 400 });
  const findings = loadFindings(caseId);
  if (!findings) return NextResponse.json({ error: `no offline findings for ${caseId}` }, { status: 404 });

  return NextResponse.json({ mode: "offline", result: runGate({ ...source, findings }) });
}
