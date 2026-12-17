import { search, type Template, type Topic } from "../core";
import { gcd, randInt } from "../rng";

const frac = (n: number, d: number) => {
  const g = gcd(n, d);
  return `${n / g}/${d / g}`;
};
const choose = (n: number, k: number) => {
  let v = 1;
  for (let i = 1; i <= k; i++) v = (v * (n - k + i)) / i;
  return Math.round(v);
};
const grouped = (n: number) => n.toLocaleString("en-IN");

// Wrong fractions with the same bottom number, from candidate tops.
function fracWrong(d: number, correctTop: number, tops: number[]): string[] {
  const right = frac(correctTop, d);
  const out: string[] = [];
  const add = (t: number) => {
    if (t <= 0 || t >= d) return;
    const s = frac(t, d);
    if (s !== right && !out.includes(s)) out.push(s);
  };
  tops.forEach(add);
  for (let k = 1; k < 8; k++) {
    add(correctTop + k);
    add(correctTop - k);
  }
  return out;
}

const dice: Template = {
  id: "prob-dice",
  make: (r) => {
    const target = randInt(r, 3, 11);
    let count = 0;
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === target) count++;
    return {
      prompt: `Two fair dice are rolled together. What is the probability that the sum is ${target}?`,
      correct: frac(count, 36),
      wrong: fracWrong(36, count, [count + 1, count - 1, 1, 6]),
      steps: [
        `Total outcomes = 6 × 6 = 36`,
        `Ways to get sum ${target}: ${count}`,
        `Probability = ${count}/36 = ${frac(count, 36)}`,
      ],
      params: { target },
    };
  },
};

const notRed: Template = {
  id: "prob-bag",
  make: (r) => {
    const red = randInt(r, 2, 9);
    const blue = randInt(r, 2, 9);
    const green = randInt(r, 2, 9);
    const t = red + blue + green;
    const ans = blue + green;
    return {
      prompt: `A bag has ${red} red, ${blue} blue and ${green} green balls. One ball is drawn at random. What is the probability that it is NOT red?`,
      correct: frac(ans, t),
      wrong: fracWrong(t, ans, [red, blue, green, ans + 1]),
      steps: [`Total balls = ${t}`, `Not red = ${blue} + ${green} = ${ans}`, `Probability = ${ans}/${t} = ${frac(ans, t)}`],
      params: { red, blue, green },
    };
  },
};

const twoRed: Template = {
  id: "prob-two",
  make: (r) => {
    const { red, other } = search(() => {
      const red = randInt(r, 3, 8);
      const other = randInt(r, 2, 8);
      return { red, other };
    });
    const t = red + other;
    const top = red * (red - 1);
    const bottom = t * (t - 1);
    return {
      prompt: `A bag has ${red} red and ${other} white balls. Two balls are drawn one after another without putting the first back. What is the probability that both are red?`,
      correct: frac(top, bottom),
      wrong: fracWrong(bottom, top, [red * red, red * other, top + 2, 2 * red]),
      steps: [
        `First red: ${red}/${t}`,
        `Second red (one red already gone): ${red - 1}/${t - 1}`,
        `Both = ${red}/${t} × ${red - 1}/${t - 1} = ${frac(top, bottom)}`,
      ],
      params: { red, other },
    };
  },
};

const select: Template = {
  id: "cnt-select",
  make: (r) => {
    const n = randInt(r, 6, 14);
    const k = randInt(r, 2, Math.min(5, n - 2));
    const ans = choose(n, k);
    const perm = (() => {
      let v = 1;
      for (let i = 0; i < k; i++) v *= n - i;
      return v;
    })();
    const f = grouped;
    const wrong = [perm, choose(n, k - 1), choose(n + 1, k), choose(n, k + 1), ans + n, ans * 2].filter((x) => x !== ans);
    return {
      prompt: `In how many ways can a team of ${k} be chosen from ${n} students?`,
      correct: f(ans),
      wrong: [...new Set(wrong)].map(f),
      steps: [`Order doesn't matter, so use combinations: ${n}C${k}`, `= ${n}! ÷ (${k}! × ${n - k}!)`, `= ${f(ans)}`],
      params: { n, k },
    };
  },
};

const seat: Template = {
  id: "cnt-seat",
  make: (r) => {
    const n = randInt(r, 5, 10);
    const k = randInt(r, 2, 4);
    let ans = 1;
    for (let i = 0; i < k; i++) ans *= n - i;
    const wrong = [choose(n, k), ans * 2, ans + n, ans - n, ans / k, n * k].filter((x) => x !== ans && x > 0);
    return {
      prompt: `In how many ways can ${k} of ${n} people be seated in ${k} chairs in a row?`,
      correct: grouped(ans),
      wrong: [...new Set(wrong)].map(grouped),
      steps: [`Order matters, so use ${n}P${k}`, `= ${Array.from({ length: k }, (_, i) => n - i).join(" × ")}`, `= ${grouped(ans)}`],
      params: { n, k },
    };
  },
};

const committee: Template = {
  id: "cnt-committee",
  make: (r) => {
    const men = randInt(r, 4, 8);
    const women = randInt(r, 3, 7);
    const m = randInt(r, 2, Math.min(3, men));
    const w = randInt(r, 1, Math.min(3, women));
    const ans = choose(men, m) * choose(women, w);
    const wrong = [choose(men + women, m + w), choose(men, m) + choose(women, w), ans * 2, ans + men, choose(men, w) * choose(women, m)].filter((x) => x !== ans);
    return {
      prompt: `A committee of ${m} men and ${w} ${w === 1 ? "woman" : "women"} is to be formed from ${men} men and ${women} women. In how many ways can this be done?`,
      correct: grouped(ans),
      wrong: [...new Set(wrong)].map(grouped),
      steps: [`Men: ${men}C${m} = ${choose(men, m)}`, `Women: ${women}C${w} = ${choose(women, w)}`, `Total = ${choose(men, m)} × ${choose(women, w)} = ${grouped(ans)}`],
      params: { men, women, m, w },
    };
  },
};

export const probability: Topic = {
  slug: "probability",
  name: "Probability & Counting",
  blurb: "Dice, balls, selections and arrangements.",
  templates: [dice, notRed, twoRed, select, seat, committee],
};
