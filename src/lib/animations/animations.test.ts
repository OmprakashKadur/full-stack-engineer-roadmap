import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ANIMATIONS } from "./index";
import { WIDTH } from "./scene";

const dir = path.join(process.cwd(), "content/questions");
const ids = new Set(
  fs.readdirSync(dir).flatMap((f) => ((JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")).questions ?? []) as { id: string }[]).map((q) => q.id)),
);
/** Roughly how wide a text is drawn. */
const width = (text: string, size: number, mono?: boolean) => text.length * size * (mono ? 0.6 : 0.5);

it("uses each id once", () => {
  expect(new Set(ANIMATIONS.map((a) => a.id)).size).toBe(ANIMATIONS.length);
});

describe.each(ANIMATIONS.map((a) => [a.id, a] as const))("%s", (_, a) => {
  it("points to questions that exist", () => {
    expect(a.questions.length).toBeGreaterThan(0);
    expect(a.questions.filter((q) => !ids.has(q))).toEqual([]);
  });

  it("has steps that can be read in one go", () => {
    expect(a.steps.length).toBeGreaterThanOrEqual(5);
    expect(a.steps.filter((s) => s.say.split(/\s+/).length > 60).map((s) => s.say)).toEqual([]);
    expect(a.steps.filter((s) => /undefined|NaN|\[object/.test(JSON.stringify(s)))).toEqual([]);
  });

  it("keeps everything inside the picture, and text inside its box", () => {
    const problems: string[] = [];
    a.steps.forEach((step, n) => {
      const seen = new Set<string>();
      for (const s of step.shapes) {
        const where = `step ${n + 1}, ${s.id}`;
        if (seen.has(s.id)) problems.push(`${where}: id used twice`);
        seen.add(s.id);
        if (s.t === "box") {
          if (s.x < 0 || s.y < 0 || s.x + s.w > WIDTH || s.y + s.h > a.height) problems.push(`${where}: box outside`);
          if (width(s.text ?? "", s.size ?? 13, s.mono) > s.w - 4) problems.push(`${where}: "${s.text}" too long for its box`);
          if (width(s.sub ?? "", 11) > s.w - 4) problems.push(`${where}: "${s.sub}" too long for its box`);
        } else if (s.t === "text") {
          const w = width(s.text, s.size ?? 13, s.mono);
          const left = s.at === "start" ? s.x : s.at === "end" ? s.x - w : s.x - w / 2;
          if (left < 0 || left + w > WIDTH || s.y < 5 || s.y > a.height - 4) problems.push(`${where}: "${s.text}" outside`);
        } else if ([s.x1, s.x2].some((v) => v < 0 || v > WIDTH) || [s.y1, s.y2].some((v) => v < 0 || v > a.height)) problems.push(`${where}: line outside`);
      }
    });
    expect(problems).toEqual([]);
  });
});
