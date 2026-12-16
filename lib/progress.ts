import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { getEntriesForSubject } from "./content";

// Only questions under "Unit …" / "Module …" headings get a checkbox.
// The browser-side tracker uses the same rule, so the two counts agree.
export const TRACKED_SECTION = /^(Unit|Module)\s/;

// Counts top-level bullet lines under tracked headings in a markdown file.
export function countTrackable(subjectSlug: string, kind: string, slug: string): number {
  const file = path.join(process.cwd(), "content", subjectSlug, kind, `${slug}.md`);
  const { content } = matter(fs.readFileSync(file, "utf-8"));
  let inSection = false;
  let count = 0;
  for (const line of content.split("\n")) {
    const h = line.match(/^##\s+(.*)$/);
    if (h) {
      inSection = TRACKED_SECTION.test(h[1].trim());
      continue;
    }
    if (inSection && /^[-*]\s/.test(line)) count++;
  }
  return count;
}

// Two kinds of page get ticks: Important Questions pages and Syllabus pages.
export function isTrackablePage(kind: string, slug: string): boolean {
  return (
    (kind === "qb" && slug.endsWith("important-questions")) ||
    kind === "syllabus"
  );
}

// "questions" = tick questions you've revised, "topics" = tick syllabus topics you've covered.
export type TrackerKind = "questions" | "topics";
export function trackerKind(kind: string): TrackerKind {
  return kind === "syllabus" ? "topics" : "questions";
}

// Every trackable page of a subject (used on the homepage tiles and subject header).
export function getTrackers(subjectSlug: string) {
  return getEntriesForSubject(subjectSlug)
    .filter((e) => isTrackablePage(e.kind, e.slug))
    .map((e) => ({
      slug: e.slug,
      kind: trackerKind(e.kind),
      total: countTrackable(subjectSlug, e.kind, e.slug),
    }))
    .filter((t) => t.total > 0);
}
