import { gcd, shuffle, type Rng } from "./rng";

// A "template" is a recipe for one kind of question. It picks random numbers,
// works out the answer, and returns a Draft. The engine then turns the Draft
// into a finished Question with four shuffled options.

export type Draft = {
  prompt: string;
  correct: string; // the right option, as text
  wrong: string[]; // believable wrong options, best ones first
  steps: string[]; // the working, shown in the review
  params: Record<string, number>; // the numbers used (the self-check reads these)
};

export type Template = { id: string; make: (r: Rng) => Draft };

export type Topic = {
  slug: string;
  name: string;
  blurb: string;
  templates: Template[];
};

export type Question = {
  id: string;
  topic: string; // topic slug
  template: string; // template id
  prompt: string;
  options: string[]; // always 4
  answer: number; // index into options
  steps: string[];
  params: Record<string, number>;
};

// ---------- number formatting ----------

// 12.5 -> "12.5", 48 -> "48", 16.6667 -> "16.67"
export function fmt(n: number): string {
  return String(Number(n.toFixed(2)));
}

// Indian digit grouping: 1234567 -> "12,34,567"
export function inr(n: number): string {
  const neg = n < 0;
  const fixed = Math.abs(n).toFixed(2);
  const [whole, dec] = fixed.split(".");
  let grouped: string;
  if (whole.length <= 3) {
    grouped = whole;
  } else {
    const last3 = whole.slice(-3);
    const rest = whole.slice(0, -3);
    grouped = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + last3;
  }
  const decimals = dec === "00" ? "" : "." + dec.replace(/0$/, "");
  return (neg ? "-" : "") + grouped + decimals;
}

export const rupees = (n: number) => `₹${inr(n)}`;

// "a:b" in lowest terms
export function ratio(a: number, b: number): string {
  const g = gcd(a, b);
  return `${a / g}:${b / g}`;
}

// ---------- believable wrong answers ----------

// Builds wrong options for a numeric answer. Order of preference:
//   1. the "common mistakes" the template supplies
//   2. nearby values of the same kind (whole numbers stay whole numbers)
//   3. mistakes that look odd (e.g. decimals when the answer is whole), last resort
export function numWrong(
  correct: number,
  mistakes: number[],
  f: (n: number) => string,
  allowNonPositive = false
): string[] {
  const right = f(correct);
  const out: string[] = [];
  const add = (n: number) => {
    if (!Number.isFinite(n)) return;
    if (!allowNonPositive && n <= 0) return;
    const s = f(n);
    if (s === right || out.includes(s)) return;
    out.push(s);
  };
  const whole = Number.isInteger(correct);
  const soft: number[] = [];
  for (const m of mistakes) {
    if (whole && !Number.isInteger(m)) soft.push(m);
    else add(m);
  }
  const steps = whole ? [1, 2, 3, 4, 5, 10] : [0.5, 1, 2, 0.25, 5];
  for (const s of steps) {
    add(correct + s);
    add(correct - s);
  }
  soft.forEach(add);
  return out;
}

// ---------- building a finished question ----------

export function buildQuestion(
  r: Rng,
  topic: string,
  template: Template,
  tag: string
): Question {
  const d = template.make(r);
  const wrong: string[] = [];
  for (const w of d.wrong) {
    if (w !== d.correct && !wrong.includes(w)) wrong.push(w);
  }
  if (wrong.length < 3) {
    throw new Error(`Template ${template.id} gave only ${wrong.length} wrong options`);
  }
  const options = shuffle(r, [d.correct, ...wrong.slice(0, 3)]);
  return {
    id: `${template.id}-${tag}`,
    topic,
    template: template.id,
    prompt: d.prompt,
    options,
    answer: options.indexOf(d.correct),
    steps: d.steps,
    params: d.params,
  };
}

// Keeps trying until `gen` returns something (used when random numbers must
// satisfy a rule, e.g. "the answer must be a whole number").
export function search<T>(gen: () => T | null, tries = 500): T {
  for (let i = 0; i < tries; i++) {
    const v = gen();
    if (v !== null) return v;
  }
  throw new Error("search: no valid numbers found");
}
