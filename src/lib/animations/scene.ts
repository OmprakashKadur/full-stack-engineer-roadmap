/*
 * An animation is a list of steps. Each step is a picture (shapes) and a sentence or two in plain words.
 * A shape that keeps its id from one step to the next moves there smoothly; see src/components/Scene.tsx.
 *
 * Everything is drawn on a canvas 360 units wide, about the width of a phone, so text stays readable there.
 */

export const WIDTH = 360;

/** plain: normal. mark: look here. done: finished or right. bad: wrong or broken. info: second colour. dim: not in play. */
export type Tone = "plain" | "mark" | "done" | "bad" | "info" | "dim";

export type BoxShape = {
  t: "box";
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  text?: string;
  /** second, smaller line */
  sub?: string;
  tone?: Tone;
  /** corner radius */
  r?: number;
  size?: number;
  mono?: boolean;
  /** outline only, dashed: an empty place or a group */
  hollow?: boolean;
};
export type LineShape = {
  t: "line";
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  tone?: Tone;
  dashed?: boolean;
  /** arrow head at the end, on unless false */
  head?: boolean;
  width?: number;
};
export type TextShape = {
  t: "text";
  id: string;
  x: number;
  y: number;
  text: string;
  size?: number;
  bold?: boolean;
  mono?: boolean;
  at?: "start" | "middle" | "end";
  tone?: Tone;
};
export type Shape = BoxShape | LineShape | TextShape;

export type Step = { say: string; shapes: Shape[] };

export type AnimationGroup = "Core basics" | "Systems" | "AI";

export type Animation = {
  id: string;
  group: AnimationGroup;
  title: string;
  /** The whole idea in one or two plain sentences. */
  idea: string;
  height: number;
  steps: Step[];
  /** Markdown: why it works like this and where you meet it. */
  why: string;
  /** What you could say out loud in an interview. */
  interview: string;
  /** Things people often get wrong. */
  mistakes: string[];
  /** Related question ids. */
  questions: string[];
};

type BoxOptions = Partial<Pick<BoxShape, "sub" | "r" | "size" | "mono" | "hollow">>;

export function box(id: string, x: number, y: number, w: number, h: number, text = "", tone: Tone = "plain", o: BoxOptions = {}): BoxShape {
  return { t: "box", id, x, y, w, h, text, tone, ...o };
}

export function arrow(id: string, x1: number, y1: number, x2: number, y2: number, tone: Tone = "plain", o: Partial<Pick<LineShape, "dashed" | "head" | "width">> = {}): LineShape {
  return { t: "line", id, x1, y1, x2, y2, tone, ...o };
}

export function text(id: string, x: number, y: number, value: string, o: Partial<Omit<TextShape, "t" | "id" | "x" | "y" | "text">> = {}): TextShape {
  return { t: "text", id, x, y, text: value, ...o };
}

type CellOptions = {
  w?: number;
  h?: number;
  gap?: number;
  x?: number;
  tone?: (i: number) => Tone;
  /** show 0, 1, 2… under the cells */
  index?: boolean;
  mono?: boolean;
  size?: number;
};

/** Where a row of cells starts and how wide each is, centred unless x is given. */
export function rowLayout(n: number, { w = 34, gap = 4, x }: Pick<CellOptions, "w" | "gap" | "x"> = {}) {
  const left = x ?? (WIDTH - (n * w + (n - 1) * gap)) / 2;
  return { at: (i: number) => left + i * (w + gap), middle: (i: number) => left + i * (w + gap) + w / 2 };
}

/** A row of boxes, such as an array. */
export function cells(prefix: string, values: (string | number)[], y: number, o: CellOptions = {}): Shape[] {
  const { w = 34, h = 34, tone = () => "plain" as Tone, index, mono, size } = o;
  const { at, middle } = rowLayout(values.length, o);
  return values.flatMap((v, i) => {
    const b = box(`${prefix}${i}`, at(i), y, w, h, String(v), tone(i), { mono, size });
    return index ? [b, text(`${prefix}i${i}`, middle(i), y + h + 14, String(i), { size: 11, tone: "dim" })] : [b];
  });
}

export type Message = {
  from: number;
  to: number;
  text: string;
  say: string;
  tone?: Tone;
  /** never arrives */
  lost?: boolean;
  /** what an actor now knows or does, shown under the last message */
  note?: string;
};

const ROW = 34;

/** Steps for "who sends what to whom": one line per actor, one arrow per message, top to bottom. */
export function conversation(actors: string[], intro: string, messages: Message[]): { steps: Step[]; height: number } {
  const w = actors.length > 3 ? 78 : 96;
  const x = (i: number) => w / 2 + 4 + (i * (WIDTH - w - 8)) / (actors.length - 1);
  const height = 60 + messages.length * ROW + 34;
  const base: Shape[] = actors.flatMap((a, i) => [
    arrow(`life${i}`, x(i), 36, x(i), height - 34, "dim", { head: false, dashed: true }),
    box(`actor${i}`, x(i) - w / 2, 6, w, 30, a, "plain", { size: 12 }),
  ]);
  const steps: Step[] = [{ say: intro, shapes: base }];
  messages.forEach((_, now) => {
    const drawn = messages.slice(0, now + 1).flatMap((m, i): Shape[] => {
      const y = 66 + i * ROW;
      const tone: Tone = m.tone ?? (i === now ? "info" : "plain");
      const end = m.lost ? (x(m.from) + x(m.to)) / 2 : x(m.to);
      const middle = (x(m.from) + end) / 2;
      const shapes: Shape[] = [
        arrow(`m${i}`, x(m.from), y, end, y, tone, { head: !m.lost, width: i === now ? 2.4 : 1.4 }),
        text(`t${i}`, middle, y - 8, m.text, { size: 12, bold: i === now, tone }),
      ];
      if (m.lost) shapes.push(text(`x${i}`, end + 8, y, "✕", { size: 15, bold: true, tone: "bad" }));
      return shapes;
    });
    const note = messages[now].note;
    const shapes: Shape[] = [...base, ...drawn];
    if (note) shapes.push(text("note", WIDTH / 2, height - 14, note, { size: 12, bold: true, tone: "done" }));
    steps.push({ say: messages[now].say, shapes });
  });
  return { steps, height };
}
