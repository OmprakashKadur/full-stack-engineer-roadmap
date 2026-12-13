export type Level = "junior" | "mid" | "senior" | "staff";
export const LEVELS: Level[] = ["junior", "mid", "senior", "staff"];

export type Report = {
  company: string;
  year?: number;
  round?: string;
  level?: string;
  source: string;
};

/** A question interviewers ask next, with a short model answer. */
export type FollowUp = { question: string; answer: string };

export type Question = {
  id: string;
  question: string;
  level: Level;
  topic: string;
  type: string;
  answer: string;
  keyPoints: string[];
  followUps?: FollowUp[];
  redFlags?: string[];
  askedAt?: string[];
  codePython?: string;
  market?: string[];
  timeLimitMin?: number;
  reported?: Report[];
  /** Set when content/solutions/<id> exists: there is a page with the full code and tests. */
  hasSolution?: boolean;
  /** Set when a step-by-step animation explains this question (see src/lib/animations). */
  animation?: { id: string; title: string };
};

export type BankMeta = {
  id: string;
  prefix: string;
  order: number;
  title: string;
  description: string;
  tracks: string[];
  topics: string[];
};

export type Bank = BankMeta & {
  lastReviewed: string;
  notes?: string;
  questions: Question[];
};

export type Phase = {
  id: string;
  title: string;
  weeks: string;
  topics: string[];
  milestone: string;
  projects: string[];
  questionBanks: string[];
};

export type Track = {
  id: string;
  title: string;
  summary: string;
  guide: string;
  caseStudies?: string[];
  phases: Phase[];
};

export type Project = {
  id: string;
  title: string;
  tracks: string[];
  level: string;
  hours: number;
  brief: string;
  stack: string[];
  requirements: string[];
  stretch?: string[];
  acceptance: string[];
  interviewTalkingPoints: string[];
};

export type Resource = {
  id: string;
  title: string;
  url: string;
  type: string;
  tracks: string[];
  cost: string;
  why: string;
};

export type Week = {
  week: number;
  theme: string;
  dsaPattern?: string;
  tasks: string[];
  deliverable: string;
  design: string | null;
  optional?: string[];
  labs?: string[];
  problemPatterns?: string[];
  caseStudy?: string;
  mock?: boolean;
};

/** Slim question shape shipped to the drill page (all banks at once). */
export type DrillQuestion = Question & { bank: string };

export type DsaPattern = { id: string; title: string; when: string };
export type DsaProblem = {
  slug: string;
  number: number;
  title: string;
  difficulty: "easy" | "medium" | "hard";
  pattern: string;
  idea: string;
};
export type DsaList = { title: string; lastReviewed: string; notes?: string; patterns: DsaPattern[]; problems: DsaProblem[] };
