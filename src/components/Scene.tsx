import { WIDTH, type BoxShape, type LineShape, type Shape, type TextShape, type Tone } from "@/lib/animations/scene";

/*
 * Draws one step of an animation. Shapes are placed with a CSS transform, so a shape that keeps its id moves smoothly
 * to its new place; see `.scene` in globals.css. No state and no events, so it also works as a still picture.
 */

const BOX: Record<Tone, { fill: string; stroke: string; ink: string; width: number }> = {
  plain: { fill: "var(--paper)", stroke: "var(--ink-soft)", ink: "var(--ink)", width: 1.2 },
  mark: { fill: "var(--marker)", stroke: "var(--marker-ink)", ink: "var(--marker-ink)", width: 1.6 },
  done: { fill: "var(--sheet)", stroke: "var(--ok)", ink: "var(--ok)", width: 2.4 },
  bad: { fill: "var(--sheet)", stroke: "var(--correct)", ink: "var(--correct)", width: 2.4 },
  info: { fill: "var(--sheet)", stroke: "var(--learn)", ink: "var(--learn)", width: 1.8 },
  dim: { fill: "var(--sheet)", stroke: "var(--rule)", ink: "var(--ink-soft)", width: 1.2 },
};
const INK: Record<Tone, string> = {
  plain: "var(--ink)",
  mark: "var(--ink)",
  done: "var(--ok)",
  bad: "var(--correct)",
  info: "var(--learn)",
  dim: "var(--ink-soft)",
};
const LINE: Record<Tone, string> = { ...INK, plain: "var(--ink-soft)", dim: "var(--rule)" };

function Box({ x, y, w, h, text, sub, tone = "plain", r = 6, size = 13, mono, hollow }: BoxShape) {
  const look = BOX[tone];
  return (
    <g className="scene-move" style={{ transform: `translate(${x}px, ${y}px)` }}>
      <rect
        width={w}
        height={h}
        rx={r}
        fill={hollow ? "none" : look.fill}
        stroke={look.stroke}
        strokeWidth={look.width}
        strokeDasharray={hollow ? "4 4" : undefined}
      />
      {text ? (
        <text
          x={w / 2}
          y={h / 2 - (sub ? 6 : 0)}
          dy="0.35em"
          textAnchor="middle"
          fontSize={size}
          fontWeight={tone === "mark" || tone === "done" ? 700 : 500}
          fill={look.ink}
          className={mono ? "font-mono" : undefined}
          xmlSpace="preserve"
        >
          {text}
        </text>
      ) : null}
      {sub ? (
        <text x={w / 2} y={h / 2 + 9} dy="0.35em" textAnchor="middle" fontSize={11} fill={look.ink}>
          {sub}
        </text>
      ) : null}
    </g>
  );
}

function Line({ x1, y1, x2, y2, tone = "plain", dashed, head = true, width = 1.6 }: LineShape) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const size = 7 + width;
  const corner = (turn: number) => `${x2 - size * Math.cos(angle + turn)},${y2 - size * Math.sin(angle + turn)}`;
  // The line stops inside the head, so that its square end doesn't stick out at the tip.
  const back = head ? size * 0.7 : 0;
  return (
    <g className="scene-new">
      <line
        x1={x1}
        y1={y1}
        x2={x2 - back * Math.cos(angle)}
        y2={y2 - back * Math.sin(angle)}
        stroke={LINE[tone]}
        strokeWidth={width}
        strokeDasharray={dashed ? "4 4" : undefined}
      />
      {head ? <path d={`M${x2},${y2} L${corner(0.45)} L${corner(-0.45)} z`} fill={LINE[tone]} /> : null}
    </g>
  );
}

/** The outline in the paper's colour keeps the text readable where a line passes behind it. */
function Label({ x, y, text, size = 13, bold, mono, at = "middle", tone = "plain" }: TextShape) {
  return (
    <g className="scene-move" style={{ transform: `translate(${x}px, ${y}px)` }}>
      <text dy="0.35em" textAnchor={at} fontSize={size} fontWeight={bold ? 700 : 400} fill={INK[tone]} stroke="var(--sheet)" strokeWidth={4} paintOrder="stroke" className={mono ? "font-mono" : undefined} xmlSpace="preserve">
        {text}
      </text>
    </g>
  );
}

export function Scene({ shapes, height, className = "" }: { shapes: Shape[]; height: number; className?: string }) {
  return (
    <svg viewBox={`0 0 ${WIDTH} ${height}`} aria-hidden className={`scene block h-auto w-full font-sans ${className}`}>
      {shapes.map((s) => (s.t === "box" ? <Box key={s.id} {...s} /> : s.t === "line" ? <Line key={s.id} {...s} /> : <Label key={s.id} {...s} />))}
    </svg>
  );
}
