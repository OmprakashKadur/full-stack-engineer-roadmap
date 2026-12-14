import { expect, test } from "vitest";
import { rank } from "./search-rank";

const entry = (t: string, k: string) => ({ t, k, h: t, x: "" });
const titles = (query: string, ...entries: ReturnType<typeof entry>[]) => rank(entries, query).map((e) => e.t);

test("a skill map concept ranks below a question that matches as well", () => {
  const concept = entry("SQL Server", "Skill · Databases");
  const question = entry("SQL vs NoSQL: how do you choose a database?", "Backend · mid");
  expect(titles("sql", concept, question)).toEqual([question.t, concept.t]);
});

test("a skill map concept still ranks above a weaker title match", () => {
  const concept = entry("Closures", "Skill · JavaScript");
  const question = entry("Explain closures in loops", "Frontend · junior");
  expect(titles("closures", question, concept)).toEqual([concept.t, question.t]);
});
