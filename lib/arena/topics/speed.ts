import { fmt, numWrong, search, type Template, type Topic } from "../core";
import { pick, randInt } from "../rng";

const kmh = (n: number) => `${fmt(n)} km/h`;
const secs = (n: number) => `${fmt(n)} s`;
const hrs = (n: number) => `${fmt(n)} hours`;

const AVG: [number, number][] = [];
for (let a = 10; a <= 120; a += 5)
  for (let b = a + 5; b <= 120; b += 5) if ((2 * a * b) % (a + b) === 0) AVG.push([a, b]);

const average: Template = {
  id: "speed-average",
  make: (r) => {
    const [a, b] = pick(r, AVG);
    const ans = (2 * a * b) / (a + b);
    return {
      prompt: `A car goes from P to Q at ${a} km/h and returns along the same road at ${b} km/h. What is its average speed for the whole journey?`,
      correct: kmh(ans),
      wrong: numWrong(ans, [(a + b) / 2, (a * b) / (a + b), a + b - ans], kmh),
      steps: [
        `Distance is the same both ways, so use the harmonic mean.`,
        `Average speed = 2ab / (a + b) = 2 × ${a} × ${b} / (${a} + ${b})`,
        `= ${fmt(ans)} km/h`,
      ],
      params: { a, b },
    };
  },
};

const pole: Template = {
  id: "speed-pole",
  make: (r) => {
    const v = pick(r, [18, 36, 54, 72, 90, 108]);
    const t = randInt(r, 5, 30);
    const len = (v / 18) * 5 * t;
    return {
      prompt: `A train ${len} m long crosses a pole in ${t} seconds. What is its speed?`,
      correct: kmh(v),
      wrong: numWrong(v, [len / t, (len / t) * (5 / 18), v + 18, v - 18], kmh),
      steps: [
        `Speed = distance / time = ${len} / ${t} = ${fmt(len / t)} m/s`,
        `To convert m/s to km/h, multiply by 18/5.`,
        `${fmt(len / t)} × 18/5 = ${v} km/h`,
      ],
      params: { len, t },
    };
  },
};

const opposite: Template = {
  id: "speed-opposite",
  make: (r) => {
    const { s, t, v1, v2, l1, l2 } = search(() => {
      const s = pick(r, [54, 72, 90, 108, 126]);
      const t = randInt(r, 4, 20);
      const total = ((t * s * 5) / 18);
      if (!Number.isInteger(total) || total < 60) return null;
      const v1 = 5 * randInt(r, 4, s / 5 - 4);
      const v2 = s - v1;
      if (v2 <= 0 || v1 === v2) return null;
      const l1 = 5 * randInt(r, 4, Math.floor((total - 20) / 5));
      const l2 = total - l1;
      if (l2 < 20) return null;
      return { s, t, v1, v2, l1, l2 };
    });
    return {
      prompt: `Two trains of length ${l1} m and ${l2} m run towards each other on parallel tracks at ${v1} km/h and ${v2} km/h. How long do they take to cross each other completely?`,
      correct: secs(t),
      wrong: numWrong(t, [(l1 + l2) / s, ((l1 + l2) * 18) / (s * 5) * 2, (l1 + l2) / (Math.abs(v1 - v2) * 5 / 18)], secs),
      steps: [
        `Relative speed (opposite directions) = ${v1} + ${v2} = ${s} km/h = ${s} × 5/18 = ${fmt((s * 5) / 18)} m/s`,
        `Distance to cover = ${l1} + ${l2} = ${l1 + l2} m`,
        `Time = ${l1 + l2} / ${fmt((s * 5) / 18)} = ${t} s`,
      ],
      params: { l1, l2, v1, v2 },
    };
  },
};

const boat: Template = {
  id: "speed-boat",
  make: (r) => {
    const { u, v, t1, t2, d } = search(() => {
      const u = randInt(r, 6, 20);
      const v = randInt(r, 1, u - 1);
      const t1 = randInt(r, 2, 6);
      const d = (u + v) * t1;
      const t2 = d / (u - v);
      return Number.isInteger(t2) && t2 !== t1 ? { u, v, t1, t2, d } : null;
    });
    return {
      prompt: `A boat goes ${d} km downstream in ${t1} hours and comes back the same distance upstream in ${t2} hours. What is the speed of the stream?`,
      correct: kmh(v),
      wrong: numWrong(v, [u, d / t1, d / t2, u + v], kmh),
      steps: [
        `Downstream speed = ${d}/${t1} = ${d / t1} km/h`,
        `Upstream speed = ${d}/${t2} = ${d / t2} km/h`,
        `Stream speed = (${d / t1} − ${d / t2}) / 2 = ${v} km/h`,
      ],
      params: { d, t1, t2 },
    };
  },
};

const catchUp: Template = {
  id: "speed-catchup",
  make: (r) => {
    const { a, b, t } = search(() => {
      const a = pick(r, [20, 30, 40, 45, 50, 60]);
      const b = a + randInt(r, 5, 30);
      const t = randInt(r, 1, 4);
      return (a * t) % (b - a) === 0 ? { a, b, t } : null;
    });
    const ans = (a * t) / (b - a);
    return {
      prompt: `A leaves a city at ${a} km/h. ${t} ${t === 1 ? "hour" : "hours"} later, B leaves the same city in the same direction at ${b} km/h. After how many hours from B's start will B overtake A?`,
      correct: hrs(ans),
      wrong: numWrong(ans, [(a * t) / b, ans + t, (a * t) / (a + b)], hrs),
      steps: [
        `Head start of A = ${a} × ${t} = ${a * t} km`,
        `B gains ${b} − ${a} = ${b - a} km every hour`,
        `Time = ${a * t} / ${b - a} = ${fmt(ans)} hours`,
      ],
      params: { a, b, t },
    };
  },
};

const meet: Template = {
  id: "speed-meet",
  make: (r) => {
    const v1 = 5 * randInt(r, 6, 16);
    const v2 = 5 * randInt(r, 6, 16);
    const t = randInt(r, 2, 9);
    const d = (v1 + v2) * t;
    return {
      prompt: `Two towns are ${d} km apart. Two cars start at the same time from the two towns towards each other, at ${v1} km/h and ${v2} km/h. After how many hours will they meet?`,
      correct: hrs(t),
      wrong: numWrong(t, [v1 === v2 ? t + 1 : d / Math.abs(v1 - v2), d / (v1 * v2) * 10, t * 2], hrs),
      steps: [`They approach each other at ${v1} + ${v2} = ${v1 + v2} km/h`, `Time = ${d} / ${v1 + v2} = ${t} hours`],
      params: { v1, v2, d },
    };
  },
};

export const speed: Topic = {
  slug: "speed-distance",
  name: "Time, Speed & Distance",
  blurb: "Average speed, trains, boats and streams, catching up.",
  templates: [average, pole, opposite, boat, catchUp, meet],
};
