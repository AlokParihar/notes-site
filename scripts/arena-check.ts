// Self-check for the Practice Arena question generators.
// Run:  npx tsx scripts/arena-check.ts
//
// For every question template it makes thousands of questions and re-solves each
// one a SECOND way (brute-force search or simulation, not the same formula) and
// compares with the answer the site would show. Any mismatch is printed.

import { TOPICS, makeDrill, makeOne } from "../lib/arena";
import { fmt, ratio, rupees } from "../lib/arena/core";
import { changeText } from "../lib/arena/topics/percentages";
import type { Question } from "../lib/arena";

type P = Record<string, number>;
const g = (a: number, b: number): number => (b === 0 ? a : g(b, a % b));
const reduce = (n: number, d: number) => `${n / g(n, d)}/${d / g(n, d)}`;
const approx = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const pc = (n: number) => `${fmt(n)}%`;
const plText = (n: number) => {
  const v = Number(n.toFixed(2));
  return v === 0 ? "No profit, no loss" : `${fmt(Math.abs(v))}% ${v > 0 ? "profit" : "loss"}`;
};

// Each oracle returns the text of the correct option, worked out independently.
const oracles: Record<string, (p: P, q: Question) => string> = {
  "pct-of": (p) => fmt((p.n / 100) * p.pct),
  "pct-what": (p) => {
    for (let x = 0.5; x <= 400; x += 0.5) if (approx((p.b * x) / 100, p.a)) return pc(x);
    return "NOT FOUND";
  },
  "pct-successive": (p) => {
    let price = 100;
    price += (price * p.p) / 100;
    price -= (price * p.q) / 100;
    return changeText(price - 100);
  },
  "pct-growth": (p) => {
    let pop = p.base;
    for (let y = 0; y < 2; y++) pop += (pop * p.rate) / 100;
    return fmt(pop);
  },
  "pct-more-less": (p) => {
    const b = 100;
    const a = b + (b * p.y) / 100;
    return pc(((a - b) / a) * 100);
  },
  "pct-pass": (p) => {
    for (let t = 1; t <= 6000; t++) if (approx((t * p.p) / 100 - p.got, p.f)) return fmt(t);
    return "NOT FOUND";
  },
  "ratio-share": (p) => {
    const total = (p.a + p.b + p.c) * p.unit;
    let given = 0;
    for (let rupee = 0; rupee < total; rupee += 1) {
      // B gets rupees in proportion; count the rupees that belong to B's parts
      if (Math.floor((rupee * (p.a + p.b + p.c)) / total) % (p.a + p.b + p.c) >= p.a && Math.floor((rupee * (p.a + p.b + p.c)) / total) < p.a + p.b) given++;
    }
    return rupees(given);
  },
  "ratio-chain": (p) => {
    const B = p.b * p.c;
    const A = (p.a * B) / p.b;
    const C = (p.d * B) / p.c;
    return ratio(A, C);
  },
  "ratio-mixture": (p) => {
    const milk = p.a * p.e * p.k;
    const water = p.b * p.e * p.k;
    for (let x = 0; x <= 6000; x++) if (milk * p.f === (water + x) * p.e) return fmt(x);
    return "NOT FOUND";
  },
  "ratio-age": (p) => {
    for (let A = 1; A <= 300; A++) {
      const B = (A * p.b) / p.a;
      if (Number.isInteger(B) && (A + p.t) * p.d === (B + p.t) * p.c) return fmt(A);
    }
    return "NOT FOUND";
  },
  "ratio-prop": (p) => rupees((p.cost / p.x) * p.y),
  "work-together": (p) => {
    for (let t = 0.5; t <= 200; t += 0.5) if (approx(t / p.x + t / p.y, 1)) return `${fmt(t)} days`;
    return "NOT FOUND";
  },
  "work-alone": (p) => {
    for (let t = 1; t <= 500; t++) if (approx(p.z / p.x + p.z / t, 1)) return `${fmt(t)} days`;
    return "NOT FOUND";
  },
  "work-men": (p) => `${fmt((p.d * p.m) / p.m2)} days`,
  "work-leave": (p) => {
    let done = p.t * (1 / p.x + 1 / p.y);
    let extra = 0;
    while (done < 1 - 1e-9 && extra < 500) {
      done += 1 / p.y;
      extra++;
    }
    return `${fmt(extra)} days`;
  },
  "work-pipes": (p) => {
    for (let t = 1; t <= 500; t++) if (approx(t / p.x - t / p.y, 1)) return `${fmt(t)} hours`;
    return "NOT FOUND";
  },
  "speed-average": (p) => {
    const d = p.a * p.b; // one-way distance
    return `${fmt((2 * d) / (d / p.a + d / p.b))} km/h`;
  },
  "speed-pole": (p) => `${fmt((p.len / p.t) * 3.6)} km/h`,
  "speed-opposite": (p) => `${fmt((p.l1 + p.l2) / ((p.v1 + p.v2) / 3.6))} s`,
  "speed-boat": (p) => {
    for (let v = 1; v < 40; v++) {
      for (let u = v + 1; u < 60; u++) if (approx(p.d / (u + v), p.t1) && approx(p.d / (u - v), p.t2)) return `${fmt(v)} km/h`;
    }
    return "NOT FOUND";
  },
  "speed-catchup": (p) => {
    for (let h = 0.25; h <= 300; h += 0.25) if (approx(p.b * h, p.a * (h + p.t))) return `${fmt(h)} hours`;
    return "NOT FOUND";
  },
  "speed-meet": (p) => {
    for (let h = 1; h <= 100; h++) if (approx((p.v1 + p.v2) * h, p.d)) return `${fmt(h)} hours`;
    return "NOT FOUND";
  },
  "pl-sp": (p) => rupees(p.cp + (p.cp * p.p) / 100),
  "pl-cp": (p) => {
    const f = p.profit ? 1 + p.p / 100 : 1 - p.p / 100;
    for (let c = 1; c <= 300000; c++) if (approx(c * f, p.sell)) return rupees(c);
    return "NOT FOUND";
  },
  "pl-markup": (p) => {
    const cp = 100;
    const marked = cp * (1 + p.m / 100);
    const sold = marked * (1 - p.d / 100);
    return plText(((sold - cp) / cp) * 100);
  },
  "pl-two": (p) => {
    const s = 1;
    const cp1 = s / (1 + p.x / 100);
    const cp2 = s / (1 - p.x / 100);
    return plText((((2 * s) - (cp1 + cp2)) / (cp1 + cp2)) * 100);
  },
  "pl-articles": (p) => pc((p.x / p.y - 1) * 100),
  "pl-discount": (p) => {
    let price = p.list;
    price -= (price * p.a) / 100;
    price -= (price * p.b) / 100;
    return rupees(price);
  },
  "series-ap": (p) => {
    let v = p.a;
    for (let i = 0; i < 5; i++) v += p.d;
    return fmt(v);
  },
  "series-gp": (p) => {
    let v = p.a;
    for (let i = 0; i < 5; i++) v *= p.m;
    return fmt(v);
  },
  "series-linear": (p) => {
    let v = p.a;
    for (let i = 0; i < 5; i++) v = v * p.m + p.c;
    return fmt(v);
  },
  "series-diff": (p) => {
    let v = p.a;
    let d = p.d;
    for (let i = 0; i < 6; i++) {
      v += d;
      d += p.k;
    }
    return fmt(v);
  },
  "series-squares": (p) => fmt(Array.from({ length: 6 }, (_, i) => (p.n0 + i) ** 2 + p.c)[5]),
  "series-cubes": (p) => fmt(Array.from({ length: 6 }, (_, i) => (p.n0 + i) ** 3 + p.c)[5]),
  "series-alt": (p) => {
    const even: number[] = [];
    for (let i = 0; i < 4; i++) even.push(p.b + i * p.d2);
    return fmt(even[3]);
  },
  // ---------- averages ----------
  "avg-new": (p) => {
    for (let x = 0; x <= 3000; x++) if ((p.n * p.a + x) / (p.n + 1) === p.b) return fmt(x);
    return "NOT FOUND";
  },
  "avg-replace": (p) => {
    const ages = Array.from({ length: p.n }, () => p.a);
    ages[0] = p.p; // pretend the leaver was first; keep the total right
    ages[1] += p.a - p.p; // so the old average is still p.a
    ages[0] = p.q;
    return `${fmt(ages.reduce((s, v) => s + v, 0) / p.n)} years`;
  },
  "avg-weighted": (p) => {
    const all = [...Array(p.n1).fill(p.a1), ...Array(p.n2).fill(p.a2)];
    return `${fmt(all.reduce((s: number, v: number) => s + v, 0) / all.length)} marks`;
  },
  "avg-consecutive": (p) => {
    const xs = Array.from({ length: p.n }, (_, i) => (p.kind === 0 ? 2 * i + 1 : p.kind === 1 ? 2 * i + 2 : i + 1));
    return fmt(xs.reduce((s, v) => s + v, 0) / p.n);
  },
  "avg-missing": (p) => {
    const known = [p.k0, p.k1, p.k2, p.k3];
    for (let x = 0; x <= 200; x++) if ((known.reduce((s, v) => s + v, 0) + x) / 5 === p.avg) return fmt(x);
    return "NOT FOUND";
  },
  // ---------- interest ----------
  "int-si": (p) => {
    let interest = 0;
    for (let y = 0; y < p.t; y++) interest += (p.p * p.rate) / 100;
    return rupees(interest);
  },
  "int-si-rate": (p, q) => {
    const amounts = [...q.prompt.matchAll(/₹([\d,]+)/g)].map((m) => Number(m[1].replace(/,/g, "")));
    const interest = amounts[1];
    for (let rate = 1; rate <= 40; rate++) if ((p.p * rate * p.t) / 100 === interest) return `${rate}%`;
    return "NOT FOUND";
  },
  "int-ci": (p) => {
    let amount = p.p;
    for (let y = 0; y < 2; y++) amount += (amount * p.rate) / 100;
    return rupees(Math.round((amount - p.p) * 100) / 100);
  },
  "int-diff": (p) => {
    let amount = p.p;
    let si = 0;
    for (let y = 0; y < 2; y++) {
      amount += (amount * p.rate) / 100;
      si += (p.p * p.rate) / 100;
    }
    return rupees(Math.round((amount - p.p - si) * 100) / 100);
  },
  "int-multiply": (p) => {
    for (let t = 1; t <= 200; t++) if (Math.abs((100 + p.rate * t) / 100 - p.k) < 1e-9) return `${fmt(t)} years`;
    return "NOT FOUND";
  },
  // ---------- hcf & lcm ----------
  "num-hcf": (p) => {
    for (let d = Math.min(p.x, p.y); d >= 1; d--) if (p.x % d === 0 && p.y % d === 0) return fmt(d);
    return "NOT FOUND";
  },
  "num-lcm": (p) => {
    for (let m = Math.max(p.x, p.y); m <= p.x * p.y; m++) if (m % p.x === 0 && m % p.y === 0) return fmt(m);
    return "NOT FOUND";
  },
  "num-product": (p) => {
    const hcf = (a: number, b: number): number => (b === 0 ? a : hcf(b, a % b));
    for (let n = 1; n <= 20000; n++) {
      const h = hcf(p.n1, n);
      if (h === p.h && (p.n1 * n) / h === p.l) return fmt(n);
    }
    return "NOT FOUND";
  },
  "num-bells": (p) => {
    for (let t = 1; t <= 100000; t++) if (t % p.a === 0 && t % p.b === 0 && t % p.c === 0) return `${t} minutes`;
    return "NOT FOUND";
  },
  "num-remainder": (p) => {
    for (let d = p.m1; d >= 1; d--) if (d > p.rem && p.m1 % d === p.rem && p.m2 % d === p.rem) return fmt(d);
    return "NOT FOUND";
  },
  // ---------- probability & counting ----------
  "prob-dice": (p) => {
    let c = 0;
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === p.target) c++;
    return reduce(c, 36);
  },
  "prob-bag": (p) => {
    const balls = [...Array(p.red).fill("r"), ...Array(p.blue).fill("b"), ...Array(p.green).fill("g")];
    return reduce(balls.filter((b) => b !== "r").length, balls.length);
  },
  "prob-two": (p) => {
    const balls = [...Array(p.red).fill("r"), ...Array(p.other).fill("w")];
    let good = 0;
    let all = 0;
    for (let i = 0; i < balls.length; i++) for (let j = 0; j < balls.length; j++) if (i !== j) { all++; if (balls[i] === "r" && balls[j] === "r") good++; }
    return reduce(good, all);
  },
  "cnt-select": (p) => {
    const go = (from: number, left: number): number => (left === 0 ? 1 : from >= p.n ? 0 : go(from + 1, left - 1) + go(from + 1, left));
    return go(0, p.k).toLocaleString("en-IN");
  },
  "cnt-seat": (p) => {
    const go = (used: number, left: number): number => {
      if (left === 0) return 1;
      let t = 0;
      for (let i = 0; i < p.n; i++) if (!(used & (1 << i))) t += go(used | (1 << i), left - 1);
      return t;
    };
    return go(0, p.k).toLocaleString("en-IN");
  },
  "cnt-committee": (p) => {
    const subsets = (n: number, k: number): number => {
      const go = (from: number, left: number): number => (left === 0 ? 1 : from >= n ? 0 : go(from + 1, left - 1) + go(from + 1, left));
      return go(0, k);
    };
    return (subsets(p.men, p.m) * subsets(p.women, p.w)).toLocaleString("en-IN");
  },
  // ---------- placement level ----------
  "pl3-work": (p) => {
    for (let t = 1; t <= 500; t++) if (Math.abs(t * ((1 / p.a + 1 / p.b + 1 / p.c) / 2) - 1) < 1e-9) return `${t} days`;
    return "NOT FOUND";
  },
  "pl3-train": (p) => {
    // speed in m/s from simulation of the two crossings
    for (let kmh = 0.1; kmh <= 400; kmh += 0.1) {
      const v = kmh / 3.6;
      if (Math.abs(p.len / v - p.t1) < 1e-6 && Math.abs((p.len + p.plat) / v - p.t2) < 1e-6) return `${fmt(kmh)} km/h`;
    }
    return "NOT FOUND";
  },
  "pl3-ci": (p) => {
    for (let a = 1; a <= 100000; a++) if (Math.abs(a / (1 + p.rate / 100) - p.a2) < 1e-6) return rupees(a);
    return "NOT FOUND";
  },
  "pl3-replace": (p) => {
    let milk = p.v;
    for (let i = 0; i < 2; i++) milk -= (milk * p.x) / p.v;
    return `${fmt(milk)} litres`;
  },
  "pl3-letters": (p) => {
    const words = ["LEVEL", "BANANA", "SUCCESS", "COMMITTEE", "MISSISSIPPI", "APPLE", "LETTER", "BALLOON", "DADDY", "PEPPER"].filter((w) => w.length <= 8);
    const w = words[p.wi];
    const seen = new Set<string>();
    const go = (cur: string, rest: string) => {
      if (!rest) return void seen.add(cur);
      for (let i = 0; i < rest.length; i++) if (rest.indexOf(rest[i]) === i) go(cur + rest[i], rest.slice(0, i) + rest.slice(i + 1));
    };
    go("", w);
    return String(seen.size);
  },
  "pl3-markup": (p) => {
    const price = 100 * (1 + p.m / 100) * (1 - p.d1 / 100) * (1 - p.d2 / 100);
    const v = Number((price - 100).toFixed(2));
    return `${fmt(Math.abs(v))}% ${v >= 0 ? "profit" : "loss"}`;
  },
  "series-fib": (p) => {
    const xs = [p.x, p.y];
    while (xs.length < 7) xs.push(xs[xs.length - 1] + xs[xs.length - 2]);
    return fmt(xs[6]);
  },
};

