import { parseMermaid } from "beautiful-mermaid";
import ELK, { type ElkEdgeSection, type ElkNode } from "elkjs/lib/elk.bundled.js";

/*
 * Draws a Mermaid flowchart or state diagram as SVG while the site is being built, so nothing extra is sent to the
 * browser and the colours follow the site's theme. beautiful-mermaid reads the source, ELK decides where everything
 * goes, and this file draws it. (beautiful-mermaid's own drawings merge arrows in a way that hides some of them.)
 */

const LINE = 18; // px between lines of text
const CHAR = 7.6; // px per letter, on average, at 14px

const LAYOUT = {
  "elk.algorithm": "layered",
  "elk.direction": "DOWN",
  "elk.edgeRouting": "ORTHOGONAL",
  "elk.hierarchyHandling": "INCLUDE_CHILDREN",
  "elk.layered.cycleBreaking.strategy": "MODEL_ORDER", // what is written first goes at the top
  "elk.layered.considerModelOrder.strategy": "NODES_AND_EDGES",
  "elk.layered.nodePlacement.strategy": "NETWORK_SIMPLEX",
  "elk.layered.spacing.nodeNodeBetweenLayers": "40",
  "elk.layered.spacing.edgeNodeBetweenLayers": "18",
  "elk.spacing.nodeNode": "28",
  "elk.spacing.edgeNode": "20",
  "elk.padding": "[top=8,left=8,bottom=8,right=8]",
  // All positions from the top-left corner of the drawing, whatever box things are in.
  "elk.json.shapeCoords": "ROOT",
  "elk.json.edgeCoords": "ROOT",
};

