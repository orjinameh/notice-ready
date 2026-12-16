import { runGate } from "@/lib/gate";
import { loadAnyCase } from "@/lib/load-case";
import { buildNotice } from "@/lib/notice";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const input = await loadAnyCase(id);
  if (!input) return new Response(`unknown case ${id}`, { status: 404 });

  const result = runGate(input);
  const notice = buildNotice(result);
  if (!notice) {
    const reason =
      result.coverageIssues.length > 0
        ? "a document could not be read"
        : result.refusals.length > 0
          ? `${result.refusals.length} item(s) could not be proved`
          : "a required field (deadline, landlord address, method or premises) is missing";
    return new Response(`No notice drafted: ${reason}. The letter is built only from fully verified fields.\n`, {
      status: 409,
    });
  }

  return new Response(notice, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "content-disposition": `attachment; filename="${id}-notice.md"`,
    },
  });
}