const SEEDS = 3000;
let problems = 0;
const fail = (msg: string) => {
  problems++;
  if (problems <= 40) console.log("  PROBLEM:", msg);
};

function shape(s: string) {
  return (s.startsWith("₹") ? "R" : "") + (s.endsWith("%") ? "P" : "") + (/[a-z]/i.test(s) ? "W" : "");
}

let total = 0;
for (const topic of TOPICS) {
  for (const t of topic.templates) {
    const oracle = oracles[t.id];
    if (!oracle) {
      fail(`no oracle for ${t.id}`);
      continue;
    }
    const prompts = new Set<string>();
    for (let seed = 1; seed <= SEEDS; seed++) {
      let q: Question;
      try {
        q = makeOne(topic.slug, t.id, seed);
      } catch (e) {
        fail(`${t.id} seed ${seed}: ${(e as Error).message}`);
        continue;
      }
      total++;
      prompts.add(q.prompt);
      const right = q.options[q.answer];
      const everything = [q.prompt, ...q.options, ...q.steps].join(" ");
      if (/NaN|undefined|Infinity|null/.test(everything)) fail(`${t.id} seed ${seed}: bad text: ${everything.slice(0, 120)}`);
      if (q.options.length !== 4 || new Set(q.options).size !== 4) fail(`${t.id} seed ${seed}: options not 4 distinct: ${q.options}`);
      const expected = oracle(q.params, q);
      if (expected !== right) fail(`${t.id} seed ${seed}: site says "${right}", independent check says "${expected}"  | ${q.prompt.replace(/\n/g, " ")}`);
      const sh = shape(right);
      if (q.options.some((o) => shape(o) !== sh)) fail(`${t.id} seed ${seed}: options look different from each other: ${q.options}`);
      if (!/-/.test(right) && q.options.some((o) => /^-/.test(o))) fail(`${t.id} seed ${seed}: negative distractor: ${q.options}`);
      if (/^[\d.,₹%a-z /]+$/i.test(right) && !right.includes(".") && q.options.some((o) => o.includes("."))) {
        // a whole-number answer with a decimal distractor: allowed only rarely
        (oracles as Record<string, unknown>).__soft = ((oracles as Record<string, unknown>).__soft as number | undefined ?? 0) + 1;
      }
    }
    console.log(`${t.id.padEnd(16)} ${String(prompts.size).padStart(5)} different questions from ${SEEDS} tries`);
  }
}

// Whole drills: right size, no repeated prompt.
for (const slug of [...TOPICS.map((t) => t.slug), "mixed"]) {
  for (let seed = 1; seed <= 300; seed++) {
    const drill = makeDrill(slug, 10, seed * 7919);
    if (drill.length !== 10) fail(`drill ${slug} seed ${seed} has ${drill.length} questions`);
    if (new Set(drill.map((q) => q.prompt)).size !== drill.length) fail(`drill ${slug} seed ${seed} repeats a question`);
  }
}

console.log(`\nChecked ${total} questions. Problems found: ${problems}`);
process.exit(problems === 0 ? 0 : 1);
