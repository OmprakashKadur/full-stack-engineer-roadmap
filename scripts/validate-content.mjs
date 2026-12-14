#!/usr/bin/env node
// Content quality gate.
//  1. Every JSON file is validated against its JSON Schema (ajv, draft 2020-12).
//  2. Registry rules (content/questions/index.json): every bank listed, id prefixes, allowed topics, askedAt values.
//  3. Cross-references: tracks → guides/projects/banks, projects/resources/registry → tracks,
//     build ladder → lab (project) ids.
//     Skill map (content/map): index ↔ area files, unique parent-prefixed ids, known groups and roles.
//  4. --stats prints counts, gaps vs per-bank targets, Python coverage and questions due for review (warnings, not errors).
// Usage: node scripts/validate-content.mjs [--stats]
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import { parseMermaid } from "beautiful-mermaid";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const content = join(root, "content");
const errors = [];
const warnings = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);

const ajv = new Ajv2020({ allErrors: true, strict: true });
const schemas = {};
for (const f of readdirSync(join(content, "schemas"))) {
  const s = JSON.parse(readFileSync(join(content, "schemas", f), "utf8"));
  schemas[f.replace(".schema.json", "")] = ajv.compile(s);
}

function load(rel, schemaName) {
  let data;
  try {
    data = JSON.parse(readFileSync(join(content, rel), "utf8"));
  } catch (e) {
    err(rel, `cannot parse JSON (${e.message})`);
    return null;
  }
  const validate = schemas[schemaName];
  if (validate && !validate(data))
    for (const e of validate.errors) err(rel, `schema: ${e.instancePath || "/"} ${e.message}${e.params?.additionalProperty ? ` (${e.params.additionalProperty})` : ""}`);
  return data;
}

// ---------- Registry + question banks ----------
const LEVELS = ["junior", "mid", "senior", "staff"];
const registry = load("questions/index.json", "registry");
const regBanks = new Map((registry?.banks ?? []).map((b) => [b.id, b]));
const prefixes = new Map();
for (const b of registry?.banks ?? []) {
  if (prefixes.has(b.prefix)) err("questions/index.json", `prefix "${b.prefix}" used by ${prefixes.get(b.prefix)} and ${b.id}`);
  prefixes.set(b.prefix, b.id);
}

const banks = {};
const allIds = new Set();
const files = readdirSync(join(content, "questions")).filter((f) => f.endsWith(".json") && f !== "index.json");
for (const f of files) {
  const rel = `questions/${f}`;
  const bank = load(rel, "question");
  if (!bank) continue;
  const id = f.replace(/\.json$/, "");
  if (bank.domain !== id) err(rel, `domain "${bank.domain}" must match filename "${id}"`);
  const reg = regBanks.get(id);
  if (!reg) {
    err(rel, `bank "${id}" is not listed in questions/index.json`);
    continue;
  }
  banks[id] = bank;
  const topics = new Set(reg.topics);
  for (const q of bank.questions ?? []) {
    const where = q.id ?? "(no id)";
    if (q.id && !q.id.startsWith(`${reg.prefix}-`)) err(rel, `${where}: id must start with "${reg.prefix}-"`);
    if (allIds.has(q.id)) err(rel, `${where}: duplicate id`);
    allIds.add(q.id);
    if (q.topic && !topics.has(q.topic)) err(rel, `${where}: topic "${q.topic}" not in registry topics for ${id}`);
    for (const a of q.askedAt ?? []) if (!registry.askedAt.includes(a)) err(rel, `${where}: askedAt "${a}" not in registry`);
    if ((q.level === "senior" || q.level === "staff") && !(q.followUps?.length > 0))
      err(rel, `${where}: senior/staff questions need followUps`);
    if (q.type === "build" && !q.timeLimitMin) err(rel, `${where}: build prompts need timeLimitMin`);
    const thisYear = new Date().getFullYear();
    for (const r of q.reported ?? [])
      if (r.year && r.year > thisYear) err(rel, `${where}: reported year ${r.year} is in the future`);
  }
}
for (const id of regBanks.keys())
  if (!files.includes(`${id}.json`)) err("questions/index.json", `bank "${id}" listed but content/questions/${id}.json is missing`);

