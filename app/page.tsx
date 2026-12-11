import Link from "next/link";
import { getSemesters } from "@/lib/subjects";
import { getEntriesForSubject, KIND_ORDER, type EntryKind } from "@/lib/content";
import { getTrackerInfo } from "@/lib/progress";
import ProgressLine from "./progress-line";
import { MILE_URL, POD_URL } from "@/lib/links";

// Short labels for the one-line "what's inside" summary under each subject.
const SHORT_LABELS: Partial<Record<EntryKind, string>> = {
  syllabus: "Syllabus",
  qb: "Question bank",
  pyq: "PYQs",
  books: "Books",
};

// Tile colours come from the CSS variables in globals.css.
// Subject number 0 gets blue, number 1 gets ochre, and so on, then it loops.
const TILE_COLOURS = [
  "var(--blue)",
  "var(--ochre)",
  "var(--sage)",
  "var(--mauve)",
  "var(--terra)",
];

// Example searches. Plain suggestions, not usage data.
const TRY_SEARCHING = ["AVL rotation", "pigeonhole principle", "encapsulation", "flip flop"];

export default function Home() {
  const semesters = getSemesters();
  // One running list of every subject, so colours don't repeat between semesters.
  const allSlugs = semesters.flatMap((s) => s.subjects.map((x) => x.slug));

  return (
    <main className="flex-1 relative">
      {/* ---------- Hero ---------- */}
      <header className="max-w-5xl mx-auto px-6 pt-14 pb-10 md:pt-20 text-center">
        <span className="inline-block -rotate-3 rounded-full bg-[var(--blue)] text-[var(--on-color)] font-bold text-sm px-4 py-2 sticker">
          RGPV CSE · SISTec
        </span>

        <h1 className="mt-8 font-bold uppercase tracking-tighter leading-[0.92] text-[var(--ink)] text-6xl sm:text-7xl md:text-8xl">
          Study once.
          <br />
          <span className="sticker inline-block -rotate-1 mt-3 rounded-2xl bg-[var(--terra)] text-[var(--on-color)] px-4">
            Keep it.
          </span>
        </h1>

        <p className="mt-8 mx-auto max-w-xl text-lg leading-relaxed text-[var(--ink-dim)]">
          Syllabus, previous-year papers and the questions that keep coming
          back. So nobody has to ask twice.
        </p>

        {/* A normal HTML form: pressing Search opens /search?q=... */}
        <form action="/search" className="mt-8 mx-auto max-w-xl flex flex-wrap gap-3">
          <input
            type="search"
            name="q"
            aria-label="Search the site"
            placeholder="Try: pigeonhole principle"
            className="flex-1 min-w-[220px] rounded-2xl border-[2.5px] border-[var(--rule-bright)] bg-[var(--bg-raised)] px-4 py-3.5 text-base text-[var(--ink)] placeholder:text-[var(--label)] shadow-[5px_5px_0_var(--shadow)] focus:outline-none focus:border-[var(--amber)]"
          />
          <button
            type="submit"
            className="sticker rounded-2xl bg-[#cfc8b6] text-[var(--on-color)] font-bold px-7 py-3.5 cursor-pointer"
          >
            Search
          </button>
        </form>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <span className="text-xs font-semibold text-[var(--label)]">Try searching:</span>
          {TRY_SEARCHING.map((term) => (
            <Link
              key={term}
              href={`/search?q=${encodeURIComponent(term)}`}
              className="chip rounded-full border-2 border-[var(--rule-bright)] bg-[var(--bg-raised)] px-3.5 py-1.5 text-sm font-semibold text-[var(--ink)]"
            >
              {term}
            </Link>
          ))}
        </div>
      </header>

      {/* ---------- Subjects, grouped by semester ---------- */}
      {semesters.map(({ semester, subjects }) => (
        <section key={semester} className="max-w-5xl mx-auto px-6 py-10">
          <h2 className="text-3xl md:text-4xl font-bold uppercase tracking-tight text-[var(--ink)]">
            Semester {semester}
          </h2>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {subjects.map((subject) => {
              const entries = getEntriesForSubject(subject.slug);
              // Build a list like ["Syllabus", "PYQs", "2 notes"] from what exists.
              const inside = KIND_ORDER.flatMap((kind) => {
                const count = entries.filter((e) => e.kind === kind).length;
                if (count === 0) return [];
                if (kind === "notes") {
                  return [`${count} ${count === 1 ? "note" : "notes"}`];
                }
                return [SHORT_LABELS[kind] ?? kind];
              });

              const tracker = getTrackerInfo(subject.slug);

              return (
                <Link
                  key={subject.slug}
                  href={`/${subject.slug}`}
                  className="sticker flex flex-col min-h-[240px] rounded-[22px] p-5 text-[var(--on-color)]"
                  style={{ background: TILE_COLOURS[allSlugs.indexOf(subject.slug) % TILE_COLOURS.length] }}
                >
                  <span className="text-3xl font-bold tracking-tight">
                    {subject.code ?? "Notes"}
                  </span>
                  <span className="mt-6 text-xl font-bold leading-tight">
                    {subject.name}
                  </span>
                  <span className="mt-2 text-sm leading-snug">
                    {subject.description}
                  </span>
                  <span className="mt-auto pt-4 text-xs font-bold">
                    {inside.length > 0 ? inside.join(" · ") : "nothing loaded yet"}
                  </span>
                  {tracker && (
                    <ProgressLine
                      subjectSlug={subject.slug}
                      slug={tracker.slug}
                      total={tracker.total}
                    />
                  )}
                </Link>
              );
            })}
          </div>
        </section>
      ))}

      {semesters.length === 0 && (
        <section className="max-w-5xl mx-auto px-6 py-10">
          <p className="text-[var(--ink-dim)] text-sm">
            No subjects yet — add one in{" "}
            <code className="text-[var(--amber)]">lib/subjects.ts</code>.
          </p>
        </section>
      )}

      {/* ---------- Archive + College ---------- */}
      <section className="max-w-5xl mx-auto px-6 py-10 grid gap-6 md:grid-cols-2">
        <Link
          href="/archive"
          className="sticker flex flex-col min-h-[190px] rounded-[22px] p-6 bg-[var(--bg-raised)] text-[var(--ink)] !border-[var(--rule-bright)] !shadow-[6px_6px_0_var(--terra)]"
        >
          <span className="text-xs font-bold tracking-widest text-[var(--terra)]">
            BEYOND THE CURRICULUM
          </span>
          <span className="mt-3 text-3xl font-bold tracking-tight">Archive</span>
          <span className="mt-2 text-sm leading-relaxed text-[var(--ink-dim)]">
            DSA practice and interview guides. Career-track, not for a specific
            semester.
          </span>
        </Link>

        <div className="flex flex-col min-h-[190px] rounded-[22px] p-6 bg-[var(--bg-raised)] border-[2.5px] border-[var(--rule-bright)] shadow-[6px_6px_0_var(--shadow)]">
          <span className="text-xs font-bold tracking-widest text-[var(--label)]">COLLEGE</span>
          <span className="mt-3 text-3xl font-bold tracking-tight text-[var(--ink)]">
            Your portals, one tap away
          </span>
          <span className="mt-2 text-sm leading-relaxed text-[var(--ink-dim)]">
            Opens SISTec&apos;s MILE and POD in a new tab. We never see or store
            your login.
          </span>
          <div className="mt-auto pt-4 flex flex-wrap gap-3">
            <a
              href={MILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="sticker rounded-xl bg-[var(--sage)] text-[var(--on-color)] font-bold text-sm px-5 py-2.5"
            >
              MILE ↗
            </a>
            <a
              href={POD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="sticker rounded-xl bg-[var(--mauve)] text-[var(--on-color)] font-bold text-sm px-5 py-2.5"
            >
              POD ↗
            </a>
          </div>
        </div>
      </section>

      <footer className="max-w-5xl mx-auto px-6 pt-6 pb-4">
        <p className="text-xs text-[var(--label)]">compiled with love.</p>
      </footer>
    </main>
  );
}
