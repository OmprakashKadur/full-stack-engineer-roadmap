"use client";

import { togglePart, useHydrated, useProgress } from "@/lib/progress";

type State = "Done" | "Partly done" | "Not done";

// The outline takes the text colour, so it stays visible on the highlighted menu item.
const FILL: Record<State, string> = {
  Done: "border-current bg-ok",
  "Partly done": "border-current bg-linear-to-r from-ok from-50% to-transparent to-50%",
  "Not done": "border-current",
};

function Circle({ state }: { state: State }) {
  return <span role="img" aria-label={state} className={`inline-block h-3 w-3 shrink-0 rounded-full border ${FILL[state]}`} />;
}

/** One sub-topic (concept and part), one row, or a chapter of several rows. */
export function Dot({ concepts, part }: { concepts: string[]; part?: string }) {
  const { skills } = useProgress();
  const done = (id: string) => Object.hasOwn(skills, id) || (!!part && Object.hasOwn(skills, `${id}#${part}`));
  if (concepts.every(done)) return <Circle state="Done" />;
  const some = !part && concepts.some((id) => Object.keys(skills).some((k) => k === id || k.startsWith(`${id}#`)));
  return <Circle state={some ? "Partly done" : "Not done"} />;
}

export function MarkDone({ concept, part, parts }: { concept: string; part: string; parts: string[] }) {
  const { skills } = useProgress();
  const hydrated = useHydrated();
  const done = Object.hasOwn(skills, concept) || Object.hasOwn(skills, `${concept}#${part}`);
  return (
    <button
      type="button"
      disabled={!hydrated}
      onClick={() => togglePart(concept, part, parts)}
      className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1 text-sm ${
        done ? "border-ok text-ok" : "border-rule text-ink-soft hover:text-ink"
      }`}
    >
      <span aria-hidden className={`h-3 w-3 rounded-full border ${FILL[done ? "Done" : "Not done"]}`} />
      {done ? "Done" : "Mark as done"}
    </button>
  );
}
