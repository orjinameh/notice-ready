import Link from "next/link";
import { notFound } from "next/navigation";

import { Glossary } from "@/components/glossary";
import { ResultView } from "@/components/result-view";
import { runGate } from "@/lib/gate";
import { loadAnyCase } from "@/lib/load-case";
import { duplicatePremises } from "@/lib/portfolio";

export default async function CasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const input = await loadAnyCase(id);
  if (!input) notFound();

  const result = runGate(input);
  const duplicates = id === "portfolio-001" ? duplicatePremises(result.verified) : [];

  return (
    <main>
      <p className="mono">
        <Link href="/">&larr; all examples</Link>
      </p>
      <h1>{id}</h1>
      {input.manifest.note ? <p className="lede">{input.manifest.note}</p> : null}
      <p className="note">
        Green means we could prove it. Amber means a person should look. Red means we couldn&apos;t even read everything.
        Exit codes: 0 = all clear, 2 = needs a human, 3 = stopped.
      </p>
      <div className="actions">
        <a className="button secondary" href={`/api/calendar/${id}`}>
          Add the deadline to your calendar (.ics)
        </a>
        <a className="button secondary" href={`/api/notice/${id}`}>
          Draft the notice letter
        </a>
      </div>
      <ResultView result={result} duplicates={duplicates} compactLedger={id === "portfolio-001"} />
      <Glossary />
    </main>
  );
}
