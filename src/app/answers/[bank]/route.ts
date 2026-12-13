import { getBank, getBankMetas } from "@/lib/content";

export function generateStaticParams() {
  return getBankMetas().map((b) => ({ bank: b.id }));
}

/** Full answers (with Python versions and follow-up answers) for one bank, keyed by question id. Drill and mock load these only when a card is revealed. */
export async function GET(_req: Request, { params }: RouteContext<"/answers/[bank]">) {
  const { bank } = await params;
  const b = getBank(bank);
  if (!b) return Response.json({ error: "unknown bank" }, { status: 404 });
  return Response.json(
    Object.fromEntries(b.questions.map((q) => [q.id, { answer: q.answer, codePython: q.codePython, followUps: q.followUps }])),
  );
}
