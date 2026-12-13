import type { MetadataRoute } from "next";
import { ANIMATIONS } from "@/lib/animations";
import { GUIDES, getBankMetas, getSolutionIds, getTracks } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/plan",
    "/questions",
    "/animations",
    "/problems",
    "/projects",
    "/drill",
    "/mock",
    "/resources",
    ...getTracks().map((t) => `/tracks/${t.id}`),
    ...getBankMetas().map((b) => `/questions/${b.id}`),
    ...GUIDES.map((g) => `/guides/${g.slug}`),
    ...ANIMATIONS.map((a) => `/animations/${a.id}`),
    ...getSolutionIds().map((id) => `/solutions/${id}`),
  ];
  return paths.map((p) => ({
    url: `${SITE_URL}${p === "/" ? "" : p}`,
    changeFrequency: "weekly",
    priority: p === "/" ? 1 : p.split("/").length === 2 ? 0.8 : 0.6,
  }));
}
