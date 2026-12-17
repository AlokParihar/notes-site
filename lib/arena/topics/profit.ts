import { fmt, numWrong, rupees, search, type Template, type Topic } from "../core";
import { pick, randInt } from "../rng";

// "25% profit", "4% loss" or "No profit, no loss"
function plText(n: number): string {
  const v = Number(n.toFixed(2));
  if (v === 0) return "No profit, no loss";
  return `${fmt(Math.abs(v))}% ${v > 0 ? "profit" : "loss"}`;
}

const sp: Template = {
  id: "pl-sp",
  make: (r) => {
    const p = pick(r, [5, 10, 12.5, 15, 20, 25, 30, 40]);
    const cp = 40 * randInt(r, 5, 100);
    const ans = (cp * (100 + p)) / 100;
    return {
      prompt: `An article is bought for ${rupees(cp)} and sold at a profit of ${fmt(p)}%. What is the selling price?`,
      correct: rupees(ans),
      wrong: numWrong(ans, [(cp * p) / 100, (cp * (100 - p)) / 100, cp + p], rupees),
      steps: [`SP = CP × (100 + profit%) / 100`, `= ${rupees(cp)} × ${fmt(100 + p)} / 100`, `= ${rupees(ans)}`],
      params: { cp, p },
    };
  },
};

const cp: Template = {
  id: "pl-cp",
  make: (r) => {
    const p = pick(r, [5, 10, 12.5, 15, 20, 25, 30]);
    const isProfit = r() < 0.5;
    const s = isProfit ? p : -p;
    const cost = 40 * randInt(r, 5, 100);
    const sell = (cost * (100 + s)) / 100;
    return {
      prompt: `An article is sold for ${rupees(sell)} at a ${fmt(p)}% ${isProfit ? "profit" : "loss"}. What is its cost price?`,
      correct: rupees(cost),
      wrong: numWrong(
        cost,
        [(sell * (100 - s)) / 100, (sell * (100 + s)) / 100, isProfit ? sell - p : sell + p],
        rupees
      ),
      steps: [
        `SP = CP × ${fmt(100 + s)} / 100`,
        `CP = SP × 100 / ${fmt(100 + s)} = ${rupees(sell)} × 100 / ${fmt(100 + s)}`,
        `= ${rupees(cost)}`,
      ],
      params: { sell, p, profit: isProfit ? 1 : 0 },
    };
  },
};

const markup: Template = {
  id: "pl-markup",
  make: (r) => {
    const m = pick(r, [10, 15, 20, 25, 30, 35, 40, 50, 60]);
    const d = pick(r, [5, 10, 15, 20, 25, 30]);
    const net = ((100 + m) * (100 - d)) / 100 - 100;
    return {
      prompt: `A shopkeeper marks his goods ${m}% above the cost price and then allows a discount of ${d}%. What is his overall gain or loss?`,
      correct: plText(net),
      wrong: [plText(m - d), plText(-net), plText(net === 0 ? 5 : net * 2), plText(m - d + 5), plText(net + 3)],
      steps: [
        `Take CP = 100. Marked price = ${100 + m}`,
        `Selling price = ${100 + m} × (100 − ${d})/100 = ${fmt(((100 + m) * (100 - d)) / 100)}`,
        `Result: ${plText(net)}`,
      ],
      params: { m, d },
    };
  },
};

const two: Template = {
  id: "pl-two",
  make: (r) => {
    const x = pick(r, [5, 10, 15, 20, 25, 30, 40]);
    const s = 100 * randInt(r, 5, 60);
    const loss = (x * x) / 100;
    return {
      prompt: `Two articles are sold at ${rupees(s)} each. One is sold at a profit of ${x}% and the other at a loss of ${x}%. What is the overall result?`,
      correct: plText(-loss),
      wrong: [plText(loss), "No profit, no loss", plText(-x), plText(x), plText(-loss * 2)],
      steps: [
        `When two items are sold at the same price, one at x% profit and one at x% loss, there is always a loss.`,
        `Loss % = x² / 100 = ${x}² / 100 = ${fmt(loss)}%`,
      ],
      params: { x },
    };
  },
};

const ARTICLES: [number, number][] = [];
for (let y = 4; y <= 30; y++) for (let x = y + 1; x <= y * 2; x++) if (((x - y) * 100) % y === 0) ARTICLES.push([x, y]);

const articles: Template = {
  id: "pl-articles",
  make: (r) => {
    const [x, y] = pick(r, ARTICLES);
    const ans = ((x - y) * 100) / y;
    const pc = (n: number) => `${fmt(n)}%`;
    return {
      prompt: `The cost price of ${x} articles is equal to the selling price of ${y} articles. What is the profit percent?`,
      correct: pc(ans),
      wrong: numWrong(ans, [((x - y) * 100) / x, x - y, (y * 100) / x], pc),
      steps: [
        `Let CP of one article = 1. CP of ${x} articles = ${x}.`,
        `SP of ${y} articles = ${x}, so SP of 1 article = ${fmt(x / y)}`,
        `Profit % = (${fmt(x / y)} − 1) × 100 = ${pc(ans)}`,
      ],
      params: { x, y },
    };
  },
};

const discount: Template = {
  id: "pl-discount",
  make: (r) => {
    const { a, b } = search(() => {
      const a = 5 * randInt(r, 2, 8);
      const b = 5 * randInt(r, 2, 8);
      return a !== b ? { a, b } : null;
    });
    const list = 400 * randInt(r, 2, 25);
    const ans = (list * (100 - a) * (100 - b)) / 10000;
    return {
      prompt: `The list price of a bag is ${rupees(list)}. It is sold after two successive discounts of ${a}% and ${b}%. What is the final price?`,
      correct: rupees(ans),
      wrong: numWrong(ans, [(list * (100 - a - b)) / 100, (list * (100 - a)) / 100, (list * (100 - b)) / 100], rupees),
      steps: [
        `After ${a}% off: ${rupees(list)} × ${100 - a}/100 = ${rupees((list * (100 - a)) / 100)}`,
        `After ${b}% off: × ${100 - b}/100 = ${rupees(ans)}`,
      ],
      params: { list, a, b },
    };
  },
};

export const profit: Topic = {
  slug: "profit-loss",
  name: "Profit, Loss & Discount",
  blurb: "Selling price, cost price, markups, successive discounts.",
  templates: [sp, cp, markup, two, articles, discount],
};