// ---------- Machine-coding solutions ----------
// Every machine-coding question has a tested solution, and every solution belongs to a question.
const solutionsDir = join(content, "solutions");
const solutionIds = readdirSync(solutionsDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
for (const id of solutionIds) {
  if (!allIds.has(id)) err("solutions", `${id}: no question with this id`);
  if (!readdirSync(join(solutionsDir, id)).some((f) => f.includes(".test."))) err("solutions", `${id}: no test file`);
}
for (const q of banks["machine-coding"]?.questions ?? [])
  if (!solutionIds.includes(q.id)) err("solutions", `${q.id}: machine-coding question has no solution`);

// ---------- Diagrams ----------
// Every arrow in a mermaid block must be understood. The parser skips lines it can't read, so count them.
for (const f of readdirSync(content, { recursive: true }).filter((f) => f.endsWith(".md")))
  for (const [, source] of readFileSync(join(content, f), "utf8").matchAll(/^```mermaid\n([\s\S]*?)^```$/gm))
    try {
      const arrows = source.split("\n").filter((l) => /--|-\./.test(l)).length;
      const { edges } = parseMermaid(source);
      if (!arrows || edges.length !== arrows) err(f, `diagram: ${arrows} arrows written, ${edges.length} understood`);
    } catch (e) {
      err(f, `diagram doesn't draw: ${e.message}`);
    }

// ---------- Projects, tracks, resources, plan ----------
const projects = load("projects/projects.json", "project");
const projectIds = new Set();
for (const p of projects?.projects ?? []) {
  if (projectIds.has(p.id)) err("projects/projects.json", `${p.id}: duplicate id`);
  projectIds.add(p.id);
}

// Every project has a step-by-step lab at projects/labs/<id>.md (rendered as a guide).
for (const id of projectIds)
  if (!existsSync(join(content, "projects/labs", `${id}.md`))) err("projects/projects.json", `${id}: lab "projects/labs/${id}.md" not found`);

const ladder = load("projects/ladder.json", "ladder");
for (const s of ladder?.steps ?? [])
  for (const l of s.labs ?? []) if (!projectIds.has(l)) err("projects/ladder.json", `${s.id}: unknown lab "${l}"`);

const tracks = load("roadmap/tracks.json", "track");
const trackIds = new Set((tracks?.tracks ?? []).map((t) => t.id));
for (const t of tracks?.tracks ?? []) {
  if (t.guide && !existsSync(join(content, t.guide))) err("roadmap/tracks.json", `${t.id}: guide "${t.guide}" not found`);
  for (const c of t.caseStudies ?? [])
    if (!existsSync(join(content, "case-studies", `${c}.md`))) err("roadmap/tracks.json", `${t.id}: case study "${c}" not found`);
  for (const ph of t.phases ?? []) {
    for (const pid of ph.projects ?? []) if (!projectIds.has(pid)) err("roadmap/tracks.json", `${ph.id}: unknown project "${pid}"`);
    for (const b of ph.questionBanks ?? []) if (!regBanks.has(b)) err("roadmap/tracks.json", `${ph.id}: unknown question bank "${b}"`);
  }
}
const checkTracks = (file, owner, list) => {
  for (const t of list ?? []) if (!trackIds.has(t)) err(file, `${owner}: unknown track "${t}"`);
};
for (const p of projects?.projects ?? []) checkTracks("projects/projects.json", p.id, p.tracks);
for (const b of registry?.banks ?? []) checkTracks("questions/index.json", b.id, b.tracks);

const resources = load("resources/resources.json", "resource");
const resIds = new Set();
for (const r of resources?.resources ?? []) {
  if (resIds.has(r.id)) err("resources/resources.json", `${r.id}: duplicate id`);
  resIds.add(r.id);
  checkTracks("resources/resources.json", r.id, r.tracks);
  for (const b of r.banks ?? []) if (!regBanks.has(b)) err("resources/resources.json", `${r.id}: unknown bank "${b}"`);
}

const plan = load("roadmap/weekly-plan.json", "weekly-plan");
(plan?.weeks ?? []).forEach((w, i) => {
  if (w.week !== i + 1) err("roadmap/weekly-plan.json", `week ${w.week} out of order (expected ${i + 1})`);
});

// ---------- DSA problem list ----------
const dsa = load("practice/dsa-problems.json", "dsa-problems");
if (dsa) {
  const patternIds = new Set(dsa.patterns.map((p) => p.id));
  const slugs = new Set();
  for (const pr of dsa.problems) {
    if (slugs.has(pr.slug)) err("practice/dsa-problems.json", `${pr.slug}: duplicate`);
    slugs.add(pr.slug);
    if (!patternIds.has(pr.pattern)) err("practice/dsa-problems.json", `${pr.slug}: unknown pattern "${pr.pattern}"`);
  }
  for (const id of patternIds)
    if (!dsa.problems.some((pr) => pr.pattern === id)) err("practice/dsa-problems.json", `pattern "${id}" has no problems`);
}

// ---------- Weekly plan cross-references ----------
const dsaPatternIds = new Set((dsa?.patterns ?? []).map((p) => p.id));
for (const w of plan?.weeks ?? []) {
  const where = `week ${w.week}`;
  for (const l of w.labs ?? []) if (!projectIds.has(l)) err("roadmap/weekly-plan.json", `${where}: unknown lab "${l}"`);
  for (const pt of w.problemPatterns ?? []) if (!dsaPatternIds.has(pt)) err("roadmap/weekly-plan.json", `${where}: unknown problem pattern "${pt}"`);
  if (w.caseStudy && !existsSync(join(content, "case-studies", `${w.caseStudy}.md`))) err("roadmap/weekly-plan.json", `${where}: case study "${w.caseStudy}" not found`);
}

// ---------- Skill map ----------
// content/map/index.json lists the areas; each has a content/map/<area>.json, and no other file is there.
const mapIndex = load("map/index.json", "map-index");
const groupIds = new Set((mapIndex?.groups ?? []).map((g) => g.id));
const mapIds = new Set();
const mapId = (file, id, parent) => {
  if (mapIds.has(id)) err(file, `${id}: duplicate id`);
  mapIds.add(id);
  if (parent && !id?.startsWith(`${parent}.`)) err(file, `${id}: id must start with "${parent}."`);
};
for (const g of mapIndex?.groups ?? []) if (mapIndex.groups.filter((o) => o.id === g.id).length > 1) err("map/index.json", `group ${g.id}: duplicate id`);
const checkRoles = (file, owner, list) => {
  for (const r of list ?? []) if (!trackIds.has(r)) err(file, `${owner}: unknown role "${r}"`); // role ids are the track ids
};
const areaFiles = readdirSync(join(content, "map")).filter((f) => f.endsWith(".json") && f !== "index.json");
for (const a of mapIndex?.areas ?? []) {
  mapId("map/index.json", a.id);
  if (!groupIds.has(a.group)) err("map/index.json", `${a.id}: unknown group "${a.group}"`);
  checkRoles("map/index.json", a.id, a.roles);
  if (!areaFiles.includes(`${a.id}.json`)) err("map/index.json", `area "${a.id}" listed but content/map/${a.id}.json is missing`);
}
for (const f of areaFiles) {
  const rel = `map/${f}`;
  const area = load(rel, "map");
  if (!area) continue;
  const id = f.replace(/\.json$/, "");
  if (area.id !== id) err(rel, `id "${area.id}" must match filename "${id}"`);
  if (!mapIndex?.areas?.some((a) => a.id === id)) err(rel, `area "${id}" is not listed in map/index.json`);
  for (const t of area.topics ?? []) {
    mapId(rel, t.id, id);
    checkRoles(rel, t.id, t.roles);
    for (const c of t.concepts ?? []) mapId(rel, c.id, t.id);
  }
}

// ---------- docs/ task tracker ----------
try {
  const tasks = JSON.parse(readFileSync(join(root, "docs/tracking/tasks.json"), "utf8"));
  const ids = new Set();
  for (const t of tasks.tasks) {
    if (ids.has(t.id)) err("docs/tracking/tasks.json", `${t.id}: duplicate id`);
    ids.add(t.id);
    if (!tasks.statuses.includes(t.status)) err("docs/tracking/tasks.json", `${t.id}: invalid status "${t.status}"`);
  }
} catch (e) {
  err("docs/tracking/tasks.json", e.message);
}

// ---------- Freshness (warnings) ----------
const today = Date.now();
const DAY = 86_400_000;
const stale = {};
for (const [id, bank] of Object.entries(banks)) {
  const every = regBanks.get(id).reviewEveryDays ?? registry.defaults.reviewEveryDays;
  for (const q of bank.questions) {
    const d = Date.parse(q.lastReviewed ?? bank.lastReviewed);
    if (Number.isFinite(d) && today - d > every * DAY) stale[id] = (stale[id] ?? 0) + 1;
  }
}
for (const [id, n] of Object.entries(stale)) warnings.push(`${id}: ${n} question(s) past their review cycle`);

// ---------- Stats ----------
if (process.argv.includes("--stats")) {
  console.log("Question banks (count  junior/mid/senior/staff  py  rep(orted)  · gaps vs registry targets):");
  let total = 0;
  const ordered = [...regBanks.values()].sort((a, b) => a.order - b.order);
  for (const reg of ordered) {
    const b = banks[reg.id];
    if (!b) continue;
    const target = reg.target ?? registry.defaults.target;
    const by = Object.fromEntries(LEVELS.map((l) => [l, b.questions.filter((q) => q.level === l).length]));
    total += b.questions.length;
    const gaps = [];
    if (b.questions.length < target.total) gaps.push(`total -${target.total - b.questions.length}`);
    for (const l of LEVELS) if (by[l] < target[l]) gaps.push(`${l} -${target[l] - by[l]}`);
    const py = b.questions.filter((q) => q.codePython).length;
    const rep = b.questions.filter((q) => q.reported?.length).length;
    console.log(
      `  ${reg.id.padEnd(18)} ${String(b.questions.length).padStart(3)}/${String(target.total).padEnd(3)} ${LEVELS.map((l) => by[l]).join("/").padEnd(10)} ${py ? `py:${py} `.padEnd(7) : "".padEnd(7)}${rep ? `rep:${rep} `.padEnd(8) : "".padEnd(8)}${gaps.length ? "gaps: " + gaps.join(", ") : "✔ on target"}`
    );
  }
  console.log(`  ${"TOTAL".padEnd(18)} ${String(total).padStart(3)}`);
  console.log(`Projects: ${projectIds.size} · Resources: ${resIds.size} · Tracks: ${trackIds.size} · Weeks: ${plan?.weeks?.length ?? 0} · DSA problems: ${dsa?.problems?.length ?? 0}`);
}

for (const w of warnings) console.warn(`⚠ ${w}`);
if (errors.length) {
  console.error(`\n✖ ${errors.length} problem(s):\n  ` + errors.join("\n  "));
  process.exit(1);
}
console.log("✔ content valid");
