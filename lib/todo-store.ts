import { useMemo, useSyncExternalStore } from "react";

// The to-do list is saved in the visitor's own browser (localStorage), the same
// way the revision tracker works. Nothing is sent to a server, so it needs no
// login, but it stays on that one device and browser.

export type Task = {
  id: string;
  text: string;
  subject: string; // subject slug, or "" for none
  due: string; // "YYYY-MM-DD", or "" for none
  done: boolean;
  created: number;
};

const KEY = "inner-sanctum:todo";
const CHANGE_EVENT = "todo-change";
export const MAX_TASKS = 200;
export const MAX_TEXT = 200;

function readRaw(): string {
  try {
    return window.localStorage.getItem(KEY) ?? "";
  } catch {
    return ""; // storage blocked (private mode etc.) -> behave as an empty list
  }
}

// Turns the saved text back into tasks, dropping anything that isn't shaped right.
export function parseTasks(raw: string): Task[] {
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data
      .filter(
        (t): t is Task =>
          t &&
          typeof t.id === "string" &&
          typeof t.text === "string" &&
          typeof t.subject === "string" &&
          typeof t.due === "string" &&
          typeof t.done === "boolean" &&
          typeof t.created === "number"
      )
      .slice(0, MAX_TASKS);
  } catch {
    return [];
  }
}

function save(tasks: Task[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(tasks));
  } catch {
    // storage blocked: the list just won't persist
  }
  // The "storage" event only fires in *other* tabs, so tell this tab ourselves.
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

// Empty on the server and during the first render so server and browser HTML match.
export function useTasks(): Task[] {
  const raw = useSyncExternalStore(subscribe, readRaw, () => "");
  return useMemo(() => parseTasks(raw), [raw]);
}

// Each action reads the latest saved list first, so two open tabs can't overwrite each other.
function current(): Task[] {
  return parseTasks(readRaw());
}

export function addTask(text: string, subject: string, due: string) {
  const clean = text.trim().slice(0, MAX_TEXT);
  if (!clean) return;
  const tasks = current();
  if (tasks.length >= MAX_TASKS) return;
  tasks.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    text: clean,
    subject,
    due,
    done: false,
    created: Date.now(),
  });
  save(tasks);
}

export function toggleTask(id: string) {
  save(current().map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
}

export function removeTask(id: string) {
  save(current().filter((t) => t.id !== id));
}

export function clearDone() {
  save(current().filter((t) => !t.done));
}
