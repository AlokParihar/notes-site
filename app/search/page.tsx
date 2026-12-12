import type { Metadata } from "next";
import { BackPill } from "../ui";
import { Suspense } from "react";
import SearchClient from "./search-client";

export const metadata: Metadata = {
  title: "Search",
  description: "Search all syllabus, notes, question banks and previous-year papers.",
};

export default function SearchPage() {
  return (
    <main className="flex-1 max-w-5xl w-full mx-auto px-6 pt-10 pb-16">
      <BackPill href="/">← Home</BackPill>
      <h1 className="mt-6 mb-5 text-3xl md:text-5xl font-bold tracking-tight text-[var(--ink)]">
        Search
      </h1>
      <Suspense fallback={<p className="text-sm text-[var(--ink-dim)]">Loading…</p>}>
        <SearchClient />
      </Suspense>
    </main>
  );
}
