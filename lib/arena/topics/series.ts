import { fmt, numWrong, search, type Draft, type Template, type Topic } from "../core";
import { pick, randInt } from "../rng";

const show = (xs: number[]) => xs.join(", ");

function seriesDraft(
  shown: number[],
  next: number,
  mistakes: number[],
  rule: string[],
  params: Record<string, number>
): Draft {
  return {
    prompt: `What comes next in the series?\n${show(shown)}, ?`,
    correct: fmt(next),
    wrong: numWrong(next, mistakes, fmt),
    steps: rule,
    params,
  };
}

const ap: Template = {
  id: "series-ap",
  make: (r) => {
    const a = randInt(r, 1, 50);
    const d = randInt(r, 2, 13);
    const xs = [0, 1, 2, 3, 4].map((i) => a + i * d);
    const next = a + 5 * d;
    return seriesDraft(xs, next, [next + d, next - d, next + 1], [`Each term is ${d} more than the one before.`, `${xs[4]} + ${d} = ${next}`], { a, d });
  },
};

const gp: Template = {
  id: "series-gp",
  make: (r) => {
    const a = randInt(r, 1, 6);
    const m = pick(r, [2, 3, 4]);
    const xs = [0, 1, 2, 3, 4].map((i) => a * Math.pow(m, i));
    const next = a * Math.pow(m, 5);
    return seriesDraft(xs, next, [xs[4] + (xs[4] - xs[3]), next + a, next - m], [`Each term is ${m} times the one before.`, `${xs[4]} × ${m} = ${next}`], { a, m });
  },
};

const linear: Template = {
  id: "series-linear",
  make: (r) => {
    const { a, m, c, xs } = search(() => {
      const a = randInt(r, 2, 6);
      const m = pick(r, [2, 3]);
      const c = pick(r, [-3, -2, -1, 1, 2, 3, 4, 5]);
      const xs = [a];
      for (let i = 1; i < 5; i++) xs.push(xs[i - 1] * m + c);
      const ok = xs.every((v, i) => v > 0 && (i === 0 || v > xs[i - 1]));
      return ok ? { a, m, c, xs } : null;
    });
    const next = xs[4] * m + c;
    return seriesDraft(
      xs,
      next,
      [xs[4] * m, xs[4] + (xs[4] - xs[3]), next + c],
      [`Each term = previous × ${m} ${c > 0 ? "+" : "−"} ${Math.abs(c)}.`, `${xs[4]} × ${m} ${c > 0 ? "+" : "−"} ${Math.abs(c)} = ${next}`],
      { a, m, c }
    );
  },
};

const growingDiff: Template = {
  id: "series-diff",
  make: (r) => {
    const a = randInt(r, 1, 20);
    const d = randInt(r, 1, 6);
    const k = randInt(r, 1, 4);
    const diffs = [0, 1, 2, 3, 4, 5].map((i) => d + i * k);
    const xs = [a];
    for (let i = 0; i < 5; i++) xs.push(xs[i] + diffs[i]);
    const next = xs[5] + diffs[5];
    return seriesDraft(
      xs,
      next,
      [xs[5] + diffs[4], next + k, next - k],
      [`The differences are ${show(diffs.slice(0, 5))}: they grow by ${k} each time.`, `Next difference = ${diffs[5]}`, `${xs[5]} + ${diffs[5]} = ${next}`],
      { a, d, k }
    );
  },
};

const squares: Template = {
  id: "series-squares",
  make: (r) => {
    const n0 = randInt(r, 1, 8);
    const c = randInt(r, -4, 6);
    const xs = [0, 1, 2, 3, 4].map((i) => (n0 + i) * (n0 + i) + c);
    const n = n0 + 5;
    const next = n * n + c;
    return seriesDraft(
      xs,
      next,
      [n * n, (n - 1) * (n - 1) + c + 2 * (n - 1), next + 2],
      [`The terms are squares ${c === 0 ? "" : c > 0 ? `plus ${c}` : `minus ${-c}`}: ${[0, 1, 2, 3, 4].map((i) => `${n0 + i}²`).join(", ")}…`, `Next: ${n}² ${c === 0 ? "" : c > 0 ? `+ ${c}` : `− ${-c}`} = ${next}`],
      { n0, c }
    );
  },
};

const cubes: Template = {
  id: "series-cubes",
  make: (r) => {
    const n0 = randInt(r, 1, 5);
    const c = randInt(r, -3, 5);
    const xs = [0, 1, 2, 3, 4].map((i) => Math.pow(n0 + i, 3) + c);
    const n = n0 + 5;
    const next = Math.pow(n, 3) + c;
    return seriesDraft(
      xs,
      next,
      [Math.pow(n, 3), Math.pow(n - 1, 3) + c + 3 * (n - 1) * (n - 1), next + 6],
      [`The terms are cubes ${c === 0 ? "" : c > 0 ? `plus ${c}` : `minus ${-c}`}: ${[0, 1, 2, 3, 4].map((i) => `${n0 + i}³`).join(", ")}…`, `Next: ${n}³ ${c === 0 ? "" : c > 0 ? `+ ${c}` : `− ${-c}`} = ${next}`],
      { n0, c }
    );
  },
};

const alternating: Template = {
  id: "series-alt",
  make: (r) => {
    const { a, b, d1, d2 } = search(() => {
      const a = randInt(r, 2, 30);
      const b = randInt(r, 2, 30);
      const d1 = randInt(r, 2, 9);
      const d2 = randInt(r, 2, 9);
      return d1 !== d2 && a !== b ? { a, b, d1, d2 } : null;
    });
    const xs = [a, b, a + d1, b + d2, a + 2 * d1, b + 2 * d2, a + 3 * d1];
    const next = b + 3 * d2;
    return seriesDraft(
      xs,
      next,
      [a + 4 * d1, next + d2, next - d2],
      [
        `Two series are mixed together.`,
        `Odd places: ${a}, ${a + d1}, ${a + 2 * d1}, ${a + 3 * d1} (add ${d1})`,
        `Even places: ${b}, ${b + d2}, ${b + 2 * d2}, … (add ${d2}), so next = ${b + 2 * d2} + ${d2} = ${next}`,
      ],
      { a, b, d1, d2 }
    );
  },
};

const fib: Template = {
  id: "series-fib",
  make: (r) => {
    const x = randInt(r, 1, 5);
    const y = randInt(r, 1, 5);
    const xs = [x, y];
    for (let i = 2; i < 6; i++) xs.push(xs[i - 1] + xs[i - 2]);
    const next = xs[4] + xs[5];
    return seriesDraft(xs, next, [xs[5] * 2, xs[5] + (xs[5] - xs[4]), next + 1], [`Each term is the sum of the two terms before it.`, `${xs[4]} + ${xs[5]} = ${next}`], { x, y });
  },
};

export const series: Topic = {
  slug: "number-series",
  name: "Number Series",
  blurb: "Spot the pattern: steps, multipliers, squares, mixed series.",
  templates: [ap, gp, linear, growingDiff, squares, cubes, alternating, fib],
};
