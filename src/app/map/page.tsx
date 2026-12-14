import type { Metadata } from "next";
import { MapOverview } from "@/components/SkillMap";
import { getMapAreas, getMapIndex } from "@/lib/content";

export const metadata: Metadata = {
  title: "Skill map",
  description:
    "Every concept for full stack, GenAI, DevOps and forward deployed roles, with what you have learned and where to study the rest.",
  alternates: { canonical: "./" },
};

export default function MapPage() {
  return (
    <div className="space-y-8">
      <header className="max-w-[65ch] space-y-3">
        <h1 className="font-display text-4xl font-bold tracking-tight">Skill map</h1>
        <p className="text-ink-soft">
          Every concept, grouped by area. Tick what you could explain out loud, and open the rest to learn them.
        </p>
      </header>
      <MapOverview groups={getMapIndex().groups} areas={getMapAreas()} />
    </div>
  );
}
