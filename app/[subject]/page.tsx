import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { subjects, getSubject, getTileColour } from "@/lib/subjects";
import { getEntriesForSubject, KIND_ORDER, KIND_LABELS } from "@/lib/content";
import { BackPill, EntryCard } from "../ui";

export function generateStaticParams() {
  return subjects.map((s) => ({ subject: s.slug }));
}

// Sets the browser-tab title and link preview for each subject page.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string }>;
}): Promise<Metadata> {
  const { subject: subjectSlug } = await params;
  const subject = getSubject(subjectSlug);
  if (!subject) return {};

  const title = subject.code ? `${subject.name} (${subject.code})` : subject.name;
  const description = `${subject.description} Semester ${subject.semester} — The Inner Sanctum.`;

  return {
    title,
    description,
    openGraph: { title, description, type: "website" },
  };
}

export default async function SubjectPage({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject: subjectSlug } = await params;
  const subject = getSubject(subjectSlug);
  if (!subject) notFound();

  const entries = getEntriesForSubject(subjectSlug);
  // Sections that have pages, and the ones that don't (shown as one quiet line).
  const filled = KIND_ORDER.filter((kind) => entries.some((e) => e.kind === kind));
  const empty = KIND_ORDER.filter((kind) => !filled.includes(kind));

  return (
    <main className="flex-1 relative">
      <div className="max-w-5xl mx-auto px-6 pt-10">
        <BackPill href="/">← All subjects</BackPill>

        {/* Header block in the same colour as this subject's homepage tile */}
        <div
          className="sticker mt-6 rounded-[22px] p-6 md:p-8 text-[var(--on-color)]"
          style={{ background: getTileColour(subjectSlug) }}
        >
          <div className="flex flex-wrap items-center gap-3 text-sm font-bold">
            {subject.code && <span className="rounded-full bg-[var(--on-color)] px-3 py-1 text-[var(--ink)]">{subject.code}</span>}
            <span>Semester {subject.semester}</span>
          </div>
          <h1 className="mt-4 text-3xl md:text-5xl font-bold tracking-tight leading-tight">
            {subject.name}
          </h1>
          <p className="mt-3 max-w-xl text-base md:text-lg leading-snug">{subject.description}</p>
        </div>
      </div>

      {filled.map((kind) => {
        const list = entries.filter((e) => e.kind === kind);
        return (
          <section key={kind} className="max-w-5xl mx-auto px-6 pt-12">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--ink)]">
              {KIND_LABELS[kind]}
              <span className="ml-3 text-base font-semibold text-[var(--label)]">{list.length}</span>
            </h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {list.map((entry) => (
                <EntryCard
                  key={entry.slug}
                  href={`/${subjectSlug}/${kind}/${entry.slug}`}
                  title={entry.title}
                  summary={entry.summary}
                  tags={entry.tags}
                  date={entry.date}
                  status={entry.status}
                />
              ))}
            </div>
          </section>
        );
      })}

      {empty.length > 0 && (
        <p className="max-w-5xl mx-auto px-6 pt-12 pb-16 text-sm text-[var(--label)]">
          Not added yet: {empty.map((k) => KIND_LABELS[k]).join(" · ")}
        </p>
      )}
      {empty.length === 0 && <div className="pb-16" />}
    </main>
  );
}
