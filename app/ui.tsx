import Link from "next/link";

// Small building blocks shared by the subject, note and archive pages.

// "← All subjects" style pill.
export function BackPill({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="sticker inline-block rounded-xl bg-[var(--bg-raised)] px-3.5 py-1.5 text-sm font-bold text-[var(--ink)] !border-[var(--rule-bright)]"
    >
      {children}
    </Link>
  );
}

// A row in a list of pages: title, summary, tags and a date, as a card.
export function EntryCard({
  href,
  title,
  summary,
  tags,
  date,
  status,
  label,
  accent,
}: {
  label?: string;
  accent?: string;
  href: string;
  title: string;
  summary?: string;
  tags?: string[];
  date?: string;
  status?: string;
}) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col rounded-2xl border-2 border-[var(--rule-bright)] bg-[var(--bg-raised)] p-5 transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]"
    >
      {label && (
        <span
          className="mb-3 self-start rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--on-color)]"
          style={{ background: accent ?? "var(--sage)" }}
        >
          {label}
        </span>
      )}
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-xl font-bold leading-snug text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
          {title}
        </h3>
        <span className="shrink-0 pt-1 text-[var(--label)] transition-transform group-hover:translate-x-1">
          →
        </span>
      </div>
      {summary && (
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--ink-dim)]">{summary}</p>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
        {status && (
          <span className="rounded-full bg-[var(--accent-dim)] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[var(--ink)]">
            {status}
          </span>
        )}
        {tags?.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-[var(--rule-bright)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--label)]"
          >
            {tag}
          </span>
        ))}
        {date && <span className="ml-auto text-xs text-[var(--label)]">{date}</span>}
      </div>
    </Link>
  );
}
