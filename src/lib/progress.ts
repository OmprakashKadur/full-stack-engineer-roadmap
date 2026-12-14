"use client";

import { useSyncExternalStore } from "react";

/**
 * Learner progress lives in localStorage under `progress:v1` (ADR-002).
 * Spaced repetition is a simple Leitner scheme: each rating moves a card
 * between boxes, and each box has a review interval.
 */
export type Rating = "again" | "good" | "easy";

export type CardState = {
  box: number; // 0..5
  due: number; // epoch ms
  reviews: number;
  last: number;
};

/** One finished mock interview, kept so the learner can see a trend. */
export type MockRecord = {
  at: number; // epoch ms when it finished
  track: string;
  format: string;
  level: string;
  score: number; // 0..100
  seconds: number; // time actually used
  questions: { id: string; score: number }[];
};

export type Progress = {
  cards: Record<string, CardState>;
  weeks: Record<string, boolean>;
  projects: Record<string, "doing" | "done">;
  mocks: MockRecord[];
  /** DSA problem slug → epoch ms when marked solved. */
  solved: Record<string, number>;
  /** Skill map concept id, or "concept#sub-topic" for one lesson page, → epoch ms when ticked. */
  skills: Record<string, number>;
  /** Skill map ladder step id → where the learner is with it. */
  ladder: Record<string, "doing" | "done">;
};

const KEY = "progress:v1";
const EMPTY: Progress = { cards: {}, weeks: {}, projects: {}, mocks: [], solved: {}, skills: {}, ladder: {} };
const MAX_MOCKS = 50;
const DAY = 24 * 60 * 60 * 1000;
export const INTERVAL_DAYS = [0, 1, 3, 7, 16, 35];
export const KNOWN_BOX = 3;

let cache: Progress | null = null;
const listeners = new Set<() => void>();

