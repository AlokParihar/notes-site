import bank from "./advanced.json";
import { makeRng, shuffle } from "./rng";
import type { Question } from "./core";

// The Advanced section reads real questions from advanced.json.
// To add more: copy one entry in that file and edit it (see scripts/bank-check.ts to validate).
// "answer" is the position of the right option, starting at 0 (A = 0, B = 1, C = 2, D = 3).
// An entry with "answer": null is kept in the file but never used in drills.

export type BankQuestion = {
  id: string;
  topic: string;
  source: string;
  prompt: string;
  options: string[];
  answer: number | null;
  solution: string;
  verified: "key" | "claude" | "unresolved";
  note?: string;
};

export const ADVANCED = bank as BankQuestion[];
export const ADVANCED_SLUG = "advanced";
export const ADVANCED_INFO = {
  slug: ADVANCED_SLUG,
  name: "Advanced",
  blurb: "Harder questions from real placement papers, with full solutions.",
};

export const usableAdvanced = () => ADVANCED.filter((q) => q.answer !== null && q.options.length === 4);

export function makeAdvancedDrill(count: number, seed: number): Question[] {
  const r = makeRng(seed);
  return shuffle(r, usableAdvanced())
    .slice(0, count)
    .map((q) => ({
      id: q.id,
      topic: ADVANCED_SLUG,
      template: "bank",
      prompt: q.prompt,
      options: q.options,
      answer: q.answer as number,
      steps: [
        ...q.solution.split("\n"),
        ...(q.verified === "claude" ? ["Answer worked out and checked by Claude, not taken from an official answer key."] : []),
      ],
      params: {},
    }));
}
