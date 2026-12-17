import { numWrong, rupees, search, type Template, type Topic } from "../core";
import { fmt } from "../core";
import { pick, randInt } from "../rng";

const years = (n: number) => `${fmt(n)} years`;
const pct = (n: number) => `${fmt(n)}%`;

const si: Template = {
  id: "int-si",
  make: (r) => {
    const p = randInt(r, 5, 80) * 100;
    const rate = pick(r, [4, 5, 6, 8, 10, 12]);
    const t = randInt(r, 2, 6);
    const ans = (p * rate * t) / 100;
    return {
      prompt: `Find the simple interest on ${rupees(p)} at ${rate}% per year for ${t} years.`,
      correct: rupees(ans),
      wrong: numWrong(ans, [p * rate * t, (p * rate) / 100, ans + p, (p * rate * (t + 1)) / 100], rupees),
      steps: [`SI = P × R × T ÷ 100`, `= ${p} × ${rate} × ${t} ÷ 100`, `= ${rupees(ans)}`],
      params: { p, rate, t },
    };
  },
};

const siRate: Template = {
  id: "int-si-rate",
  make: (r) => {
    const p = randInt(r, 5, 60) * 100;
    const rate = randInt(r, 3, 15);
    const t = randInt(r, 2, 5);
    const interest = (p * rate * t) / 100;
    return {
      prompt: `${rupees(p)} earns simple interest of ${rupees(interest)} in ${t} years. What is the rate of interest per year?`,
      correct: pct(rate),
      wrong: numWrong(rate, [interest / p, (interest * 100) / p, rate * t, rate / t, rate + 1], pct),
      steps: [`R = SI × 100 ÷ (P × T)`, `= ${interest} × 100 ÷ (${p} × ${t})`, `= ${rate}%`],
      params: { p, rate, t },
    };
  },
};

const ci: Template = {
  id: "int-ci",
  make: (r) => {
    const p = randInt(r, 1, 12) * 400;
    const rate = pick(r, [5, 10, 20, 25]);
    const total = p * (1 + rate / 100) ** 2;
    const ans = Math.round((total - p) * 100) / 100;
    const si2 = (p * rate * 2) / 100;
    return {
      prompt: `Find the compound interest on ${rupees(p)} at ${rate}% per year for 2 years, compounded yearly.`,
      correct: rupees(ans),
      wrong: numWrong(ans, [si2, ans + p, si2 + (p * rate) / 100], rupees),
      steps: [
        `Amount after 2 years = P × (1 + R/100)²`,
        `= ${p} × (1 + ${rate}/100)² = ${rupees(Math.round(total * 100) / 100)}`,
        `CI = amount − principal = ${rupees(ans)}`,
      ],
      params: { p, rate },
    };
  },
};

const diff: Template = {
  id: "int-diff",
  make: (r) => {
    const p = randInt(r, 1, 15) * 400;
    const rate = pick(r, [5, 10, 20]);
    const ans = (p * rate * rate) / 10000;
    return {
      prompt: `What is the difference between compound interest and simple interest on ${rupees(p)} at ${rate}% per year for 2 years?`,
      correct: rupees(ans),
      wrong: numWrong(ans, [(p * rate) / 100, ans * 2, (p * rate * 2) / 100, ans / 2], rupees),
      steps: [
        `For 2 years, CI − SI = P × (R/100)²`,
        `= ${p} × (${rate}/100)²`,
        `= ${rupees(ans)}`,
      ],
      params: { p, rate },
    };
  },
};

const multiply: Template = {
  id: "int-multiply",
  make: (r) => {
    const { k, rate } = search(() => {
      const k = pick(r, [2, 3, 4, 5]);
      const rate = pick(r, [4, 5, 8, 10, 20, 25]);
      return (100 * (k - 1)) % rate === 0 ? { k, rate } : null;
    });
    const t = (100 * (k - 1)) / rate;
    const phrase = k === 2 ? "double itself" : k === 3 ? "triple itself" : `grow to ${k} times itself`;
    return {
      prompt: `At simple interest of ${rate}% per year, in how many years will a sum of money ${phrase}?`,
      correct: years(t),
      wrong: numWrong(t, [100 / rate, (100 * k) / rate, t * 2, t / 2], years),
      steps: [
        `Interest needed = ${k - 1} × principal`,
        `${rate}% per year, so ${k - 1} × 100 ÷ ${rate} years`,
        `= ${fmt(t)} years`,
      ],
      params: { k, rate },
    };
  },
};

export const interest: Topic = {
  slug: "interest",
  name: "Simple & Compound Interest",
  blurb: "Interest, rates, time and the CI vs SI gap.",
  templates: [si, siRate, ci, diff, multiply],
};
