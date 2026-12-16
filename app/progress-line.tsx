"use client";

import { progressKey } from "@/lib/progress-key";
import { useProgress } from "@/lib/progress-store";

// "12 / 51 important questions revised" or "8 / 40 syllabus topics covered".
// Shows nothing until the visitor has ticked at least one item.
export default function ProgressLine({
  subjectSlug,
  slug,
  total,
  kind,
}: {
  subjectSlug: string;
  slug: string;
  total: number;
  kind: "questions" | "topics";
}) {
  const done = useProgress(progressKey(subjectSlug, slug));
  const count = Math.min(done.length, total);
  if (count === 0 || total === 0) return null;
  return (
    <p className="text-xs font-bold text-[var(--on-color)] mt-1">
      {kind === "topics"
        ? `covered ${count} / ${total} syllabus topics`
        : `revised ${count} / ${total} important questions`}
    </p>
  );
}
