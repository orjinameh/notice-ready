"use client";

import { useRef, useState } from "react";

import type { GateResult } from "@/lib/types";

import { EmptyProof } from "./empty-proof";
import { ResultView } from "./result-view";

interface Upload {
  name: string;
  executed: string;
  text: string;
}

const MAX_UPLOAD_CHARS = 2_000_000;
const MIN_BUSY_MS = 550;

export function Playground({ cases }: { cases: string[] }) {
  const [caseId, setCaseId] = useState(cases[0] ?? "case-001");
  const [mode, setMode] = useState<"offline" | "live">("offline");
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<"case" | "upload" | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<GateResult | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  async function post(body: unknown, label: string, action: "case" | "upload") {
    const started = Date.now();
    setBusy(label);
    setBusyAction(action);
    setError("");
    setResult(null);
    try {
      const response = await fetch("/api/run", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? response.statusText);
      setResult(payload.result as GateResult);
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (caught) {
      setError((caught as Error).message);
    } finally {
      // Keep the loading state on screen long enough to be perceived.
      const elapsed = Date.now() - started;
      if (elapsed < MIN_BUSY_MS) await new Promise((resolve) => setTimeout(resolve, MIN_BUSY_MS - elapsed));
      setBusy(null);
      setBusyAction(null);
    }
  }

  async function onFiles(list: FileList | null) {
    if (!list) return;
    const next: Upload[] = [];
    for (const file of Array.from(list)) {
      next.push({ name: file.name, executed: "", text: await file.text() });
    }
    setUploads(next);
    setError("");
  }

  const uploadChars = uploads.reduce((total, upload) => total + upload.text.length, 0);
  const missingDates = uploads.some((upload) => !upload.executed);
  const tooLarge = uploadChars > MAX_UPLOAD_CHARS;
  const running = busy !== null;

  return (
    <>
      <section className="panel" aria-busy={running}>
        <h2>Try an example</h2>
        <p className="note">
          Replay is instant and uses a saved answer. Live asks Savant to read the documents now. Either way, a
          separate checker decides what gets published - it never trusts the AI&apos;s math.
        </p>
        <div className="row">
          <label className="field">
            Case
            <select value={caseId} onChange={(event) => setCaseId(event.target.value)} disabled={running}>
              {cases.map((id) => (
                <option key={id} value={id}>
                  {id}
                </option>
              ))}
            </select>
          </label>
          <div className="field">
            Mode
            <div className="segmented" role="group" aria-label="Run mode">
              <button type="button" aria-pressed={mode === "offline"} onClick={() => setMode("offline")} disabled={running}>
                Replay (instant)
              </button>
              <button type="button" aria-pressed={mode === "live"} onClick={() => setMode("live")} disabled={running}>
                Ask Savant (slow)
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              post({ caseId, mode }, mode === "live" ? "Savant is reading - this can take a few minutes" : "Replaying a saved answer", "case")
            }
            disabled={running}
          >
            {busyAction === "case" ? (
              <>
                <span className="spinner on-dark" aria-hidden="true" /> Running
              </>
            ) : (
              "Show me"
            )}
          </button>
        </div>
      </section>

      <section className="panel" aria-busy={running}>
        <h2>Use your own lease</h2>
        <p className="note">
          Text files only for now (.md, .txt). Give each file the date it was signed - the newest document wins.
          Your files are read by Savant.
        </p>
        <label
          className={`dropzone${dragging ? " dragging" : ""}`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            void onFiles(event.dataTransfer.files);
          }}
        >
          <input
            type="file"
            multiple
            accept=".md,.txt,.markdown,text/plain,text/markdown"
            onChange={(event) => void onFiles(event.target.files)}
            disabled={running}
          />
          <strong>Drop your lease files here</strong>
          <span>or click to choose &middot; .md and .txt &middot; PDFs aren&apos;t supported yet</span>
        </label>

        {uploads.length > 0 ? (
          <>
            <table className="upload-table" style={{ marginTop: 16 }}>
              <thead>
                <tr>
                  <th>File</th>
                  <th>Signed on</th>
                  <th>Size</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {uploads.map((upload, index) => (
                  <tr key={`${upload.name}-${index}`}>
                    <td className="mono">{upload.name}</td>
                    <td>
                      <input
                        type="date"
                        value={upload.executed}
                        disabled={running}
                        onChange={(event) => {
                          const next = [...uploads];
                          next[index] = { ...upload, executed: event.target.value };
                          setUploads(next);
                        }}
                      />
                    </td>
                    <td className="mono">{upload.text.length.toLocaleString()} chars</td>
                    <td>
                      <button
                        type="button"
                        className="icon-button"
                        disabled={running}
                        onClick={() => setUploads(uploads.filter((_, position) => position !== index))}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {tooLarge ? (
              <p className="note">
                Too large: {uploadChars.toLocaleString()} characters (max {MAX_UPLOAD_CHARS.toLocaleString()}).
              </p>
            ) : null}
            {missingDates ? <p className="note">Set an execution date for every document.</p> : null}

            <div className="row">
              <button type="button" className="button secondary" onClick={() => setUploads([])} disabled={running}>
                Clear all
              </button>
              <button
                type="button"
                disabled={running || missingDates || tooLarge}
                onClick={() =>
                  post(
                    {
                      documents: uploads.map((upload) => ({ path: upload.name, executed: upload.executed, text: upload.text })),
                      mode: "live",
                    },
                    "Savant is reading your documents - this can take a few minutes",
                    "upload",
                  )
                }
              >
                {busyAction === "upload" ? (
                  <>
                    <span className="spinner on-dark" aria-hidden="true" /> Running
                  </>
                ) : (
                  "Ask Savant"
                )}
              </button>
            </div>
          </>
        ) : null}
      </section>

      <div className="status" aria-live="polite">
        {busy ? (
          <>
            <span className="spinner" aria-hidden="true" /> {busy}
          </>
        ) : result ? (
          "Done - here's what the checker decided."
        ) : (
          ""
        )}
      </div>

      {busy ? (
        <div className="skeleton-stack" aria-hidden="true">
          <div className="skeleton" style={{ width: "55%" }} />
          <div className="skeleton" style={{ width: "80%" }} />
          <div className="skeleton" style={{ width: "40%" }} />
        </div>
      ) : null}

      {error ? (
        <div className="notice" role="alert">
          {error}
        </div>
      ) : null}

      <div ref={resultRef} className="result-anchor">
        {result ? (
          <div className="result-enter">
            <ResultView result={result} compactLedger={result.documents.length > 50} />
          </div>
        ) : busy ? null : (
          <EmptyProof label="Pick an example, or drop in a lease, to see the result." />
        )}
      </div>
    </>
  );
}
