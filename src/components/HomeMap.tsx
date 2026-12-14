"use client";

import Link from "next/link";
import { useHydrated, useProgress } from "@/lib/progress";
import { useRole } from "@/lib/role";
import { areaStatus, tally, topicsForRole } from "@/lib/skillmap";
import type { MapIndex } from "@/lib/types";
import { STATUS, type MapArea } from "./SkillMap";

/** Home-page summary: skill map progress by group for the role, and the next build. */
export function HomeMap({
  groups,
  areas,
  steps,
}: {
  groups: MapIndex["groups"];
  areas: MapArea[];
  steps: { id: string; title: string }[];
}) {
  const [role] = useRole();
  const progress = useProgress();
  const hydrated = useHydrated();
  const rows = groups.flatMap((g) => {
    const ids = areas
      .filter((a) => a.group === g.id)
      .flatMap((a) => topicsForRole(a.roles, a.topics, role).flatMap((t) => t.ids));
    return ids.length ? [{ ...g, ids }] : [];
  });
  const total = tally(
    rows.flatMap((r) => r.ids),
    progress.skills,
  );
  const next = steps.findIndex((s) => progress.ladder[s.id] !== "done");

  return (
    <div className="space-y-14">
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="font-display text-2xl font-bold">Skill map</h2>
          <p className="text-ink-soft">
            {hydrated ? (
              <>
                <span className="marker">{total.done}</span> of {total.total} learned
              </>
            ) : (
              `${total.total} concepts`
            )}
          </p>
        </div>
        <ul className="divide-y divide-rule-soft rounded-xl border border-rule bg-sheet px-4">
          {rows.map((r) => {
            const { done, total } = tally(r.ids, progress.skills);
            return (
              <li key={r.id}>
                <Link
                  href="/map"
                  className="group grid gap-x-4 gap-y-1.5 py-3 sm:grid-cols-[14rem_1fr_11rem] sm:items-center"
                >
                  <span className="font-semibold group-hover:underline">{r.title}</span>
                  <span aria-hidden className="block h-2 overflow-hidden rounded-full bg-rule-soft">
                    <span className="block h-full bg-marker" style={{ width: hydrated ? `${(done / total) * 100}%` : 0 }} />
                  </span>
                  <span className="text-xs text-ink-soft sm:text-right">
                    {/* Rounded down, so the percentage never gets ahead of the status. */}
                    {hydrated
                      ? `${Math.floor((done / total) * 100)}% · ${STATUS[areaStatus(done, total)]}`
                      : `${total} concepts`}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link href="/map" className="inline-block text-learn underline underline-offset-2">
          See the whole map
        </Link>
      </section>

      <section className="rounded-xl border border-rule bg-sheet p-5">
        <h2 className="font-display text-xl font-semibold">Build ladder</h2>
        <p className="mt-1.5">
          {!hydrated ? (
            "Loading your progress…"
          ) : next < 0 ? (
            <Link href="/projects" className="text-learn underline underline-offset-2">
              all {steps.length} steps done
            </Link>
          ) : (
            <>
              Next:{" "}
              <Link href={`/projects#${steps[next].id}`} className="text-learn underline underline-offset-2">
                {next + 1}. {steps[next].title}
              </Link>
            </>
          )}
        </p>
      </section>
    </div>
  );
}
