import { runGate } from "@/lib/gate";
import { toIcs } from "@/lib/ics";
import { loadAnyCase } from "@/lib/load-case";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const input = await loadAnyCase(id);
  if (!input) return new Response(`unknown case ${id}`, { status: 404 });

  const result = runGate(input);
  return new Response(toIcs(result), {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": `attachment; filename="${id}.ics"`,
    },
  });
}
