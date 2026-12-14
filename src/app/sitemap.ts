import type { MetadataRoute } from "next";
import { ANIMATIONS } from "@/lib/animations";
import { GUIDES, getBankMetas, getMapAreas, getSolutionIds, getTracks } from "@/lib/content";
import { getLessonRows, partHref } from "@/lib/lessons";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/map",
    "/practise",
    "/plan",
    "/questions",
    "/animations",
    "/problems",
    "/projects",
    "/drill",
    "/mock",
    "/resources",
    ...getMapAreas().map((a) => `/map/${a.id}`),
    ...getLessonRows().flatMap((r) => r.parts.filter((p) => p.body).map((p) => partHref(r.area, r.row, p.slug))),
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
