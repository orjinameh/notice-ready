import { extractText, getDocumentProxy } from "unpdf";

/** Extract text per page from a PDF, so quotes can be verified against the page they cite. */
export async function pdfPages(buffer: Uint8Array): Promise<string[]> {
  const pdf = await getDocumentProxy(buffer);
  const { text } = await extractText(pdf, { mergePages: false });
  return text;
}
