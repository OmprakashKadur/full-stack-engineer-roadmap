#!/usr/bin/env node
// Builds the skill map skeleton (content/map/) from docs/sources/checklist.md.
// It was run once to create the files; links are then added by hand in the JSON.
// It refuses to run if any output file exists, so those links are never lost.
// Usage: node scripts/checklist-to-map.mjs
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "content", "map");

const groups = [
  ["cs", "CS fundamentals"],
  ["frontend", "Frontend"],
  ["backend", "Backend & APIs"],
  ["databases", "Databases"],
  ["security", "Security"],
  ["devops-cloud", "DevOps & cloud"],
  ["system-design", "System design"],
  ["ml", "ML & deep learning"],
  ["llm", "LLM & agents"],
  ["fde", "FDE"],
  ["product", "Product & business"],
];

const ROLES = { F: "full-stack", G: "genai", D: "devops", E: "fde" };

// In checklist order: the n-th entry is the "## n." heading. [id, group, roles, section]
const areas = [
  ["cs-fundamentals", "cs", "FGDE"],
  ["web", "cs", "FDE"],
  ["tooling", "cs", "FGDE"],
  ["html", "frontend", "F"],
  ["css", "frontend", "F"],
  ["javascript", "frontend", "FGE"],
  ["typescript", "frontend", "FGE"],
  ["frontend-frameworks", "frontend", "F"],
  ["frontend-quality", "frontend", "F"],
  ["mobile", "frontend", ""],
  ["backend", "backend", "FGDE"],
  ["apis", "backend", "FGE"],
  ["auth", "backend", "FE"],
  ["sql", "databases", "FGE"],
  ["nosql", "databases", "FG"],
  ["messaging", "backend", "FD"],
  ["testing", "backend", "F"],
  ["security", "security", "FGDE"],
  ["devops", "devops-cloud", "FDE"],
  ["cloud", "devops-cloud", "FDE"],
  ["observability", "devops-cloud", "DE"],
  ["system-design", "system-design", "FGDE"],
  ["data-engineering", "databases", "E"],
  ["ml-math", "ml", "G"],
  ["ml", "ml", "G"],
  ["deep-learning", "ml", "G"],
  ["llm", "llm", "GE"],
  ["agents", "llm", "GE"],
  ["mlops", "llm", "GD"],
  ["fde", "fde", "E"],
  ["product", "product", ""],
  ["soft-skills", "product", "FGDE"],
  ["capstones", "product", "", "build"],
];

// Returns a function giving a slug of `title` that it has not given before.
function slugger() {
  const used = new Set();
  return (title) => {
    const words = title.toLowerCase().replace(/\+\+/g, "pp").replace(/#/g, "sharp").match(/[a-z0-9]+/g) ?? ["item"];
    let base = words[0];
    for (const w of words.slice(1)) {
      if (base.length + w.length + 1 > 48) break;
      base += `-${w}`;
    }
    let slug = base;
    for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
    used.add(slug);
    return slug;
  };
}

const parsed = []; // one { title, topics } per "## N." heading
let area, topic, topicSlug, conceptSlug;
for (const line of readFileSync(join(root, "docs/sources/checklist.md"), "utf8").split(/\r?\n/)) {
  let m;
  if (line.startsWith("## ")) {
    m = line.match(/^## (\d+)\. (.+)$/);
    area = null;
    topic = null;
    if (!m) continue; // table of contents
    if (Number(m[1]) !== parsed.length + 1 || !areas[parsed.length]) throw new Error(`unexpected heading: ${line}`);
    area = { id: areas[parsed.length][0], title: m[2].trim(), topics: [] };
    topicSlug = slugger();
    parsed.push(area);
  } else if ((m = line.match(/^- \[ \] \*\*(.+?)\*\*(.*)$/))) {
    if (!area) throw new Error(`topic outside an area: ${line}`);
    const slug = topicSlug(m[1]);
    topic = { id: `${area.id}.${slug}`, title: `${m[1]}${m[2]}`.trim(), concepts: [] };
    conceptSlug = slugger();
    area.topics.push(topic);
  } else if ((m = line.match(/^ {2}- \[ \] (.+)$/))) {
    if (!topic) throw new Error(`concept outside a topic: ${line}`);
    const title = m[1].trim();
    topic.concepts.push({ id: `${topic.id}.${conceptSlug(title)}`, title });
  }
}
if (parsed.length !== areas.length) throw new Error(`expected ${areas.length} areas, found ${parsed.length}`);

const files = [
  [
    "index.json",
    {
      version: 1,
      groups: groups.map(([id, title]) => ({ id, title })),
      areas: areas.map(([id, group, roles, section], i) => ({
        id,
        title: parsed[i].title,
        group,
        roles: [...roles].map((r) => ROLES[r]),
        ...(section && { section }),
      })),
    },
  ],
  ...parsed.map(({ id, topics }) => [`${id}.json`, { id, topics }]),
];

const existing = files.map(([name]) => name).filter((name) => existsSync(join(out, name)));
if (existing.length) {
  console.error(`✖ refusing to overwrite content/map: ${existing.join(", ")}`);
  process.exit(1);
}
mkdirSync(out, { recursive: true });
for (const [name, data] of files) writeFileSync(join(out, name), `${JSON.stringify(data, null, 2)}\n`, { flag: "wx" });
console.log(`✔ wrote ${files.length} files to content/map`);
