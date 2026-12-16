import { Playground } from "@/components/playground";
import { hasPortfolio, listCases } from "@/lib/load-case";

export default function PlayPage() {
  const cases = [...listCases(), ...(hasPortfolio() ? ["portfolio-001"] : [])];
  return (
    <main>
      <h1>Playground</h1>
      <p className="lede">
        Run the shipped cases in either mode, or send your own lease and amendments through Savant and the gate.
        A refusal is a result: it means the gate could not prove a value.
      </p>
      <Playground cases={cases} />
    </main>
  );
}
