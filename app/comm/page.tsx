import type { Metadata } from "next";
import { BackPill } from "../ui";
import CommClient from "./comm-client";

export const metadata: Metadata = {
  title: "Communication Lab",
  description: "Speaking prompts with a timer and optional recording, plus email and message rewrites. Nothing leaves your device.",
};

export default function CommPage() {
  return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-6 pt-10 pb-20">
      <BackPill href="/">← Home</BackPill>
      <h1 className="mt-6 text-3xl md:text-5xl font-bold tracking-tight text-[var(--ink)]">Communication Lab</h1>
      <p className="mt-3 max-w-xl text-[var(--ink-dim)]">
        Practise speaking out loud and writing clearly. Recordings stay on your device and are never uploaded.
      </p>
      <CommClient />
    </main>
  );
}
