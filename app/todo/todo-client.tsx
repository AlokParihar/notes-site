"use client";

import { useState } from "react";
import { getTileColour } from "@/lib/subjects";
import {
  addTask,
  clearDone,
  MAX_TEXT,
  removeTask,
  toggleTask,
  useTasks,
  type Task,
} from "@/lib/todo-store";

type SubjectInfo = { slug: string; name: string; code: string; semester: number };

// Today as "YYYY-MM-DD" in the visitor's own time zone.
function todayString() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

function formatDue(due: string, today: string) {
  if (due === today) return "Today";
  const [y, m, d] = due.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

// Not done first, then earliest due date (no date goes last), then oldest.
function sortTasks(a: Task, b: Task) {
  if (a.done !== b.done) return a.done ? 1 : -1;
  if (a.due !== b.due) {
    if (!a.due) return 1;
    if (!b.due) return -1;
    return a.due < b.due ? -1 : 1;
  }
  return a.created - b.created;
}

export default function TodoClient({
  subjects,
  currentSemester,
}: {
  subjects: SubjectInfo[];
  currentSemester: number;
}) {
  const tasks = useTasks();
  const [text, setText] = useState("");
  const [subject, setSubject] = useState("");
  const [due, setDue] = useState("");

  const today = todayString();
  const sorted = [...tasks].sort(sortTasks);
  const left = tasks.filter((t) => !t.done).length;
  const doneCount = tasks.length - left;
  const bySlug = new Map(subjects.map((s) => [s.slug, s]));
  const semesters = Array.from(new Set(subjects.map((s) => s.semester))).sort((a, b) => b - a);
  const quick = subjects.filter((s) => s.semester === currentSemester).slice(0, 6);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    addTask(text, subject, due);
    setText("");
    setDue("");
  }

  return (
    <div className="mt-8">
      <form onSubmit={submit} className="rounded-[22px] border-2 border-[var(--rule-bright)] bg-[var(--bg-raised)] p-4 md:p-5">
        <label className="sr-only" htmlFor="todo-text">
          New task
        </label>
        <input
          id="todo-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={MAX_TEXT}
          placeholder="What do you need to do? e.g. Finish Unit 2 of Data Structure"
          className="w-full rounded-xl border-2 border-[var(--rule-bright)] bg-[var(--bg)] px-4 py-3 text-base text-[var(--ink)] placeholder:text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
        />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <label className="sr-only" htmlFor="todo-subject">
            Subject
          </label>
          <select
            id="todo-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="min-w-0 flex-1 rounded-xl border-2 border-[var(--rule-bright)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--amber)] sm:flex-none"
          >
            <option value="">No subject</option>
            {semesters.map((sem) => (
              <optgroup key={sem} label={`Semester ${sem}`}>
                {subjects
                  .filter((s) => s.semester === sem)
                  .map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.code ? `${s.code} · ${s.name}` : s.name}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
          <label className="sr-only" htmlFor="todo-due">
            Due date
          </label>
          <input
            id="todo-due"
            type="date"
            value={due}
            onChange={(e) => setDue(e.target.value)}
            className="rounded-xl border-2 border-[var(--rule-bright)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--amber)] [color-scheme:dark]"
          />
          <button
            type="submit"
            className="sticker ml-auto cursor-pointer rounded-xl bg-[var(--sage)] px-5 py-2 text-sm font-bold text-[var(--on-color)]"
          >
            Add task
          </button>
        </div>
      </form>

      {quick.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[var(--label)]">Quick add:</span>
          {quick.map((s) => (
            <button
              key={s.slug}
              type="button"
              onClick={() => addTask(`Revise ${s.name}`, s.slug, "")}
              className="chip cursor-pointer rounded-full border-2 border-[var(--rule-bright)] bg-[var(--bg-raised)] px-3 py-1 text-xs font-semibold text-[var(--ink)]"
            >
              + Revise {s.code || s.name}
            </button>
          ))}
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[var(--ink-dim)]" aria-live="polite">
          {tasks.length === 0 ? "No tasks yet" : `${left} left · ${doneCount} done`}
        </p>
        {doneCount > 0 && (
          <button
            type="button"
            onClick={clearDone}
            className="cursor-pointer text-sm font-semibold text-[var(--label)] underline underline-offset-4 hover:text-[var(--ink)]"
          >
            Clear done
          </button>
        )}
      </div>

      {tasks.length === 0 ? (
        <p className="mt-4 rounded-2xl border-2 border-dashed border-[var(--rule-bright)] p-6 text-sm text-[var(--ink-dim)]">
          Nothing here yet. Add your first task above, or tap a quick-add button.
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {sorted.map((t) => {
            const info = t.subject ? bySlug.get(t.subject) : undefined;
            const overdue = !t.done && t.due !== "" && t.due < today;
            return (
              <li
                key={t.id}
                className={
                  "flex items-start gap-3 rounded-2xl border-2 border-[var(--rule-bright)] bg-[var(--bg-raised)] p-4 " +
                  (t.done ? "opacity-55" : "")
                }
              >
                <input
                  type="checkbox"
                  checked={t.done}
                  onChange={() => toggleTask(t.id)}
                  aria-label={`Mark "${t.text}" as done`}
                  className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-[var(--accent)] [color-scheme:dark]"
                />
                <div className="min-w-0 flex-1">
                  <p
                    className={
                      "break-words text-base font-semibold text-[var(--ink)] " +
                      (t.done ? "line-through" : "")
                    }
                  >
                    {t.text}
                  </p>
                  {(info || t.due) && (
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {info && (
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-[var(--on-color)]"
                          style={{ background: getTileColour(info.slug) }}
                        >
                          {info.code || info.name}
                        </span>
                      )}
                      {t.due && (
                        <span
                          className={
                            "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold " +
                            (overdue
                              ? "border-[var(--terra)] text-[var(--terra)]"
                              : "border-[var(--rule-bright)] text-[var(--label)]")
                          }
                        >
                          {overdue ? "Overdue · " : ""}
                          {formatDue(t.due, today)}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeTask(t.id)}
                  aria-label={`Delete "${t.text}"`}
                  className="shrink-0 cursor-pointer rounded-lg px-2 py-1 text-lg leading-none text-[var(--label)] hover:text-[var(--terra)]"
                >
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