function read(): Progress {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<Progress>) : {};
    cache = {
      cards: parsed.cards ?? {},
      weeks: parsed.weeks ?? {},
      projects: parsed.projects ?? {},
      mocks: Array.isArray(parsed.mocks) ? parsed.mocks : [],
      solved: parsed.solved ?? {},
      skills: parsed.skills ?? {},
      ladder: parsed.ladder ?? {},
    };
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(next: Progress) {
  cache = next;
  nowValue = Date.now();
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage full or disabled: keep the in-memory copy for this session.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** True once the browser snapshot is in use (avoids flashing "0 known" text). */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

// A coarse clock for "what's due" that ticks once a minute. Server snapshot is 0,
// so nothing time-dependent is computed during prerender.
let nowValue = 0;
const nowListeners = new Set<() => void>();
let nowTimer: ReturnType<typeof setInterval> | null = null;

function subscribeNow(listener: () => void) {
  nowListeners.add(listener);
  if (!nowTimer) {
    nowTimer = setInterval(() => {
      nowValue = Date.now();
      nowListeners.forEach((l) => l());
    }, 60_000);
  }
  // Writes (ratings) should also refresh the clock so new due times compare correctly.
  listeners.add(listener);
  return () => {
    nowListeners.delete(listener);
    listeners.delete(listener);
    if (nowListeners.size === 0 && nowTimer) {
      clearInterval(nowTimer);
      nowTimer = null;
    }
  };
}

function getNow() {
  if (nowValue === 0) nowValue = Date.now();
  return nowValue;
}

export function useNow(): number {
  return useSyncExternalStore(subscribeNow, getNow, () => 0);
}

export function rateCard(id: string, rating: Rating, now = Date.now()) {
  const p = read();
  const prev = p.cards[id];
  const box = rating === "again" ? 0 : Math.min(5, (prev?.box ?? 0) + (rating === "easy" ? 2 : 1));
  const due = rating === "again" ? now + 10 * 60 * 1000 : now + INTERVAL_DAYS[box] * DAY;
  write({
    ...p,
    cards: { ...p.cards, [id]: { box, due, reviews: (prev?.reviews ?? 0) + 1, last: now } },
  });
}

/** Puts cards back to the first box, due now (used for weak mock answers). */
export function queueForReview(ids: string[], now = Date.now()) {
  const p = read();
  const cards = { ...p.cards };
  for (const id of ids) {
    const prev = cards[id];
    cards[id] = { box: 0, due: now, reviews: prev?.reviews ?? 0, last: prev?.last ?? now };
  }
  write({ ...p, cards });
}

export function toggleSolved(slug: string, now = Date.now()) {
  const p = read();
  const solved = { ...p.solved };
  if (solved[slug]) delete solved[slug];
  else solved[slug] = now;
  write({ ...p, solved });
}

export function toggleSkill(id: string, now = Date.now()) {
  const p = read();
  const skills = { ...p.skills };
  if (Object.hasOwn(skills, id)) {
    // Unticking a row also clears its sub-topics.
    for (const key of Object.keys(skills)) if (key === id || key.startsWith(`${id}#`)) delete skills[key];
  } else skills[id] = now;
  write({ ...p, skills });
}

/** Ticks or unticks one sub-topic. The row itself is ticked while all its sub-topics are. */
export function togglePart(concept: string, part: string, parts: string[], now = Date.now()) {
  const p = read();
  const skills = { ...p.skills };
  const key = (slug: string) => `${concept}#${slug}`;
  if (Object.hasOwn(skills, concept) || Object.hasOwn(skills, key(part))) {
    if (Object.hasOwn(skills, concept)) for (const slug of parts) skills[key(slug)] = skills[concept];
    delete skills[concept];
    delete skills[key(part)];
  } else {
    skills[key(part)] = now;
    if (parts.every((slug) => Object.hasOwn(skills, key(slug)))) skills[concept] = now;
  }
  write({ ...p, skills });
}

export function setLadderStatus(id: string, status: "doing" | "done" | null) {
  const p = read();
  const ladder = { ...p.ladder };
  if (status) ladder[id] = status;
  else delete ladder[id];
  write({ ...p, ladder });
}

/** Saves a finished mock, newest first, keeping the last MAX_MOCKS. */
export function saveMock(record: MockRecord) {
  const p = read();
  write({ ...p, mocks: [record, ...p.mocks].slice(0, MAX_MOCKS) });
}

export function resetCard(id: string) {
  const p = read();
  const cards = { ...p.cards };
  delete cards[id];
  write({ ...p, cards });
}

export function toggleWeek(week: number) {
  const p = read();
  write({ ...p, weeks: { ...p.weeks, [week]: !p.weeks[week] } });
}

export function setProjectStatus(id: string, status: "doing" | "done" | null) {
  const p = read();
  const projects = { ...p.projects };
  if (status) projects[id] = status;
  else delete projects[id];
  write({ ...p, projects });
}

export type CardStatus = "new" | "learning" | "known";

export function cardStatus(card: CardState | undefined): CardStatus {
  if (!card) return "new";
  return card.box >= KNOWN_BOX ? "known" : "learning";
}

export function isDue(card: CardState | undefined, now: number): boolean {
  return !!card && card.due <= now;
}

export function exportProgress(): string {
  return JSON.stringify(read(), null, 2);
}

export function importProgress(json: string) {
  const parsed = JSON.parse(json) as Partial<Progress>;
  if (typeof parsed !== "object" || parsed === null || typeof parsed.cards !== "object") {
    throw new Error("This file isn't a progress export: it has no cards section.");
  }
  write({
    cards: parsed.cards ?? {},
    weeks: parsed.weeks ?? {},
    projects: parsed.projects ?? {},
    mocks: Array.isArray(parsed.mocks) ? parsed.mocks : [],
    solved: parsed.solved ?? {},
    // Exports made before the skill map have neither: keep what is here.
    skills: parsed.skills ?? read().skills,
    ladder: parsed.ladder ?? read().ladder,
  });
}
