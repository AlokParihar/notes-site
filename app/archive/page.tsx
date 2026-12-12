import type { Metadata } from "next";
import { BackPill, EntryCard } from "../ui";
import { ARCHIVE_ORDER, ARCHIVE_LABELS, getArchiveByCategory } from "@/lib/archive";

const ARCHIVE_DESCRIPTION =
  "Career-track material, not tied to any semester: 75 LeetCode problems with C++ solutions and interview guides.";

export const metadata: Metadata = {
  title: "Archive",
  description: ARCHIVE_DESCRIPTION,
  openGraph: { title: "Archive", description: ARCHIVE_DESCRIPTION, type: "website" },
};

export default function ArchivePage() {
  return (
    <main className="flex-1 relative">
      <div className="max-w-5xl mx-auto px-6 pt-10">
        <BackPill href="/">← All subjects</BackPill>

        <div className="sticker mt-6 rounded-[22px] bg-[var(--terra)] p-6 md:p-8 text-[var(--on-color)]">
          <span className="text-sm font-bold">Beyond the curriculum</span>
          <h1 className="mt-3 text-3xl md:text-5xl font-bold tracking-tight">Archive</h1>
          <p className="mt-3 max-w-xl text-base md:text-lg leading-snug">
            Career-track material, not tied to any semester. DSA practice,
            interview guides, whatever&apos;s worth keeping around.
          </p>
        </div>
      </div>

      {ARCHIVE_ORDER.map((category) => {
        const entries = getArchiveByCategory(category);
        if (entries.length === 0) return null;
        return (
          <section key={category} className="max-w-5xl mx-auto px-6 pt-12 pb-4">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--ink)]">
              {ARCHIVE_LABELS[category]}
              <span className="ml-3 text-base font-semibold text-[var(--label)]">{entries.length}</span>
            </h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {entries.map((entry) => (
                <EntryCard
                  key={entry.slug}
                  href={`/archive/${category}/${entry.slug}`}
                  title={entry.title}
                  summary={entry.summary}
                  tags={entry.tags}
                />
              ))}
            </div>
          </section>
        );
      })}
      <div className="pb-16" />
    </main>
  );
}
