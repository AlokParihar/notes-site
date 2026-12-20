import type { Metadata } from "next";
import { BackPill } from "../ui";
import { TOPICS, MIXED, ADVANCED_INFO, usableAdvanced } from "@/lib/arena";
import ArenaHome from "./arena-home";

export const metadata: Metadata = {
  title: "Practice Arena",
  description:
    "Aptitude practice with endless fresh questions, timed drills and a skill map. Saved on your device, no login.",
};

export default function ArenaPage() {
  const topics = TOPICS.map((t) => ({ slug: t.slug, name: t.name, blurb: t.blurb }));
  return (
    <main className="flex-1 max-w-6xl w-full mx-auto px-6 pt-10 pb-20">
      <BackPill href="/">← Home</BackPill>
      <h1 className="mt-6 text-3xl md:text-5xl font-bold tracking-tight text-[var(--ink)]">
        Practice Arena
      </h1>
      <p className="mt-3 max-w-xl text-[var(--ink-dim)]">
        Aptitude drills with fresh questions every time, a timer, and the working
        for every answer. Sign in (top right) to keep your progress on every device.
      </p>
      <ArenaHome topics={topics} mixed={MIXED} advanced={{ ...ADVANCED_INFO, count: usableAdvanced().length }} />
    </main>
  );
}
