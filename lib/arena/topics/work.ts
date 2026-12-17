import { fmt, numWrong, search, type Template, type Topic } from "../core";
import { pick, randInt } from "../rng";

const days = (n: number) => `${fmt(n)} days`;
const hours = (n: number) => `${fmt(n)} hours`;

// Pairs of numbers that give a whole-number answer, worked out once.
const TOGETHER: [number, number][] = [];
for (let x = 6; x <= 60; x++) for (let y = x + 1; y <= 60; y++) if ((x * y) % (x + y) === 0) TOGETHER.push([x, y]);

const ALONE: [number, number][] = []; // [A alone, together] -> B alone is whole and <= 120
for (let x = 8; x <= 60; x++)
  for (let z = 4; z < x; z++) {
    const y = (x * z) / (x - z);
    if (Number.isInteger(y) && y <= 120 && y !== x) ALONE.push([x, z]);
  }

const PIPES: [number, number][] = []; // fill time x, empty time y (y > x)
for (let x = 4; x <= 40; x++)
  for (let y = x + 1; y <= 60; y++) {
    const t = (x * y) / (y - x);
    if (Number.isInteger(t) && t <= 80) PIPES.push([x, y]);
  }

const together: Template = {
  id: "work-together",
  make: (r) => {
    const [x, y] = pick(r, TOGETHER);
    const ans = (x * y) / (x + y);
    return {
      prompt: `A can finish a piece of work in ${x} days and B can finish it in ${y} days. In how many days can they finish it working together?`,
      correct: days(ans),
      wrong: numWrong(ans, [(x + y) / 2, x + y, y - x], days),
      steps: [
        `A's one day work = 1/${x}, B's one day work = 1/${y}`,
        `Together in one day = 1/${x} + 1/${y} = ${x + y}/${x * y}`,
        `Days needed = ${x * y}/${x + y} = ${fmt(ans)}`,
      ],
      params: { x, y },
    };
  },
};

const alone: Template = {
  id: "work-alone",
  make: (r) => {
    const [x, z] = pick(r, ALONE);
    const ans = (x * z) / (x - z);
    return {
      prompt: `A alone can finish a work in ${x} days. A and B together can finish it in ${z} days. In how many days can B alone finish it?`,
      correct: days(ans),
      wrong: numWrong(ans, [x - z, x + z, (x * z) / (x + z)], days),
      steps: [
        `B's one day work = 1/${z} − 1/${x}`,
        `= ${x - z}/${x * z}`,
        `B alone needs ${x * z}/${x - z} = ${fmt(ans)} days`,
      ],
      params: { x, z },
    };
  },
};

const men: Template = {
  id: "work-men",
  make: (r) => {
    const { m, d, m2 } = search(() => {
      const m = pick(r, [6, 8, 10, 12, 15, 20, 24, 30, 40]);
      const d = randInt(r, 6, 40);
      const m2 = pick(r, [4, 5, 6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 25, 30, 32, 36, 40, 45, 48, 50, 60]);
      const res = (m * d) / m2;
      return m2 !== m && Number.isInteger(res) && res >= 2 && res <= 80 ? { m, d, m2 } : null;
    });
    const ans = (m * d) / m2;
    return {
      prompt: `${m} men can complete a piece of work in ${d} days. In how many days can ${m2} men complete the same work?`,
      correct: days(ans),
      wrong: numWrong(ans, [(d * m2) / m, d + (m2 - m), d * 2], days),
      steps: [
        `Total work = ${m} × ${d} = ${m * d} man-days`,
        `Days for ${m2} men = ${m * d} / ${m2} = ${fmt(ans)}`,
      ],
      params: { m, d, m2 },
    };
  },
};

const leave: Template = {
  id: "work-leave",
  make: (r) => {
    const { x, y, t } = search(() => {
      const x = pick(r, [10, 12, 15, 20, 24, 30, 40, 60]);
      const y = pick(r, [10, 12, 15, 20, 24, 30, 40, 60]);
      const t = randInt(r, 1, 8);
      if (x === y) return null;
      const rem = y - t - (t * y) / x;
      return Number.isInteger(rem) && rem > 0 ? { x, y, t } : null;
    });
    const ans = y - t - (t * y) / x;
    return {
      prompt: `A can do a work in ${x} days and B can do it in ${y} days. They work together for ${t} days and then A leaves. In how many more days will B finish the remaining work?`,
      correct: days(ans),
      wrong: numWrong(ans, [y - t, ans + t, (x * y) / (x + y)], days),
      steps: [
        `Work done together in ${t} days = ${t} × (1/${x} + 1/${y})`,
        `Remaining work = 1 − ${t}(1/${x} + 1/${y})`,
        `B finishes it in (remaining) × ${y} = ${fmt(ans)} days`,
      ],
      params: { x, y, t },
    };
  },
};

const pipes: Template = {
  id: "work-pipes",
  make: (r) => {
    const [x, y] = pick(r, PIPES);
    const ans = (x * y) / (y - x);
    return {
      prompt: `A pipe can fill a tank in ${x} hours and another pipe can empty the full tank in ${y} hours. If both pipes are opened together, in how many hours will the empty tank be filled?`,
      correct: hours(ans),
      wrong: numWrong(ans, [(x * y) / (x + y), y - x, x + y], hours),
      steps: [
        `In one hour: 1/${x} − 1/${y} = ${y - x}/${x * y} of the tank`,
        `Time to fill = ${x * y}/${y - x} = ${fmt(ans)} hours`,
      ],
      params: { x, y },
    };
  },
};

export const work: Topic = {
  slug: "time-work",
  name: "Time & Work",
  blurb: "Working together, leaving midway, men-days and pipes.",
  templates: [together, alone, men, leave, pipes],
};
