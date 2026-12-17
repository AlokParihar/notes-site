import { fmt, numWrong, type Template, type Topic } from "../core";
import { pick, randInt } from "../rng";

const pc = (n: number) => `${fmt(n)}%`;

// Describes a net percentage change in words, e.g. "4% decrease".
export function changeText(n: number): string {
  const v = Number(n.toFixed(2));
  if (v === 0) return "No change";
  return `${fmt(Math.abs(v))}% ${v > 0 ? "increase" : "decrease"}`;
}

const of: Template = {
  id: "pct-of",
  make: (r) => {
    const pct = pick(r, [5, 10, 12.5, 15, 20, 25, 30, 35, 40, 45, 60, 75, 80, 120, 150]);
    const n = 40 * randInt(r, 3, 60);
    const ans = (n * pct) / 100;
    return {
      prompt: `What is ${fmt(pct)}% of ${n}?`,
      correct: fmt(ans),
      wrong: numWrong(ans, [(n * (100 - pct)) / 100, (n * pct) / 10, (n * pct) / 1000], fmt),
      steps: [`${fmt(pct)}% of ${n} = ${n} × ${fmt(pct)} / 100`, `= ${fmt(ans)}`],
      params: { pct, n },
    };
  },
};

const whatPercent: Template = {
  id: "pct-what",
  make: (r) => {
    const pct = pick(r, [12.5, 20, 25, 37.5, 40, 50, 60, 62.5, 75, 80, 120, 125, 150]);
    const b = 40 * randInt(r, 1, 25);
    const a = (b * pct) / 100;
    return {
      prompt: `${a} is what percent of ${b}?`,
      correct: pc(pct),
      wrong: numWrong(pct, [100 - pct, (b / a) * 100, pct + 10], pc),
      steps: [`Percent = (${a} / ${b}) × 100`, `= ${pc(pct)}`],
      params: { a, b },
    };
  },
};

const successive: Template = {
  id: "pct-successive",
  make: (r) => {
    const p = pick(r, [10, 20, 25, 30, 40, 50]);
    const q = pick(r, [10, 20, 25, 30, 50]);
    const net = p - q - (p * q) / 100;
    const naive = p - q;
    const wrong = [changeText(naive), changeText(-net), changeText(p - q + (p * q) / 100)];
    wrong.push(changeText(net + 5), changeText(net - 5), changeText(net + 10));
    return {
      prompt: `The price of an article is increased by ${p}% and then decreased by ${q}%. What is the net change in price?`,
      correct: changeText(net),
      wrong,
      steps: [
        `Take the price as 100.`,
        `After a ${p}% rise: 100 × ${100 + p}/100 = ${fmt(100 + p)}`,
        `After a ${q}% fall: ${fmt(100 + p)} × ${100 - q}/100 = ${fmt(((100 + p) * (100 - q)) / 100)}`,
        `Net change = ${fmt(((100 + p) * (100 - q)) / 100)} − 100 = ${fmt(net)}% → ${changeText(net)}`,
      ],
      params: { p, q },
    };
  },
};

const growth: Template = {
  id: "pct-growth",
  make: (r) => {
    const rate = pick(r, [5, 10, 15, 20, 25]);
    const base = 400 * randInt(r, 2, 60);
    const ans = (base * (100 + rate) * (100 + rate)) / 10000;
    return {
      prompt: `The population of a town is ${base}. It increases by ${rate}% every year. What will it be after 2 years?`,
      correct: fmt(ans),
      wrong: numWrong(ans, [base * (1 + (2 * rate) / 100), (base * (100 + rate)) / 100, base * Math.pow(1 + rate / 100, 3)], fmt),
      steps: [
        `After 2 years = ${base} × (1 + ${rate}/100)²`,
        `= ${base} × (${100 + rate}/100)²`,
        `= ${fmt(ans)}`,
      ],
      params: { base, rate },
    };
  },
};

const moreLess: Template = {
  id: "pct-more-less",
  make: (r) => {
    const y = pick(r, [25, 60, 100, 150, 300, 400]);
    const ans = (y * 100) / (100 + y);
    return {
      prompt: `If A's salary is ${y}% more than B's, then B's salary is what percent less than A's?`,
      correct: pc(ans),
      wrong: numWrong(ans, [y, 100 - y, ans + 10], pc),
      steps: [
        `Let B = 100. Then A = ${100 + y}.`,
        `B is less than A by ${y}.`,
        `Percent less = ${y} / ${100 + y} × 100 = ${pc(ans)}`,
      ],
      params: { y },
    };
  },
};

const pass: Template = {
  id: "pct-pass",
  make: (r) => {
    const p = pick(r, [30, 35, 40, 45, 50]);
    const total = 20 * randInt(r, 10, 60);
    const passMarks = (total * p) / 100;
    const f = randInt(r, 1, 6) * 5;
    const got = passMarks - f;
    return {
      prompt: `A student needs ${p}% marks to pass. He scores ${got} marks and fails by ${f} marks. What is the maximum marks of the exam?`,
      correct: fmt(total),
      wrong: numWrong(total, [got + f, (got * 100) / p, (got + f) * 2], fmt),
      steps: [
        `Pass marks = ${got} + ${f} = ${passMarks}`,
        `${p}% of total = ${passMarks}`,
        `Total = ${passMarks} × 100 / ${p} = ${fmt(total)}`,
      ],
      params: { p, got, f },
    };
  },
};

export const percentages: Topic = {
  slug: "percentages",
  name: "Percentages",
  blurb: "Percent of a number, successive change, growth, passing marks.",
  templates: [of, whatPercent, successive, growth, moreLess, pass],
};