/** Splits a label into lines of about `max` letters. */
function wrap(text: string, max = 20): string[] {
  const lines: string[] = [];
  for (const word of text.split(/\s+/)) {
    const last = lines.at(-1);
    if (last !== undefined && last.length + word.length < max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

type Shape = "box" | "database" | "queue" | "dot" | "group";
type Item = { id: string; shape: Shape; lines: string[]; x: number; y: number; w: number; h: number };
type Arrow = { path: string; dashed: boolean; both: boolean; label?: { lines: string[]; x: number; y: number; w: number; h: number } };

async function draw(source: string) {
  const { nodes, edges, subgraphs } = parseMermaid(source);
  const info = new Map<string, { shape: Shape; lines: string[] }>();

  const leaf = (id: string): ElkNode => {
    const node = nodes.get(id)!;
    const dot = node.shape === "state-start" || node.shape === "state-end";
    const shape: Shape = dot ? "dot" : node.shape === "cylinder" ? "database" : node.shape === "subroutine" ? "queue" : "box";
    const lines = dot ? [] : wrap(node.label);
    info.set(id, { shape, lines });
    if (dot) return { id, width: 16, height: 16 };
    const width = Math.max(...lines.map((l) => l.length)) * CHAR + (shape === "queue" ? 44 : 32);
    return { id, width, height: lines.length * LINE + (shape === "database" ? 32 : 18) };
  };
  const group = (g: (typeof subgraphs)[number]): ElkNode => {
    info.set(g.id, { shape: "group", lines: [g.label] });
    return {
      id: g.id,
      layoutOptions: { "elk.padding": "[top=34,left=16,bottom=16,right=16]" },
      children: [...g.nodeIds.map(leaf), ...g.children.map(group)],
    };
  };
  const inGroup = new Set<string>();
  const collect = (g: (typeof subgraphs)[number]) => {
    g.nodeIds.forEach((id) => inGroup.add(id));
    g.children.forEach(collect);
  };
  subgraphs.forEach(collect);

  const laid: ElkNode = await new ELK().layout({
    id: "root",
    layoutOptions: LAYOUT,
    children: [...subgraphs.map(group), ...[...nodes.keys()].filter((id) => !inGroup.has(id)).map(leaf)],
    edges: edges.map((e, i) => {
      const lines = e.label ? wrap(e.label, 18) : [];
      return {
        id: String(i),
        sources: [e.source],
        targets: [e.target],
        labels: lines.length
          ? [
              {
                text: e.label,
                width: Math.max(...lines.map((l) => l.length)) * 6.8 + 10,
                height: lines.length * 16 + 4,
                layoutOptions: { "elk.edgeLabels.inline": "true" },
              },
            ]
          : [],
      };
    }),
  });

  const items: Item[] = [];
  const arrows: Arrow[] = [];
  const visit = (n: ElkNode) => {
    const i = info.get(n.id);
    if (i) items.push({ id: n.id, ...i, x: n.x!, y: n.y!, w: n.width!, h: n.height! });
    for (const e of n.edges ?? []) {
      const edge = edges[Number(e.id)];
      const label = e.labels?.[0];
      arrows.push({
        path: rounded(e.sections![0]),
        dashed: edge.style === "dotted",
        both: edge.hasArrowStart,
        label: label && { lines: wrap(label.text!, 18), x: label.x!, y: label.y!, w: label.width!, h: label.height! },
      });
    }
    n.children?.forEach(visit);
  };
  visit(laid);

  const name = (id: string) => nodes.get(id)?.label.trim() || "Start";
  const text = edges.map((e) => `${name(e.source)} to ${name(e.target)}${e.label ? ` (${e.label})` : ""}`);
  return { items, arrows, text, width: Math.ceil(laid.width!), height: Math.ceil(laid.height!) };
}

/** A path along the arrow's corners, with the corners slightly rounded. */
function rounded({ startPoint, bendPoints = [], endPoint }: ElkEdgeSection): string {
  const pts = [startPoint, ...bendPoints, endPoint];
  let d = `M${startPoint.x},${startPoint.y}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [before, at, after] = [pts[i - 1], pts[i], pts[i + 1]];
    const towards = (p: typeof at) => {
      const length = Math.hypot(p.x - at.x, p.y - at.y) || 1;
      const r = Math.min(6, length / 2);
      return `${at.x + ((p.x - at.x) / length) * r},${at.y + ((p.y - at.y) / length) * r}`;
    };
    d += ` L${towards(before)} Q${at.x},${at.y} ${towards(after)}`;
  }
  return `${d} L${endPoint.x},${endPoint.y}`;
}

function Lines({ lines, x, y, size = 14, gap = LINE }: { lines: string[]; x: number; y: number; size?: number; gap?: number }) {
  return (
    <text x={x} textAnchor="middle" fontSize={size} fill="var(--ink)">
      {lines.map((line, i) => (
        <tspan key={i} x={x} y={y + (i - (lines.length - 1) / 2) * gap} dy="0.35em">
          {line}
        </tspan>
      ))}
    </text>
  );
}

function Box({ shape, lines, x, y, w, h }: Item) {
  const look = { fill: "var(--paper)", stroke: "var(--ink-soft)" };
  const cx = x + w / 2;
  if (shape === "dot") return <circle cx={cx} cy={y + h / 2} r={7} fill="var(--ink)" />;
  if (shape === "group")
    return (
      <>
        <rect x={x} y={y} width={w} height={h} rx={8} fill="none" stroke="var(--ink-soft)" strokeDasharray="3 4" />
        <text x={x + 12} y={y + 22} fontSize={13} fontWeight={700} fill="var(--ink-soft)">
          {lines[0]}
        </text>
      </>
    );
  if (shape === "database") {
    const top = `M${x},${y + 7} a${w / 2},7 0 0 1 ${w},0`;
    return (
      <>
        <path d={`${top} v${h - 14} a${w / 2},7 0 0 1 ${-w},0 z`} {...look} />
        <path d={`M${x},${y + 7} a${w / 2},7 0 0 0 ${w},0`} fill="none" stroke={look.stroke} />
        <Lines lines={lines} x={cx} y={y + h / 2 + 5} />
      </>
    );
  }
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx={6} {...look} />
      {shape === "queue" ? <path d={`M${x + 8},${y} v${h} M${x + w - 8},${y} v${h}`} stroke={look.stroke} /> : null}
      <Lines lines={lines} x={cx} y={y + h / 2} />
    </>
  );
}

export async function Diagram({ source }: { source: string }) {
  "use cache";
  const { items, arrows, text, width, height } = await draw(source);
  return (
    <figure className="my-6">
      <div aria-hidden className="overflow-x-auto rounded-lg border border-rule bg-sheet p-4">
        {/* Never larger than life; on a phone, scrolls sideways rather than shrinking until it can't be read. */}
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          className="mx-auto block h-auto max-w-full font-sans"
          style={{ minWidth: Math.min(width, 520) }}
        >
          <defs>
            <marker id="diagram-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
              <path d="M0,0.5 L8,4 L0,7.5 z" fill="var(--ink-soft)" />
            </marker>
          </defs>
          {items.filter((i) => i.shape === "group").map((i) => <Box key={i.id} {...i} />)}
          {arrows.map((a, i) => (
            <path
              key={i}
              d={a.path}
              fill="none"
              stroke="var(--ink-soft)"
              strokeWidth={1.4}
              strokeDasharray={a.dashed ? "5 4" : undefined}
              markerEnd="url(#diagram-arrow)"
              markerStart={a.both ? "url(#diagram-arrow)" : undefined}
            />
          ))}
          {items.filter((i) => i.shape !== "group").map((i) => <Box key={i.id} {...i} />)}
          {arrows.map(({ label }, i) =>
            label ? (
              <g key={i}>
                <rect x={label.x} y={label.y} width={label.w} height={label.h} fill="var(--sheet)" />
                <Lines lines={label.lines} x={label.x + label.w / 2} y={label.y + label.h / 2} size={12.5} gap={16} />
              </g>
            ) : null,
          )}
        </svg>
      </div>
      {/* A drawing says nothing to a screen reader, so list the arrows as text. */}
      <figcaption className="sr-only">
        Diagram:
        <ul>
          {text.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
