import type { DrillQuestion, Level } from "./types";
import { LEVELS } from "./types";

/**
 * Mock interviews: pure selection and scoring logic, kept free of React
 * so it can be reasoned about (and tested) on its own.
 */

export type MockFormat = {
  id: string;
  title: string;
  minutes: number;
  /** One question type per slot; the mix mirrors a real round. */
  slots: string[];
  description: string;
};

export const FORMATS: MockFormat[] = [
  {
    id: "screen",
    title: "Phone screen",
    minutes: 30,
    slots: ["concept", "concept", "coding", "scenario"],
    description: "Four questions in 30 minutes: fundamentals, one coding talk-through and one scenario.",
  },
  {
    id: "technical",
    title: "Technical round",
    minutes: 45,
    slots: ["concept", "coding", "design", "scenario", "behavioral"],
    description: "Five questions in 45 minutes, from concepts and code to design and one behavioural question.",
  },
  {
    id: "loop",
    title: "Compressed onsite",
    minutes: 75,
    slots: ["concept", "coding", "coding", "design", "debugging", "scenario", "behavioral"],
    description: "Seven questions in 75 minutes, like a full loop squeezed into one sitting.",
  },
];

/** Builds and timed take-homes don't fit a spoken mock. */
const EXCLUDED_TYPES = new Set(["build"]);

/** The target level plus the one below it: real loops mix both. */
export function levelsFor(target: Level): Level[] {
  const i = LEVELS.indexOf(target);
  return i <= 0 ? [target] : [LEVELS[i - 1], target];
}

/**
 * Picks one question per slot. Prefers the slot's type and a bank not used yet,
 * then any unused question of that type, then any unused question at all.
 * `random` is injectable so tests can be deterministic.
 */
export function pickQuestions(
  pool: DrillQuestion[],
  slots: string[],
  random: () => number = Math.random,
): DrillQuestion[] {
  const candidates = shuffle(
    pool.filter((q) => !EXCLUDED_TYPES.has(q.type)),
    random,
  );
  const used = new Set<string>();
  const usedBanks = new Set<string>();
  const picked: DrillQuestion[] = [];
  for (const type of slots) {
    const free = candidates.filter((q) => !used.has(q.id));
    const choice =
      free.find((q) => q.type === type && !usedBanks.has(q.bank)) ??
      free.find((q) => q.type === type) ??
      free.find((q) => !usedBanks.has(q.bank)) ??
      free[0];
    if (!choice) break;
    used.add(choice.id);
    usedBanks.add(choice.bank);
    picked.push(choice);
  }
  return picked;
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export type Grade = {
  /** Indexes of key points the learner covered. */
  covered: number[];
  /** Indexes of red flags the learner hit. */
  flags: number[];
  /** null when the question has no follow-ups. */
  followUp: "yes" | "partly" | "no" | null;
  skipped: boolean;
};

/**
 * Score out of 100. Each key point is worth one point, a handled follow-up one
 * more (half for "partly"), and each red flag costs one point. Never below 0.
 */
export function scoreQuestion(q: Pick<DrillQuestion, "keyPoints" | "followUps">, g: Grade): number {
  if (g.skipped) return 0;
  const hasFollowUp = !!q.followUps?.length;
  const max = q.keyPoints.length + (hasFollowUp ? 1 : 0);
  const fu = g.followUp === "yes" ? 1 : g.followUp === "partly" ? 0.5 : 0;
  const raw = g.covered.length + (hasFollowUp ? fu : 0) - g.flags.length;
  return Math.round((Math.max(0, raw) / max) * 100);
}

export type Verdict = { label: string; detail: string };

export function verdict(score: number): Verdict {
  if (score >= 75) return { label: "Strong", detail: "Answers like this usually pass the round. Push for depth on follow-ups next time." };
  if (score >= 55) return { label: "Passing", detail: "Likely a pass with some interviewers. Close the missed key points below." };
  if (score >= 35) return { label: "Borderline", detail: "Interviewers would hesitate. Drill the weakest questions before the next mock." };
  return { label: "Not yet", detail: "Go back to the topic guides and the drill, then try this format again." };
}

/** Questions scoring below this go back into the drill as "didn't know it". */
export const REVIEW_BELOW = 60;
