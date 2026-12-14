import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { AreaChecklist } from "@/components/SkillMap";
import { getArea, getMapIndex } from "@/lib/content";
import { lessonCards } from "@/lib/lessons";
import { resolveLinks } from "@/lib/map-links";

// Every page is prerendered from generateStaticParams, so there is no loading state to prefetch.
export const instant = false;

// The "build" section has no area page: it is shown on /projects.
export function generateStaticParams() {
  return getMapIndex()
    .areas.filter((a) => a.section !== "build")
    .map((a) => ({ area: a.id }));
}

function findArea(id: string) {
  const area = getArea(id);
  if (!area || area.section === "build") notFound();
  return area;
}

export async function generateMetadata({ params }: PageProps<"/map/[area]">): Promise<Metadata> {
  const { area: id } = await params;
  const area = findArea(id);
  return {
    title: `${area.title} checklist`,
    description: `${area.title}: every concept to know for interviews, with lessons and questions for each.`,
    alternates: { canonical: `/map/${id}` },
  };
}

export default async function AreaPage({ params }: PageProps<"/map/[area]">) {
  const area = findArea((await params).area);
  const cards = lessonCards(area.id);
  const topics = area.topics.map(({ id, title, resource, concepts }) => ({
    id,
    title,
    resource,
    concepts: concepts.map((c) => ({ id: c.id, title: c.title, ...cards.get(c.id), ...resolveLinks(c) })),
  }));
  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "Skill map", href: "/map" }, { label: area.title }]} />
      <h1 className="font-display text-4xl font-bold tracking-tight">{area.title}</h1>
      <AreaChecklist topics={topics} />
    </div>
  );
}
