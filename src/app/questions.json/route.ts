import { getAllBanks } from "@/lib/content";

/** Every question with its bank id and rubric, for the drill and mock pages. Prerendered at build time and fetched in
 * the browser, so those pages (and links that prefetch them) stay small. Full answers are left out (answer is "") and
 * load per bank from /answers/<bank> when a card is revealed. */
export function GET() {
  return Response.json(
    getAllBanks().flatMap((b) =>
      b.questions.map((q) => ({ ...q, answer: "", codePython: undefined, bank: b.id })),
    ),
  );
}
