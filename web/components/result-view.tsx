import type { PremisesConflict } from "@/lib/portfolio";
import type { GateResult } from "@/lib/types";

import { AlertMark, BlockMark, CheckMark } from "./icons";

interface OtherRead {
  date: string;
  value: number;
  unit: string;
  source: string;
}

export function ResultView({
  result,
  duplicates = [],
  compactLedger = false,
}: {
  result: GateResult;
  duplicates?: PremisesConflict[];
  compactLedger?: boolean;
}) {
  const unread = result.documents.filter((record) => record.status === "unread").length;
  const ledger = compactLedger ? result.documents.filter((record) => record.status !== "applied") : result.documents;
  const applied = result.documents.length - ledger.length;
  const plural = (count: number) => (count === 1 ? "" : "s");

  const verdict =
    result.coverageIssues.length > 0
      ? {
          tone: "bad",
          title: "Stopped - nothing was published",
          text: "At least one document couldn't be read or accounted for. A calendar that silently misses an amendment is worse than no calendar.",
        }
      : result.refusals.length > 0
        ? {
            tone: "warn",
            title: `Needs a human: ${result.refusals.length} thing${plural(result.refusals.length)} didn't add up`,
            text: "We found something, but we couldn't prove which answer is right. The reason is under each one.",
          }
        : {
            tone: "ok",
            title: `${result.verified.length} thing${plural(result.verified.length)} checked out`,
            text: "Every answer matched an exact quote, the newest controlling document, and the math.",
          };

  return (
    <>
      <div className={`verdict ${verdict.tone}`}>
        <span className="verdict-mark">
          {verdict.tone === "ok" ? <CheckMark /> : verdict.tone === "warn" ? <AlertMark /> : <BlockMark />}
        </span>
        <div>
          <h2>{verdict.title}</h2>
          <p>{verdict.text}</p>
        </div>
      </div>

      <p className="meta">
        <span>
          documents read <strong>{result.documents.length}</strong>
        </span>
        <span>
          proved <strong>{result.verified.length}</strong>
        </span>
        <span>
          for a human <strong>{result.refusals.length}</strong>
        </span>
        <span>
          unreadable <strong>{unread}</strong>
        </span>
        <span title="0 = all clear, 2 = needs a human, 3 = stopped">
          exit code <strong>{result.exitCode}</strong>
        </span>
      </p>

      {duplicates.length > 0 ? (
        <>
          <h2>Same address, two different deadlines</h2>
          <p className="note">Two leases cover the same space but disagree about the deadline. You only see this when every lease is read together.</p>
          {duplicates.map((conflict) => (
            <div className="refusal" key={conflict.premises}>
              <h3>{conflict.premises}</h3>
              <p>{conflict.leases.map((lease, index) => `${lease} (${conflict.deadlines[index]})`).join(" vs. ")}</p>
            </div>
          ))}
        </>
      ) : null}

      <h2>What we could prove</h2>
      {result.verified.length === 0 ? (
        <p className="note">Nothing could be proved in this run.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>What</th>
              <th>The answer</th>
              <th>Where it comes from</th>
            </tr>
          </thead>
          <tbody>
            {result.verified.map((item) => {
              const otherReads = (item.proof.otherReads ?? []) as OtherRead[];
              return (
                <tr key={item.itemId}>
                  <td>{item.label}</td>
                  <td className="value">{item.value}</td>
                  <td className="source">
                    {String(item.proof.governing)} ({String(item.proof.executed)})
                    {otherReads.length > 0 ? (
                      <>
                        <br />
                        an older document said {otherReads[0].date}
                      </>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      {result.refusals.length > 0 ? (
        <>
          <h2>What we couldn&apos;t prove</h2>
          {result.refusals.map((refusal) => (
            <div className="refusal" key={refusal.itemId}>
              <h3>
                {refusal.kind === "conflict" ? "DOCUMENTS DISAGREE" : "CLAIM DOESN'T CHECK OUT"} · {refusal.itemId}
              </h3>
              <p>{refusal.reason}</p>
            </div>
          ))}
        </>
      ) : null}

      {result.coverageIssues.length > 0 ? (
        <>
          <h2>What we couldn&apos;t read</h2>
          <p className="note">No calendar is published while any document is unaccounted for.</p>
          {result.coverageIssues.map((issue) => (
            <div className="refusal" key={issue}>
              <p>{issue}</p>
            </div>
          ))}
        </>
      ) : null}

      <h2>Every document, accounted for</h2>
      <p className="note">
        {compactLedger
          ? `${applied} documents were used and checked. Only the exceptions are listed below.`
          : "Each document is either used, set aside with a reason, or blocks the result. Nothing is skipped silently."}
      </p>
      <table>
        <thead>
          <tr>
            <th>Document</th>
            <th>Signed</th>
            <th>Status</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {ledger.map((record) => (
            <tr key={record.path}>
              <td className="mono">{record.path}</td>
              <td className="mono">{record.executed}</td>
              <td>{record.status}</td>
              <td className="source">{record.reason}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
