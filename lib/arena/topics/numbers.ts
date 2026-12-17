import { fmt, numWrong, search, type Template, type Topic } from "../core";
import { gcd, pick, randInt, type Rng } from "../rng";

const num = (n: number) => fmt(n);
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;

function coprimePair(r: Rng) {
  return search(() => {
    const a = randInt(r, 2, 9);
    const b = randInt(r, 2, 9);
    return a !== b && gcd(a, b) === 1 ? [a, b] : null;
  });
}

const hcf: Template = {
  id: "num-hcf",
  make: (r) => {
    const g = randInt(r, 3, 15);
    const [a, b] = coprimePair(r);
    const x = g * a;
    const y = g * b;
    return {
      prompt: `What is the HCF of ${x} and ${y}?`,
      correct: num(g),
      wrong: numWrong(g, [g * a * b, a * b, x - y > 0 ? x - y : y - x, g * 2, g + 1], num),
      steps: [`${x} = ${g} × ${a}, ${y} = ${g} × ${b}`, `${a} and ${b} have nothing in common`, `HCF = ${g}`],
      params: { x, y },
    };
  },
};

const lcmT: Template = {
  id: "num-lcm",
  make: (r) => {
    const g = randInt(r, 2, 9);
    const [a, b] = coprimePair(r);
    const x = g * a;
    const y = g * b;
    const ans = g * a * b;
    return {
      prompt: `What is the LCM of ${x} and ${y}?`,
      correct: num(ans),
      wrong: numWrong(ans, [x * y, x + y, g, ans * 2], num),
      steps: [`${x} = ${g} × ${a}, ${y} = ${g} × ${b}`, `LCM = ${g} × ${a} × ${b}`, `= ${ans}`],
      params: { x, y },
    };
  },
};

const product: Template = {
  id: "num-product",
  make: (r) => {
    const h = randInt(r, 2, 12);
    const [a, b] = coprimePair(r);
    const n1 = h * a;
    const n2 = h * b;
    const l = h * a * b;
    return {
      prompt: `The HCF of two numbers is ${h} and their LCM is ${l}. If one number is ${n1}, what is the other?`,
      correct: num(n2),
      wrong: numWrong(n2, [l - n1, l / h, n1 + h, h * l - n1], num),
      steps: [`HCF × LCM = product of the two numbers`, `${h} × ${l} = ${n1} × other`, `Other = ${h * l} ÷ ${n1} = ${n2}`],
      params: { h, l, n1 },
    };
  },
};

const bells: Template = {
  id: "num-bells",
  make: (r) => {
    const { a, b, c } = search(() => {
      const a = pick(r, [4, 6, 8, 10, 12, 15, 18, 20]);
      const b = pick(r, [5, 6, 9, 10, 12, 14, 15, 16, 21]);
      const c = pick(r, [8, 9, 12, 15, 18, 20, 24, 30]);
      const l = lcm(lcm(a, b), c);
      return a !== b && b !== c && a !== c && l <= 400 ? { a, b, c } : null;
    });
    const ans = lcm(lcm(a, b), c);
    return {
      prompt: `Three bells toll every ${a}, ${b} and ${c} minutes. They toll together now. After how many minutes will they toll together again?`,
      correct: `${ans} minutes`,
      wrong: numWrong(ans, [a * b * c, lcm(a, b), lcm(b, c), ans * 2], (n) => `${num(n)} minutes`),
      steps: [`They meet again at the LCM of ${a}, ${b}, ${c}`, `LCM(${a}, ${b}) = ${lcm(a, b)}`, `LCM(${lcm(a, b)}, ${c}) = ${ans}`],
      params: { a, b, c },
    };
  },
};

const remainder: Template = {
  id: "num-remainder",
  make: (r) => {
    const { g, rem, a, b } = search(() => {
      const rem = randInt(r, 2, 9);
      const g = randInt(r, rem + 1, 20);
      const [a, b] = coprimePair(r);
      return { g, rem, a, b };
    });
    const m1 = g * a + rem;
    const m2 = g * b + rem;
    return {
      prompt: `What is the greatest number that divides ${m1} and ${m2}, leaving remainder ${rem} each time?`,
      correct: num(g),
      wrong: numWrong(g, [gcd(m1, m2), g + rem, g * a, rem], num),
      steps: [
        `Remove the remainder: ${m1} − ${rem} = ${m1 - rem}, ${m2} − ${rem} = ${m2 - rem}`,
        `The number is the HCF of ${m1 - rem} and ${m2 - rem}`,
        `HCF = ${g}`,
      ],
      params: { m1, m2, rem },
    };
  },
};

export const numbers: Topic = {
  slug: "hcf-lcm",
  name: "HCF & LCM",
  blurb: "Factors, multiples and remainder puzzles.",
  templates: [hcf, lcmT, product, bells, remainder],
};
