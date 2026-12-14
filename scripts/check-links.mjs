// GETs every outside link in the skill map and prints the ones that fail. Run by hand: node scripts/check-links.mjs
import { readFileSync } from "node:fs";

const read = (p) => JSON.parse(readFileSync(new URL(`../content/map/${p}.json`, import.meta.url), "utf8"));
const urls = [
  ...new Set(read("index").areas.flatMap((a) => read(a.id).topics.flatMap((t) => (t.resource ? [t.resource.url] : [])))),
];

async function check(url) {
  try {
    const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 link-check" }, signal: AbortSignal.timeout(20_000) });
    await res.body?.cancel();
    return res.ok ? null : `${res.status} ${url}`;
  } catch (e) {
    return `${e.cause?.code ?? e.name} ${url}`;
  }
}

const failed = [];
for (let i = 0; i < urls.length; i += 10) failed.push(...(await Promise.all(urls.slice(i, i + 10).map(check))).filter(Boolean));
console.log(failed.join("\n"));
console.log(`${urls.length - failed.length} of ${urls.length} links answered`);
process.exit(failed.length ? 1 : 0);
