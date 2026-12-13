import { ai } from "./ai";
import { algorithms } from "./algorithms";
import type { Animation, AnimationGroup } from "./scene";
import { systems } from "./systems";
import { web } from "./web";

export type { Animation, AnimationGroup };
export const ANIMATION_GROUPS: AnimationGroup[] = ["Core basics", "Systems", "AI"];

export const ANIMATIONS: Animation[] = [...web, ...algorithms, ...systems, ...ai];

export function getAnimation(id: string): Animation | undefined {
  return ANIMATIONS.find((a) => a.id === id);
}

/** The animation that explains a question, if there is one. */
export function animationForQuestion(id: string): { id: string; title: string } | undefined {
  const found = ANIMATIONS.find((a) => a.questions.includes(id));
  return found && { id: found.id, title: found.title };
}
