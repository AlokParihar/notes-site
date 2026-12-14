import type { Metadata } from "next";
import { BackPill } from "../ui";
import { subjects, CURRENT_SEMESTER } from "@/lib/subjects";
import TodoClient from "./todo-client";

export const metadata: Metadata = {
  title: "My to-do list",
  description:
    "A simple study to-do list. Saved on your own device, no login.",
};

export default function TodoPage() {
  // Plain data for the client component: what the subject dropdown and quick-add chips need.
  const list = subjects.map((s) => ({
    slug: s.slug,
    name: s.name,
    code: s.code ?? "",
    semester: s.semester,
  }));

  return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-6 pt-10 pb-20">
      <BackPill href="/">← Home</BackPill>
      <h1 className="mt-6 text-3xl md:text-5xl font-bold tracking-tight text-[var(--ink)]">
        My to-do list
      </h1>
      <p className="mt-3 max-w-xl text-[var(--ink-dim)]">
        Write down what you need to do, tag it with a subject and a date, and
        tick it off. Saved on this device only: no login, nothing is sent
        anywhere.
      </p>
      <TodoClient subjects={list} currentSemester={CURRENT_SEMESTER} />
    </main>
  );
}
