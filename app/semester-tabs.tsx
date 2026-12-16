"use client";

import { useState } from "react";
import Link from "next/link";
import ProgressLine from "./progress-line";
import { TILE_COLOURS } from "@/lib/subjects";

// One subject tile. Everything here is plain data computed on the server in page.tsx.
export type TileData = {
  slug: string;
  name: string;
  code: string;
  description: string;
  inside: string;
  trackers: { slug: string; kind: "questions" | "topics"; total: number }[];
};

export type SemesterData = { semester: number; tiles: TileData[] };

// Codes like CS503A / CS504C are electives (you pick one of A, B, C).
const isElective = (code: string) => /\d[ABC]$/.test(code);

export default function SemesterTabs({
  data,
  initial,
}: {
  data: SemesterData[];
  initial: number;
}) {
  // "useState" = the page remembers which semester button is selected.
  const [active, setActive] = useState(initial);

  return (
    <section className="max-w-5xl mx-auto px-6 py-10">
      <h2 className="text-3xl md:text-4xl font-bold uppercase tracking-tight text-[var(--ink)]">
        Pick a semester
      </h2>

      <div className="mt-5 flex flex-wrap gap-3" role="group" aria-label="Semester">
        {data.map(({ semester, tiles }) => {
          const on = semester === active;
          return (
            <button
              key={semester}
              type="button"
              aria-pressed={on}
              onClick={() => setActive(semester)}
              className={
                "sticker cursor-pointer rounded-xl px-4 py-2 text-sm font-bold " +
                (on
                  ? "bg-[var(--ink)] text-[var(--on-color)]"
                  : "bg-[var(--bg-raised)] text-[var(--ink)] !border-[var(--rule-bright)]")
              }
            >
              Sem {semester}
              <span className="ml-2 text-xs font-semibold opacity-70">{tiles.length || "soon"}</span>
            </button>
          );
        })}
      </div>

      {/* Every semester is in the page; only the active one is visible. */}
      {data.map(({ semester, tiles }) => (
        <div key={semester} hidden={semester !== active} className="mt-8">
          {tiles.length === 0 ? (
            <p className="text-[var(--ink-dim)]">
              Semester {semester} is on its way. Syllabus and papers will be added soon.
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {tiles.map((t, i) => (
                <Link
                  key={t.slug}
                  href={`/${t.slug}`}
                  className="sticker flex flex-col min-h-[240px] rounded-[22px] p-5 text-[var(--on-color)]"
                  style={{ background: TILE_COLOURS[i % TILE_COLOURS.length] }}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-3xl font-bold tracking-tight">{t.code || "Notes"}</span>
                    {isElective(t.code) && (
                      <span className="rounded-full bg-[var(--on-color)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--ink)]">
                        Elective
                      </span>
                    )}
                  </span>
                  <span className="mt-6 text-xl font-bold leading-tight">{t.name}</span>
                  <span className="mt-2 text-sm leading-snug">{t.description}</span>
                  <span className="mt-auto pt-4 text-xs font-bold">
                    {t.inside || "nothing loaded yet"}
                  </span>
                  {t.trackers.map((tr) => (
                    <ProgressLine
                      key={tr.slug}
                      subjectSlug={t.slug}
                      slug={tr.slug}
                      total={tr.total}
                      kind={tr.kind}
                    />
                  ))}
                </Link>
              ))}
            </div>
          )}
        </div>
      ))}
    </section>
  );
}
