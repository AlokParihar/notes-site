import { useMemo, useSyncExternalStore } from "react";

// Your drill history is saved in your own browser (localStorage), like the
// to-do list. Nothing is sent anywhere. One "attempt" = one drill (or one
// topic's share of a mixed drill).

export type Attempt = {
  t: number; // when (ms since 1970)
  topic: string; // topic slug
  total: number; // questions asked
  correct: number; // questions right
  ms: number; // time spent on those questions
};

const KEY = "inner-sanctum:arena";
const CHANGE_EVENT = "arena-change";
const MAX_ATTEMPTS = 300;

function readRaw(): string {
  try {
    return window.localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export function parseAttempts(raw: string): Attempt[] {
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data
      .filter(
        (a): a is Attempt =>
          a &&
          typeof a.t === "number" &&
          typeof a.topic === "string" &&
          Number.isFinite(a.total) &&
          Number.isFinite(a.correct) &&
          Number.isFinite(a.ms) &&
          a.total > 0 &&
          a.correct >= 0 &&
          a.correct <= a.total
      )
      .slice(-MAX_ATTEMPTS);
  } catch {
    return [];
  }
}

function save(list: Attempt[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list.slice(-MAX_ATTEMPTS)));
  } catch {
    // storage blocked: history just won't persist
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(CHANGE_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CHANGE_EVENT, cb);
  };
}

export function useAttempts(): Attempt[] {
  const raw = useSyncExternalStore(subscribe, readRaw, () => "");
  return useMemo(() => parseAttempts(raw), [raw]);
}

export function recordAttempts(items: Attempt[]) {
  const clean = items.filter((a) => a.total > 0);
  if (clean.length === 0) return;
  save([...parseAttempts(readRaw()), ...clean]);
}

export function clearAttempts() {
  save([]);
}

export type TopicStats = {
  attempts: number; // drills done
  accuracy: number; // 0-100, over the last few drills
  secPerQ: number; // average seconds per question, last few drills
};

const RECENT = 5;

export function statsFor(list: Attempt[], topic: string): TopicStats | null {
  const mine = list.filter((a) => a.topic === topic);
  if (mine.length === 0) return null;
  const recent = mine.slice(-RECENT);
  const total = recent.reduce((s, a) => s + a.total, 0);
  const correct = recent.reduce((s, a) => s + a.correct, 0);
  const ms = recent.reduce((s, a) => s + a.ms, 0);
  return {
    attempts: mine.length,
    accuracy: Math.round((correct / total) * 100),
    secPerQ: Math.round(ms / total / 1000),
  };
}

export function statusOf(s: TopicStats | null): "new" | "strong" | "ok" | "weak" {
  if (!s) return "new";
  if (s.accuracy >= 80) return "strong";
  if (s.accuracy < 60) return "weak";
  return "ok";
}
