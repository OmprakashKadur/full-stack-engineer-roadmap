/** Public base URL. Set NEXT_PUBLIC_SITE_URL once a custom domain is connected; on Vercel the production URL is used until then. */
export const SITE_URL = (() => {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
})();

export const SITE_NAME = "Interview Prep Notebook";

/** A plain-text summary of a markdown document: its first real paragraph, cut to about 160 characters. */
export function summarise(md: string, max = 160): string {
  const paras = md
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p && !p.startsWith("#") && !p.startsWith("|") && !p.startsWith("```"))
    .map((p) =>
      p
        .replace(/^>\s?/gm, "")
        .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
        .replace(/[*_`]/g, "")
        .replace(/\s+/g, " ")
        .trim(),
    )
    .filter((p) => p && !/^lastReviewed:/i.test(p));
  const text = paras[0] ?? "";
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}
