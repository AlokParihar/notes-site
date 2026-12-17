import { fmt, numWrong, search, type Template, type Topic } from "../core";
import { pick, randInt } from "../rng";

const num = (n: number) => fmt(n);

const newNumber: Template = {
  id: "avg-new",
  make: (r) => {
    const { n, a, b } = search(() => {
      const n = randInt(r, 4, 15);
      const a = randInt(r, 20, 80);
      const b = a + randInt(r, 1, 6);
      return { n, a, b };
    });
    const x = b * (n + 1) - n * a;
    return {
      prompt: `The average of ${n} numbers is ${a}. When one more number is included, the average becomes ${b}. What is the new number?`,
      correct: num(x),
      wrong: numWrong(x, [b, a + b, (b - a) * n, b * n - a * n], num),
      steps: [
        `Old total = ${n} × ${a} = ${n * a}`,
        `New total = ${n + 1} × ${b} = ${(n + 1) * b}`,
        `New number = ${(n + 1) * b} − ${n * a} = ${x}`,
      ],
      params: { n, a, b },
    };
  },
};

const replace: Template = {
  id: "avg-replace",
  make: (r) => {
    const { n, a, p, q } = search(() => {
      const n = pick(r, [4, 5, 6, 8, 10, 12]);
      const a = randInt(r, 20, 60);
      const p = randInt(r, 15, 40);
      const k = randInt(r, 1, 6);
      const q = p + k * n;
      return { n, a, p, q };
    });
    const ans = a + (q - p) / n;
    return {
      prompt: `The average age of ${n} people is ${a} years. A ${p}-year-old leaves and a ${q}-year-old joins. What is the new average age?`,
      correct: `${num(ans)} years`,
      wrong: numWrong(ans, [a + (q - p), a + (q - p) / (n + 1), a - (q - p) / n], (x) => `${num(x)} years`),
      steps: [
        `Total age changes by ${q} − ${p} = ${q - p}`,
        `Average changes by ${q - p} ÷ ${n} = ${fmt((q - p) / n)}`,
        `New average = ${a} + ${fmt((q - p) / n)} = ${num(ans)}`,
      ],
      params: { n, a, p, q },
    };
  },
};

const weighted: Template = {
  id: "avg-weighted",
  make: (r) => {
    const { n1, a1, n2, a2 } = search(() => {
      const n1 = randInt(r, 10, 40);
      const n2 = randInt(r, 10, 40);
      const a1 = randInt(r, 40, 80);
      const a2 = randInt(r, 40, 80);
      if (a1 === a2 || (n1 * a1 + n2 * a2) % (n1 + n2) !== 0) return null;
      return { n1, a1, n2, a2 };
    });
    const ans = (n1 * a1 + n2 * a2) / (n1 + n2);
    return {
      prompt: `Section A has ${n1} students with an average of ${a1} marks. Section B has ${n2} students with an average of ${a2} marks. What is the average of all the students together?`,
      correct: `${num(ans)} marks`,
      wrong: numWrong(ans, [(a1 + a2) / 2, a1 + a2 - ans, Math.max(a1, a2) - 1], (x) => `${num(x)} marks`),
      steps: [
        `Section A total = ${n1} × ${a1} = ${n1 * a1}`,
        `Section B total = ${n2} × ${a2} = ${n2 * a2}`,
        `Combined = (${n1 * a1} + ${n2 * a2}) ÷ ${n1 + n2} = ${num(ans)}`,
      ],
      params: { n1, a1, n2, a2 },
    };
  },
};

const consecutive: Template = {
  id: "avg-consecutive",
  make: (r) => {
    const kind = pick(r, ["odd", "even", "natural"] as const);
    const n = randInt(r, 6, 40);
    const ans = kind === "odd" ? n : kind === "even" ? n + 1 : (n + 1) / 2;
    const name = kind === "odd" ? "odd numbers" : kind === "even" ? "even numbers" : "natural numbers";
    const sum = kind === "odd" ? n * n : kind === "even" ? n * (n + 1) : (n * (n + 1)) / 2;
    return {
      prompt: `What is the average of the first ${n} ${name}?`,
      correct: num(ans),
      wrong: numWrong(ans, [n, n + 1, n / 2, (n + 1) / 2, n - 1, n + 2], num),
      steps: [
        `Sum of the first ${n} ${name} = ${sum}`,
        `Average = ${sum} ÷ ${n} = ${num(ans)}`,
      ],
      params: { n, kind: kind === "odd" ? 0 : kind === "even" ? 1 : 2 },
    };
  },
};

const missing: Template = {
  id: "avg-missing",
  make: (r) => {
    const { avg, known } = search(() => {
      const avg = randInt(r, 55, 85);
      const known = Array.from({ length: 4 }, () => randInt(r, 40, 95));
      const x = avg * 5 - known.reduce((s, v) => s + v, 0);
      return x >= 0 && x <= 100 ? { avg, known } : null;
    });
    const x = avg * 5 - known.reduce((s, v) => s + v, 0);
    return {
      prompt: `A student scored ${known.join(", ")} in four tests. What must the fifth score be so that the average of all five is ${avg}?`,
      correct: num(x),
      wrong: numWrong(x, [avg, avg * 4 - known.reduce((s, v) => s + v, 0), known.reduce((s, v) => s + v, 0) / 4], num),
      steps: [
        `Needed total = 5 × ${avg} = ${avg * 5}`,
        `Already have ${known.join(" + ")} = ${known.reduce((s, v) => s + v, 0)}`,
        `Fifth score = ${avg * 5} − ${known.reduce((s, v) => s + v, 0)} = ${x}`,
      ],
      params: { avg, k0: known[0], k1: known[1], k2: known[2], k3: known[3] },
    };
  },
};

export const averages: Topic = {
  slug: "averages",
  name: "Averages",
  blurb: "Totals, replacements and combined averages.",
  templates: [newNumber, replace, weighted, consecutive, missing],
};
