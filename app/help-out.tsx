import { FEEDBACK_PREFILLS, FEEDBACK_TYPES, PAPER_FORM_URL, feedbackLink, paperLink } from "@/lib/links";

// Two buttons at the bottom of a page: send us a paper, or tell us something is wrong.
// "page" is what gets pre-filled into the form (a page title or a subject name).
export default function HelpOut({
  page,
  subjectName,
}: {
  page: string;
  subjectName?: string;
}) {
  const paperFor = subjectName ?? page;
  return (
    <aside className="rounded-[22px] border-2 border-dashed border-[var(--rule-bright)] p-5 md:p-6">
      <h2 className="text-lg font-bold text-[var(--ink)]">Help make this better</h2>
      <p className="mt-1 text-sm text-[var(--ink-dim)]">
        Got a previous-year paper we don&apos;t have, or spotted a mistake? It takes a minute.
        {!FEEDBACK_PREFILLS && !PAPER_FORM_URL && (
          <>
            {" "}In the form, mention: <span className="font-semibold text-[var(--ink)]">{paperFor}</span>.
          </>
        )}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <a
          href={paperLink(paperFor)}
          target="_blank"
          rel="noopener noreferrer"
          className="sticker rounded-xl bg-[var(--ochre)] px-4 py-2 text-sm font-bold text-[var(--on-color)]"
        >
          Send a paper ↗
        </a>
        <a
          href={feedbackLink(FEEDBACK_TYPES.mistake, page)}
          target="_blank"
          rel="noopener noreferrer"
          className="sticker rounded-xl bg-[var(--bg-raised)] px-4 py-2 text-sm font-bold text-[var(--ink)] !border-[var(--rule-bright)]"
        >
          Report a mistake ↗
        </a>
      </div>
    </aside>
  );
}
