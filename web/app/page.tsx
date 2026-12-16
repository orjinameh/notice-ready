import Link from "next/link";

import { CoverageMockup, ProofMockup, RefusalMockup } from "@/components/mockups";
import { hasPortfolio, listCases, portfolioStats } from "@/lib/load-case";

const SUMMARIES: Record<string, { text: string; outcome: string; tone: string }> = {
  "case-001": {
    text: "A normal lease with two amendments. We find the renewal date, both notice addresses, and ignore an amendment that only changes parking.",
    outcome: "all clear",
    tone: "badge",
  },
  "case-002": {
    text: "Two parts of the same lease disagree about the notice period. We refuse to pick one.",
    outcome: "needs a human",
    tone: "badge warn",
  },
  "case-003": {
    text: "The AI claims a sentence that isn't in the lease. That claim gets thrown out.",
    outcome: "needs a human",
    tone: "badge warn",
  },
  "case-004": {
    text: "One amendment is a scan we can't read. Nothing is published until a person reads it.",
    outcome: "stopped",
    tone: "badge bad",
  },
};

export default function Home() {
  const cases = listCases();
  const portfolio = hasPortfolio();
  const stats = portfolioStats();

  return (
    <main>
      <section className="hero">
        <p className="eyebrow">SubQ Savant · Contextmaxxing</p>
        <h1>No proof, no date.</h1>
        <p className="lede">
          Give NoticeReady a lease and it tells you the exact day you must act - but only when it can show you
          why. It reads every page, checks the numbers, and if two documents disagree it says so instead of
          guessing.
        </p>
        <div className="actions">
          <Link className="button" href="/play">
            Try it yourself
          </Link>
          {portfolio ? (
            <Link className="button secondary" href="/cases/portfolio-001">
              See the {stats?.leases ?? ""}-lease portfolio
            </Link>
          ) : (
            <Link className="button secondary" href="/cases/case-001">
              See an example
            </Link>
          )}
        </div>
      </section>

      <section className="bento" aria-label="How the gate works">
        <ProofMockup />
        <RefusalMockup />
        {stats ? <CoverageMockup accounted={stats.documents} total={stats.documents} /> : null}
      </section>

      {stats ? (
        <p className="note mono">
          {stats.leases} leases &middot; {stats.documents} documents &middot; {Math.round(stats.tokens / 1000)}k tokens in one pass
        </p>
      ) : null}

      <section className="steps" aria-label="How it works">
        <div className="step">
          <span className="step-n">1</span>
          <h3>Read everything</h3>
          <p>Savant reads the lease and every amendment, not just the page that looks relevant.</p>
        </div>
        <div className="step">
          <span className="step-n">2</span>
          <h3>Check the math</h3>
          <p>The date is recalculated from the quoted numbers. The AI&apos;s own arithmetic is never trusted.</p>
        </div>
        <div className="step">
          <span className="step-n">3</span>
          <h3>Show it or stop</h3>
          <p>If two documents disagree, you get the conflict - not a guess.</p>
        </div>
      </section>

      <h2>Examples you can open</h2>
      <ul className="cards">
        {cases.map((id) => {
          const summary = SUMMARIES[id] ?? { text: "Lease example.", outcome: "example", tone: "badge" };
          return (
            <li key={id} className="card">
              <h3>{id}</h3>
              <p>{summary.text}</p>
              <p>
                <span className={summary.tone}>{summary.outcome}</span>
              </p>
              <Link className="card-link" href={`/cases/${id}`}>
                Open it &rarr;
              </Link>
            </li>
          );
        })}
        {portfolio ? (
          <li className="card">
            <h3>portfolio-001</h3>
            <p>
              {stats?.leases ?? "Many"} leases and {stats?.documents ?? "hundreds of"} documents read together.
              Some deadlines are buried at the very end, and some addresses are leased twice.
            </p>
            <p>
              <span className="badge warn">needs a human</span>
            </p>
            <Link className="card-link" href="/cases/portfolio-001">
              Open the portfolio &rarr;
            </Link>
          </li>
        ) : null}
      </ul>
    </main>
  );
}
