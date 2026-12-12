import type { Metadata } from "next";
import Link from "next/link";
import { BackPill } from "../../../ui";
import { notFound } from "next/navigation";
import {
  ARCHIVE_ORDER,
  ARCHIVE_LABELS,
  ArchiveCategory,
  getArchiveEntry,
  getAllArchiveMeta,
} from "@/lib/archive";

export function generateStaticParams() {
  const all = getAllArchiveMeta();
  return all.map((e) => ({ category: e.category, slug: e.slug }));
}

// Uses the `title` and `summary` from each archive file's frontmatter.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { category, slug } = await params;
  const entry = getAllArchiveMeta().find(
    (e) => e.category === category && e.slug === slug
  );
  if (!entry) return {};

  // "Arrays" alone says little in a shared link, so name the collection too.
  const title =
    entry.category === "leetcode-75" ? `LeetCode 75: ${entry.title}` : entry.title;

  return {
    title,
    description: entry.summary || undefined,
    openGraph: {
      title,
      description: entry.summary || undefined,
      type: "article",
    },
  };
}

export default async function ArchiveEntryPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  if (!ARCHIVE_ORDER.includes(category as ArchiveCategory)) notFound();

  const entry = await getArchiveEntry(category as ArchiveCategory, slug);
  if (!entry) notFound();

  return (
    <main className="flex-1 relative">
      <header className="max-w-3xl mx-auto px-6 pt-10 pb-8">
        <div className="flex items-center gap-2 flex-wrap mb-6 text-sm font-semibold text-[var(--label)]">
          <Link href="/" className="hover:text-[var(--ink)] transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link href="/archive" className="text-[var(--terra)] hover:text-[var(--ink)] transition-colors">
            Archive
          </Link>
          <span>/</span>
          <span>{ARCHIVE_LABELS[category as ArchiveCategory]}</span>
        </div>

        <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-[var(--ink)] leading-tight">
          {entry.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--label)]">
          {entry.date && <span>{entry.date}</span>}
          {entry.tags.map((tag) => (
            <span key={tag} className="rounded-full border border-[var(--rule-bright)] px-2.5 py-0.5">
              {tag}
            </span>
          ))}
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6">
        <div className="h-px bg-[var(--rule)] mb-8" />
      </div>

      <article className="max-w-3xl mx-auto px-6 pb-20">
        <div
          className="prose-note"
          dangerouslySetInnerHTML={{ __html: entry.html }}
        />
      </article>

      <div className="max-w-3xl mx-auto px-6 pb-16">
        <BackPill href="/archive">← Back to Archive</BackPill>
      </div>
    </main>
  );
}
