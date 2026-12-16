"use client";

import { useState } from "react";

const READS = {
  base: { label: "Base lease", date: "2028-12-30", note: "6 months before term end", offset: 62 },
  amended: { label: "Amended", date: "2028-06-30", note: "12 months before term end", offset: 30 },
} as const;

type ReadKey = keyof typeof READS;

export function ProofMockup() {
  const [read, setRead] = useState<ReadKey>("amended");
  const current = READS[read];

  return (
    <div className="mockup">
      <div className="mockup-head">
        <span className="mockup-title">renewal_notice</span>
        <span className="badge">verified</span>
      </div>

      <div className="mockup-tabs" data-active={read} role="group" aria-label="Lease read">
        <span className="mockup-indicator" aria-hidden="true" />
        <button type="button" aria-pressed={read === "base"} onClick={() => setRead("base")}>
          Base lease
        </button>
        <button type="button" aria-pressed={read === "amended"} onClick={() => setRead("amended")}>
          Amended
        </button>
      </div>

      <div className="mockup-date" key={current.date}>
        {current.date}
      </div>
      <div className="mockup-note">{current.note}</div>

      <div className="mockup-track" aria-hidden="true">
        <div className="mockup-track-line" />
        <span className="mockup-dot old" style={{ left: `${READS.base.offset}%` }} />
        <span className="mockup-dot new" style={{ left: `${READS.amended.offset}%` }} />
      </div>
      <div className="mockup-foot">anchor 2029-06-30 &middot; amendment-1.md &sect;2</div>
    </div>
  );
}

export function RefusalMockup() {
  return (
    <div className="mockup">
      <div className="mockup-head">
        <span className="mockup-title">renewal_notice</span>
        <span className="badge warn">refused</span>
      </div>
      <div className="mockup-conflict">
        <div>
          <span>&sect;3.2</span>
          <code>9 months</code>
        </div>
        <div>
          <span>Exhibit F</span>
          <code>180 days</code>
        </div>
      </div>
      <div className="mockup-note">No precedence clause. No date published.</div>
      <div className="mockup-foot">exit 2 &middot; conflict</div>
    </div>
  );
}

export function CoverageMockup({ accounted, total }: { accounted: number; total: number }) {
  const fraction = total === 0 ? 1 : accounted / total;
  return (
    <div className="mockup">
      <div className="mockup-head">
        <span className="mockup-title">coverage</span>
        <span className={fraction === 1 ? "badge" : "badge bad"}>{fraction === 1 ? "complete" : "blocked"}</span>
      </div>
      <div className="ring-wrap">
        <svg className="ring" viewBox="0 0 80 80" aria-hidden="true">
          <circle className="ring-track" cx="40" cy="40" r="32" />
          <circle
            className="ring-value"
            cx="40"
            cy="40"
            r="32"
            pathLength={1}
            style={{ strokeDashoffset: 1 - fraction }}
          />
        </svg>
        <div>
          <div className="mockup-date" style={{ fontSize: 20 }}>
            {accounted} / {total}
          </div>
          <div className="mockup-note">documents accounted for</div>
        </div>
      </div>
      <div className="mockup-foot">no silent skips &middot; unread blocks the calendar</div>
    </div>
  );
}
