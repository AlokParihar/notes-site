import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSubject, getTileColour } from "@/lib/subjects";
import { BackPill } from "../../../ui";
import HelpOut from "../../../help-out";
import { getEntry, getAllEntryMeta, EntryKind, KIND_LABELS, KIND_ORDER } from "@/lib/content";
import { countTrackable, isTrackablePage, trackerKind } from "@/lib/progress";
import { progressKey } from "@/lib/progress-key";
import QuestionTracker from "./question-tracker";

export function generateStaticParams() {
  const all = getAllEntryMeta();
  return all.map((e) => ({
    subject: e.subjectSlug,
    kind: e.kind,
    slug: e.slug,
  }));
}

// Uses the `title` and `summary` from each markdown file's frontmatter.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string; kind: string; slug: string }>;
}): Promise<Metadata> {
  const { subject: subjectSlug, kind, slug } = await params;
  const entry = getAllEntryMeta().find(
    (e) => e.subjectSlug === subjectSlug && e.kind === kind && e.slug === slug
  );
  if (!entry) return {};

  return {
    title: entry.title,
    description: entry.summary || undefined,
    openGraph: {
      title: entry.title,
      description: entry.summary || undefined,
      type: "article",
    },
  };
}

export default async function EntryPage({
  params,
}: {
  params: Promise<{ subject: string; kind: string; slug: string }>;
}) {
  const { subject: subjectSlug, kind, slug } = await params;
  const subject = getSubject(subjectSlug);
  if (!subject || !KIND_ORDER.includes(kind as EntryKind)) notFound();

  const entry = await getEntry(subjectSlug, kind as EntryKind, slug);
  if (!entry) notFound();

  return (
    <main className="flex-1 relative">
      <header className="max-w-3xl mx-auto px-6 pt-10 pb-8">
        <div className="flex items-center gap-2 flex-wrap mb-6 text-sm font-semibold text-[var(--label)]">
          <Link href="/" className="hover:text-[var(--ink)] transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link
            href={`/${subjectSlug}`}
            className="hover:text-[var(--ink)] transition-colors"
            style={{ color: getTileColour(subjectSlug) }}
          >
            {subject.code ?? subject.name}
          </Link>
          <span>/</span>
          <span>{KIND_LABELS[kind as EntryKind]}</span>
        </div>

        <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-[var(--ink)] leading-tight">
          {entry.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--label)]">
          {entry.date && <span>{entry.date}</span>}
          {entry.status && (
            <span className="rounded-full bg-[var(--accent-dim)] px-2.5 py-0.5 font-bold uppercase text-[var(--ink)]">
              {entry.status}
            </span>
          )}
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
        {isTrackablePage(kind, slug) ? (
          <QuestionTracker
            html={entry.html}
            storageKey={progressKey(subjectSlug, slug)}
            total={countTrackable(subjectSlug, kind, slug)}
            noun={trackerKind(kind)}
          />
        ) : (
          <div className="prose-note" dangerouslySetInnerHTML={{ __html: entry.html }} />
        )}
      </article>

      <div className="max-w-3xl mx-auto px-6 pb-10">
        <HelpOut page={`${entry.title} (/${subjectSlug}/${kind}/${slug})`} subjectName={subject.name} />
      </div>

      <div className="max-w-3xl mx-auto px-6 pb-16">
        <BackPill href={`/${subjectSlug}`}>← Back to {subject.name}</BackPill>
      </div>
    </main>
  );
}