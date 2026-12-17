import { fmt, numWrong, ratio, rupees, search, type Template, type Topic } from "../core";
import { gcd, pick, randInt } from "../rng";

const share: Template = {
  id: "ratio-share",
  make: (r) => {
    const [a, b, c] = search(() => {
      const x = [randInt(r, 1, 7), randInt(r, 2, 9), randInt(r, 1, 8)];
      return x[0] === x[1] && x[1] === x[2] ? null : x;
    });
    const unit = 10 * randInt(r, 2, 40);
    const s = a + b + c;
    const total = s * unit;
    const ans = b * unit;
    return {
      prompt: `${rupees(total)} is divided among A, B and C in the ratio ${a}:${b}:${c}. How much does B get?`,
      correct: rupees(ans),
      wrong: numWrong(ans, [a * unit, c * unit, (b + c) * unit], rupees),
      steps: [
        `Total parts = ${a} + ${b} + ${c} = ${s}`,
        `One part = ${rupees(total)} / ${s} = ${rupees(unit)}`,
        `B gets ${b} parts = ${b} × ${rupees(unit)} = ${rupees(ans)}`,
      ],
      params: { a, b, c, unit },
    };
  },
};

const chain: Template = {
  id: "ratio-chain",
  make: (r) => {
    const [a, b, c, d] = search(() => {
      const v = [randInt(r, 2, 9), randInt(r, 2, 9), randInt(r, 2, 9), randInt(r, 2, 9)];
      if (v[0] === v[1] || v[2] === v[3]) return null;
      const x = v[0] * v[2];
      const y = v[1] * v[3];
      return x === y ? null : v;
    });
    const x = a * c;
    const y = b * d;
    const right = ratio(x, y);
    const [rx, ry] = right.split(":").map(Number);
    const wrong = [ratio(a * d, b * c), `${a}:${d}`, ratio(a + c, b + d), `${rx + 1}:${ry}`, `${rx}:${ry + 1}`, `${rx + 2}:${ry}`];
    return {
      prompt: `A : B = ${a}:${b} and B : C = ${c}:${d}. What is A : C?`,
      correct: right,
      wrong,
      steps: [
        `Make B the same in both ratios.`,
        `A : B = ${a}:${b}, B : C = ${c}:${d}`,
        `A : C = (${a} × ${c}) : (${b} × ${d}) = ${x}:${y}`,
        `In lowest terms: ${right}`,
      ],
      params: { a, b, c, d },
    };
  },
};

const mixture: Template = {
  id: "ratio-mixture",
  make: (r) => {
    const { a, b, e, f, k } = search(() => {
      const a = randInt(r, 2, 7);
      const b = randInt(r, 2, 7);
      const e = randInt(r, 1, 7);
      const f = randInt(r, 2, 9);
      const k = randInt(r, 1, 5);
      return a * f > b * e ? { a, b, e, f, k } : null;
    });
    const milk = a * e * k;
    const water = b * e * k;
    const total = milk + water;
    const newWater = a * k * f;
    const ans = newWater - water;
    return {
      prompt: `A mixture of ${total} litres has milk and water in the ratio ${a}:${b}. How many litres of water must be added so that the ratio of milk to water becomes ${e}:${f}?`,
      correct: fmt(ans),
      wrong: numWrong(ans, [newWater, ans + k, ans - k, milk - water], fmt),
      steps: [
        `Milk = ${total} × ${a}/${a + b} = ${milk} L, water = ${water} L`,
        `Milk stays ${milk} L, so new water = ${milk} × ${f}/${e} = ${newWater} L`,
        `Water to add = ${newWater} − ${water} = ${ans} L`,
      ],
      params: { a, b, e, f, k },
    };
  },
};

const age: Template = {
  id: "ratio-age",
  make: (r) => {
    const { a, b, k, t } = search(() => {
      const a = randInt(r, 2, 9);
      const b = randInt(r, 2, 9);
      if (a === b || gcd(a, b) > 1) return null;
      return { a, b, k: randInt(r, 2, 12), t: pick(r, [3, 4, 5, 6, 8, 10]) };
    });
    const A = a * k;
    const B = b * k;
    const g = gcd(A + t, B + t);
    const c = (A + t) / g;
    const d = (B + t) / g;
    return {
      prompt: `The present ages of A and B are in the ratio ${a}:${b}. After ${t} years the ratio becomes ${c}:${d}. What is A's present age (in years)?`,
      correct: fmt(A),
      wrong: numWrong(A, [B, A + t, (a + b) * k], fmt),
      steps: [
        `Let the ages be ${a}x and ${b}x.`,
        `(${a}x + ${t}) / (${b}x + ${t}) = ${c}/${d}`,
        `${d}(${a}x + ${t}) = ${c}(${b}x + ${t})  →  x(${a * d} − ${b * c}) = ${t}(${c} − ${d})`,
        `x = ${k}, so A = ${a} × ${k} = ${A}`,
      ],
      params: { a, b, t, c, d },
    };
  },
};

const proportion: Template = {
  id: "ratio-prop",
  make: (r) => {
    const unit = randInt(r, 5, 60);
    const x = randInt(r, 3, 12);
    const y = x + randInt(r, 2, 12);
    const cost = unit * x;
    const ans = unit * y;
    return {
      prompt: `If ${x} notebooks cost ${rupees(cost)}, how much will ${y} notebooks cost?`,
      correct: rupees(ans),
      wrong: numWrong(ans, [unit * (y - x), cost + y, ans + unit], rupees),
      steps: [`One notebook = ${rupees(cost)} / ${x} = ${rupees(unit)}`, `${y} notebooks = ${y} × ${rupees(unit)} = ${rupees(ans)}`],
      params: { x, y, cost },
    };
  },
};

export const ratioTopic: Topic = {
  slug: "ratio",
  name: "Ratio & Proportion",
  blurb: "Sharing money, chained ratios, mixtures and ages.",
  templates: [share, chain, mixture, age, proportion],
};
