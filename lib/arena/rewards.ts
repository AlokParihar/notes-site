import type { Attempt } from "./store";

// Everything here is worked out from your saved drill history, so there is
// nothing extra to store: XP, level, streak and badges are all "derived".

export const DAILY_GOAL = 10; // questions per day

export function xpOf(a: Attempt): number {
  const perfect = a.total >= 5 && a.correct === a.total ? 20 : 0;
  return a.correct * 10 + (a.total - a.correct) * 2 + perfect; // effort counts a little too
}

// XP needed to *reach* a level: level 1 = 0, 2 = 100, 3 = 300, 4 = 600 ...
export const xpForLevel = (level: number) => 50 * level * (level - 1);

const TITLES = ["Beginner", "Warming up", "Sharp", "Quick thinker", "Number ninja", "Placement ready", "Arena master"];
export const titleOf = (level: number) => TITLES[Math.min(level - 1, TITLES.length - 1)];

export function dayKey(t: number): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function streakOf(list: Attempt[], now: number): number {
  const days = new Set(list.map((a) => dayKey(a.t)));
  let cursor = now;
  // Today not played yet? The streak is still alive until the day ends.
  if (!days.has(dayKey(cursor))) cursor -= 86400000;
  let n = 0;
  while (days.has(dayKey(cursor))) {
    n++;
    cursor -= 86400000;
  }
  return n;
}

export type Badge = { id: string; name: string; how: string; has: (s: Summary) => boolean };

export type Summary = {
  xp: number;
  level: number;
  title: string;
  intoLevel: number; // XP earned inside the current level
  levelSpan: number; // XP needed for this level
  streak: number;
  longest: number;
  todayQuestions: number;
  bestDay: number; // most questions answered in one day
  questions: number;
  drills: number;
  perfect: number;
  topicsTried: number;
  strongTopics: number;
  fast: boolean;
};

export function summarise(list: Attempt[], now = Date.now()): Summary {
  const xp = list.reduce((s, a) => s + xpOf(a), 0);
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level++;
  const today = dayKey(now);
  const days = [...new Set(list.map((a) => dayKey(a.t)))].sort();
  let longest = 0;
  let run = 0;
  let prev = "";
  for (const d of days) {
    const [y, m, dd] = d.split("-").map(Number);
    const ord = Math.round(new Date(y, m - 1, dd).getTime() / 86400000);
    run = prev && ord - Number(prev) === 1 ? run + 1 : 1;
    prev = String(ord);
    longest = Math.max(longest, run);
  }
  const topics = new Set(list.map((a) => a.topic));
  let strong = 0;
  for (const t of topics) {
    const recent = list.filter((a) => a.topic === t).slice(-5);
    const total = recent.reduce((s, a) => s + a.total, 0);
    const correct = recent.reduce((s, a) => s + a.correct, 0);
    if (total >= 10 && correct / total >= 0.8) strong++;
  }
  return {
    xp,
    level,
    title: titleOf(level),
    intoLevel: xp - xpForLevel(level),
    levelSpan: xpForLevel(level + 1) - xpForLevel(level),
    streak: streakOf(list, now),
    longest,
    todayQuestions: list.filter((a) => dayKey(a.t) === today).reduce((s, a) => s + a.total, 0),
    bestDay: Math.max(0, ...days.map((d) => list.filter((a) => dayKey(a.t) === d).reduce((n, a) => n + a.total, 0))),
    questions: list.reduce((s, a) => s + a.total, 0),
    drills: list.length,
    perfect: list.filter((a) => a.total >= 5 && a.correct === a.total).length,
    topicsTried: topics.size,
    strongTopics: strong,
    fast: list.some((a) => a.total >= 5 && a.correct / a.total >= 0.8 && a.ms / a.total <= 30000),
  };
}

export const BADGES: Badge[] = [
  { id: "first", name: "First step", how: "Finish your first drill", has: (s) => s.drills >= 1 },
  { id: "q50", name: "Fifty down", how: "Answer 50 questions", has: (s) => s.questions >= 50 },
  { id: "q200", name: "Two hundred", how: "Answer 200 questions", has: (s) => s.questions >= 200 },
  { id: "perfect", name: "Flawless", how: "Get every question right in a drill of 5+", has: (s) => s.perfect >= 1 },
  { id: "speed", name: "Speed demon", how: "Score 80%+ at under 30 s per question", has: (s) => s.fast },
  { id: "goal", name: "Daily goal", how: `Answer ${DAILY_GOAL} questions in one day`, has: (s) => s.bestDay >= DAILY_GOAL },
  { id: "streak3", name: "3-day streak", how: "Practise 3 days in a row", has: (s) => s.longest >= 3 },
  { id: "streak7", name: "Week warrior", how: "Practise 7 days in a row", has: (s) => s.longest >= 7 },
  { id: "explorer", name: "Explorer", how: "Try 5 different topics", has: (s) => s.topicsTried >= 5 },
  { id: "strong", name: "Topic master", how: "Reach 80% in a topic over 10+ questions", has: (s) => s.strongTopics >= 1 },
  { id: "level5", name: "Level 5", how: "Reach level 5", has: (s) => s.level >= 5 },
];

export function earned(s: Summary): string[] {
  return BADGES.filter((b) => b.has(s)).map((b) => b.id);
}

// ---------- weekly leaderboard ----------

// The Monday (UTC) that starts the current week, as "YYYY-MM-DD".
export function weekStartOf(now = Date.now()): string {
  const d = new Date(now);
  const day = (d.getUTCDay() + 6) % 7; // Monday = 0
  const monday = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day);
  return new Date(monday).toISOString().slice(0, 10);
}

export function weekXp(list: Attempt[], now = Date.now()): number {
  const start = Date.parse(weekStartOf(now) + "T00:00:00Z");
  return list.filter((a) => a.t >= start).reduce((s, a) => s + xpOf(a), 0);
}
