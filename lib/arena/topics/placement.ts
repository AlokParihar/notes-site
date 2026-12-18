import { fmt, numWrong, rupees, search, type Template, type Topic } from "../core";
import { pick, randInt } from "../rng";

// Tougher, multi-step questions in the style of company placement tests.

const num = (n: number) => fmt(n);

const threePairs: Template = {
  id: "pl3-work",
  make: (r) => {
    const { a, b, c, t } = search(() => {
      const a = randInt(r, 10, 60);
      const b = randInt(r, 10, 60);
      const c = randInt(r, 10, 60);
      if (a === b || b === c || a === c) return null;
      const rate = (1 / a + 1 / b + 1 / c) / 2; // A+B+C per day
      const t = 1 / rate;
      return Math.abs(t - Math.round(t)) < 1e-9 ? { a, b, c, t: Math.round(t) } : null;
    }, 20000);
    // a,b,c are the pair times: (A+B)=a, (B+C)=b, (A+C)=c
    return {
      prompt: `A and B together can do a job in ${a} days, B and C together in ${b} days, and A and C together in ${c} days. In how many days can all three together finish it?`,
      correct: `${t} days`,
      wrong: numWrong(t, [(a + b + c) / 3, (a + b + c) / 2, Math.min(a, b, c) - 1], (n) => `${num(n)} days`),
      steps: [
        `Add the three daily rates: 2 × (A + B + C) = 1/${a} + 1/${b} + 1/${c}`,
        `So A + B + C do 1/${t} of the job per day`,
        `So all three together need ${t} days`,
      ],
      params: { a, b, c },
    };
  },
};

const train: Template = {
  id: "pl3-train",
  make: (r) => {
    const { len, plat, t1, k } = search(() => {
      const t1 = randInt(r, 8, 30);
      const k = randInt(r, 2, 6);
      const plat = randInt(r, 4, 30) * 10;
      const len = (plat * t1) / k;
      return Number.isInteger(len) && len <= 600 ? { len, plat, t1, k } : null;
    });
    const t2 = t1 + k;
    const speed = (plat / k) * 3.6;
    return {
      prompt: `A train crosses a signal pole in ${t1} seconds and a ${plat} m long platform in ${t2} seconds. What is the speed of the train?`,
      correct: `${num(speed)} km/h`,
      wrong: numWrong(speed, [plat / k, len / t1, speed * 1.5, speed / 1.8], (n) => `${num(n)} km/h`),
      steps: [
        `The extra ${k} s (${t2} − ${t1}) is the time to cover the ${plat} m platform`,
        `Speed = ${plat} ÷ ${k} = ${num(plat / k)} m/s`,
        `In km/h: ${num(plat / k)} × 18/5 = ${num(speed)} km/h`,
      ],
      params: { len, plat, t1, t2 },
    };
  },
};

const ciThree: Template = {
  id: "pl3-ci",
  make: (r) => {
    const rate = pick(r, [10, 20, 25]);
    const a2 = randInt(r, 5, 60) * 100;
    const a3 = a2 + (a2 * rate) / 100;
    return {
      prompt: `A sum of money becomes ${rupees(a2)} after 2 years at ${rate}% compound interest per year. What will it become after 3 years?`,
      correct: rupees(a3),
      wrong: numWrong(a3, [a2 + (a2 * rate * 2) / 100, a2 * (1 + rate / 100) ** 2, a2 + a2 * rate / 100 * 3, a2 + rate * 10], rupees),
      steps: [
        `Each year the amount grows by ${rate}%, so multiply by ${fmt(1 + rate / 100)}`,
        `After 3 years = ${rupees(a2)} × ${fmt(1 + rate / 100)}`,
        `= ${rupees(a3)}`,
      ],
      params: { a2, rate },
    };
  },
};

const replacement: Template = {
  id: "pl3-replace",
  make: (r) => {
    const { v, x } = search(() => {
      const v = pick(r, [40, 50, 60, 80, 90, 100, 120, 150, 160, 200]);
      const x = randInt(r, 5, v / 2);
      const left = ((v - x) * (v - x)) / v;
      return Number.isInteger(left) && x % 5 === 0 ? { v, x } : null;
    });
    const left = ((v - x) * (v - x)) / v;
    return {
      prompt: `A vessel holds ${v} litres of pure milk. ${x} litres are taken out and replaced with water. Then ${x} litres of the mixture are taken out and replaced with water again. How much milk is left in the vessel?`,
      correct: `${num(left)} litres`,
      wrong: numWrong(left, [v - 2 * x, (v - x) / 2, left + x / 2, v - x], (n) => `${num(n)} litres`),
      steps: [
        `After each replacement, milk is multiplied by (${v} − ${x})/${v}`,
        `Milk left = ${v} × (${v - x}/${v})²`,
        `= ${num(left)} litres`,
      ],
      params: { v, x },
    };
  },
};

const WORDS = ["LEVEL", "BANANA", "SUCCESS", "COMMITTEE", "MISSISSIPPI", "APPLE", "LETTER", "BALLOON", "DADDY", "PEPPER"].filter((w) => w.length <= 8);
const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));

const letters: Template = {
  id: "pl3-letters",
  make: (r) => {
    const wi = randInt(r, 0, WORDS.length - 1);
    const word = WORDS[wi];
    const counts = new Map<string, number>();
    for (const ch of word) counts.set(ch, (counts.get(ch) ?? 0) + 1);
    let ans = fact(word.length);
    const dups: string[] = [];
    for (const [ch, c] of counts) {
      ans /= fact(c);
      if (c > 1) dups.push(`${ch} appears ${c} times`);
    }
    return {
      prompt: `How many different arrangements can be made using all the letters of the word ${word}?`,
      correct: String(ans),
      wrong: numWrong(ans, [fact(word.length), ans * 2, ans / 2, ans + word.length], String),
      steps: [`${word} has ${word.length} letters`, `Repeats: ${dups.join(", ")}`, `${word.length}! ÷ (repeat factorials) = ${ans}`],
      params: { wi },
    };
  },
};

const discounts: Template = {
  id: "pl3-markup",
  make: (r) => {
    const m = pick(r, [40, 50, 60, 80]);
    const d1 = pick(r, [10, 20, 25]);
    const d2 = pick(r, [10, 20]);
    const sp = (100 + m) * (1 - d1 / 100) * (1 - d2 / 100);
    const p = Number((sp - 100).toFixed(2));
    const label = (n: number) => `${num(Math.abs(n))}% ${n >= 0 ? "profit" : "loss"}`;
    return {
      prompt: `A shopkeeper marks an article ${m}% above its cost price and then gives two successive discounts of ${d1}% and ${d2}%. What is his profit or loss percent?`,
      correct: label(p),
      wrong: numWrong(p, [m - d1 - d2, m - (d1 + d2) / 2, p + 4, p - 5], label, true),
      steps: [
        `Take cost price = 100, marked price = ${100 + m}`,
        `After discounts: ${100 + m} × ${100 - d1}/100 × ${100 - d2}/100 = ${num(sp)}`,
        `${num(sp)} vs 100 → ${label(p)}`,
      ],
      params: { m, d1, d2 },
    };
  },
};

export const placement: Topic = {
  slug: "placement-level",
  name: "Placement level",
  blurb: "Tougher multi-step questions like company tests.",
  templates: [threePairs, train, ciThree, replacement, letters, discounts],
};
