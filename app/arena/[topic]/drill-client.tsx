"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { makeDrill, type Question } from "@/lib/arena";
import { recordAttempts, useAttempts, type Attempt } from "@/lib/arena/store";
import { BADGES, summarise, earned } from "@/lib/arena/rewards";

type Mode = "exam" | "instant";

type Run = {
  qs: Question[];
  i: number;
  picks: (number | null)[];
  times: number[]; // ms spent per question
  sel: number | null; // current choice on this question
  locked: boolean; // instant mode: answer revealed
  startedAt: number;
  limit: number; // seconds per question, 0 = no timer
  mode: Mode;
};

type Reward = {
  xp: number;
  levelUp: number | null;
  title: string;
  newBadges: string[];
  streak: number;
  streakGrew: boolean;
  todayQuestions: number;
};

type Result = Pick<Run, "qs" | "picks" | "times" | "limit" | "mode"> & { reward: Reward | null };

const LETTERS = ["A", "B", "C", "D"];
const btn = "sticker rounded-xl font-bold text-sm px-5 py-2.5";

export default function DrillClient({ slug, names }: { slug: string; names: Record<string, string> }) {
  const [count, setCount] = useState(10);
  const [limit, setLimit] = useState(60);
  const [mode, setMode] = useState<Mode>("exam");
  const [run, setRun] = useState<Run | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [now, setNow] = useState(0);
  const saved = useRef(false);
  const history = useAttempts();
  const historyRef = useRef(history);
  useEffect(() => {
    historyRef.current = history;
  }, [history]);

  function start() {
    const qs = makeDrill(slug, count, Date.now() % 2147483647);
    const t = Date.now();
    saved.current = false;
    setResult(null);
    setNow(t);
    setRun({
      qs,
      i: 0,
      picks: qs.map(() => null),
      times: qs.map(() => 0),
      sel: null,
      locked: false,
      startedAt: t,
      limit,
      mode,
    });
  }

  function finish(r: Run) {
    let reward: Reward | null = null;
    if (!saved.current) {
      saved.current = true;
      const by = new Map<string, Attempt>();
      r.qs.forEach((q, i) => {
        const a = by.get(q.topic) ?? { t: Date.now(), topic: q.topic, total: 0, correct: 0, ms: 0 };
        a.total += 1;
        a.ms += r.times[i];
        if (r.picks[i] === q.answer) a.correct += 1;
        by.set(q.topic, a);
      });
      const fresh = [...by.values()];
      const before = summarise(historyRef.current);
      const after = summarise([...historyRef.current, ...fresh]);
      const had = new Set(earned(before));
      reward = {
        xp: after.xp - before.xp,
        levelUp: after.level > before.level ? after.level : null,
        title: after.title,
        newBadges: earned(after).filter((id) => !had.has(id)),
        streak: after.streak,
        streakGrew: after.streak > before.streak,
        todayQuestions: after.todayQuestions,
      };
      recordAttempts(fresh);
    }
    setRun(null);
    setResult({ qs: r.qs, picks: r.picks, times: r.times, limit: r.limit, mode: r.mode, reward });
  }

  // Leave the current question (answer = pick, null if skipped/timed out) and go on.
  function advance(r: Run, pick: number | null, timedOut = false) {
    const picks = [...r.picks];
    const times = [...r.times];
    picks[r.i] = pick;
    if (!r.locked || timedOut) times[r.i] = Math.min(Date.now() - r.startedAt, r.limit ? r.limit * 1000 : Infinity);
    const next = { ...r, picks, times };
    if (r.i + 1 >= r.qs.length) return finish(next);
    const t = Date.now();
    setNow(t);
    setRun({ ...next, i: r.i + 1, sel: null, locked: false, startedAt: t });
  }

  function choose(r: Run, idx: number) {
    if (r.locked) return;
    if (r.mode === "instant") {
      const times = [...r.times];
      const picks = [...r.picks];
      times[r.i] = Date.now() - r.startedAt;
      picks[r.i] = idx;
      setRun({ ...r, sel: idx, locked: true, times, picks });
    } else {
      setRun({ ...r, sel: idx });
    }
  }

  // Countdown: ticks while a timed question is open and unanswered.
  const ticking = !!run && run.limit > 0 && !run.locked;
  useEffect(() => {
    if (!run || !ticking) return;
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t - run.startedAt >= run.limit * 1000) advance(run, run.sel, true);
    }, 250);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, ticking]);

  // Keyboard: 1-4 choose, Enter / right arrow = next.
  useEffect(() => {
    if (!run) return;
    function onKey(e: KeyboardEvent) {
      if (!run) return;
      if (["1", "2", "3", "4"].includes(e.key)) choose(run, Number(e.key) - 1);
      else if (e.key === "Enter" || e.key === "ArrowRight") {
        if (run.mode === "instant" && !run.locked) return;
        advance(run, run.sel);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  // ---------- setup ----------
  if (!run && !result) {
    const pill = (on: boolean) =>
      `rounded-xl border-2 px-3.5 py-1.5 text-sm font-bold ${
        on ? "bg-[var(--ochre)] text-[var(--on-color)] border-[var(--ochre)]" : "border-[var(--rule-bright)] text-[var(--ink)]"
      }`;
    return (
      <div className="mt-8 rounded-[20px] border-2 border-[var(--rule-bright)] bg-[var(--bg-raised)] p-6">
        <Group label="Questions">
          {[5, 10, 15].map((n) => (
            <button key={n} className={pill(count === n)} aria-pressed={count === n} onClick={() => setCount(n)}>
              {n}
            </button>
          ))}
        </Group>
        <Group label="Time per question">
          {[0, 45, 60, 90].map((n) => (
            <button key={n} className={pill(limit === n)} aria-pressed={limit === n} onClick={() => setLimit(n)}>
              {n === 0 ? "No timer" : `${n} s`}
            </button>
          ))}
        </Group>
        <Group label="Feedback">
          <button className={pill(mode === "exam")} aria-pressed={mode === "exam"} onClick={() => setMode("exam")}>
            Exam style
          </button>
          <button className={pill(mode === "instant")} aria-pressed={mode === "instant"} onClick={() => setMode("instant")}>
            Show answer after each
          </button>
        </Group>
        <p className="mt-4 text-xs text-[var(--label)]">
          Exam style shows the working at the end. Keys 1–4 pick an option, Enter goes next.
        </p>
        <button onClick={start} className={`${btn} mt-5 bg-[var(--ochre)] text-[var(--on-color)]`}>
          Start drill →
        </button>
      </div>
    );
  }

  // ---------- result ----------
  if (result) {
    const n = result.qs.length;
    const right = result.qs.filter((q, i) => result.picks[i] === q.answer).length;
    const totalMs = result.times.reduce((a, b) => a + b, 0);
    const pct = Math.round((right / n) * 100);
    return (
      <div className="mt-8">
        <div className="rounded-[20px] border-2 border-[var(--rule-bright)] bg-[var(--bg-raised)] p-6">
          <p className="text-xs font-bold tracking-widest text-[var(--label)]">RESULT</p>
          <p className="mt-2 text-4xl font-bold text-[var(--ink)]">
            {right} / {n} <span className="text-xl text-[var(--ink-dim)]">({pct}%)</span>
          </p>
          <p className="mt-2 text-sm text-[var(--ink-dim)]">
            Time used {Math.round(totalMs / 1000)} s · about {Math.round(totalMs / n / 1000)} s per question
            {result.limit ? ` (limit ${result.limit} s)` : ""}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button onClick={start} className={`${btn} bg-[var(--ochre)] text-[var(--on-color)]`}>
              New drill, new questions
            </button>
            <button onClick={() => setResult(null)} className={`${btn} bg-[var(--bg-inset)] text-[var(--ink)] !border-[var(--rule-bright)]`}>
              Change settings
            </button>
            <button onClick={() => share(right, n, result.reward?.streak ?? 0, names[slug] ?? "Aptitude")} className={`${btn} bg-[var(--sage)] text-[var(--on-color)]`}>
              Share result
            </button>
            <Link href="/arena" className={`${btn} bg-[var(--bg-inset)] text-[var(--ink)] !border-[var(--rule-bright)]`}>
              Back to Arena
            </Link>
          </div>
        </div>

        {result.reward && <RewardCard reward={result.reward} />}

        <h2 className="mt-8 text-sm font-bold tracking-widest text-[var(--label)]">REVIEW</h2>
        <ol className="mt-4 space-y-5">
          {result.qs.map((q, i) => {
            const pick = result.picks[i];
            const ok = pick === q.answer;
            return (
              <li key={q.id} className="rounded-2xl border-2 border-[var(--rule-bright)] bg-[var(--bg-raised)] p-5">
                <p className="text-xs font-bold text-[var(--label)]">
                  Q{i + 1} · {names[q.topic]} ·{" "}
                  <span className={ok ? "text-[var(--sage)]" : "text-[var(--terra)]"}>
                    {ok ? "✓ Correct" : pick === null ? "✗ Not answered" : "✗ Wrong"}
                  </span>{" "}
                  · {Math.round(result.times[i] / 1000)} s
                </p>
                <p className="mt-2 whitespace-pre-line text-[var(--ink)]">{q.prompt}</p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {q.options.map((o, k) => (
                    <li
                      key={k}
                      className={`rounded-lg border-2 px-3 py-1.5 text-sm ${
                        k === q.answer
                          ? "border-[var(--sage)] text-[var(--ink)]"
                          : k === pick
                          ? "border-[var(--terra)] text-[var(--ink)]"
                          : "border-[var(--rule)] text-[var(--ink-dim)]"
                      }`}
                    >
                      {LETTERS[k]}. {o}
                      {k === q.answer ? "  ✓ right answer" : k === pick ? "  ✗ your answer" : ""}
                    </li>
                  ))}
                </ul>
                <Working steps={q.steps} />
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  // ---------- play ----------
  const r = run!;
  const q = r.qs[r.i];
  const left = r.limit ? Math.max(0, Math.ceil((r.limit * 1000 - (now - r.startedAt)) / 1000)) : null;
  const last = r.i + 1 >= r.qs.length;
  return (
    <div className="mt-8">
      <div className="flex items-center justify-between text-sm font-bold text-[var(--ink-dim)]">
        <span>
          Question {r.i + 1} / {r.qs.length}
        </span>
        {left !== null && !r.locked && (
          <span className={left <= 10 ? "text-[var(--terra)]" : ""} role="timer">
            ⏱ {left} s
          </span>
        )}
      </div>
      <div className="mt-3 rounded-[20px] border-2 border-[var(--rule-bright)] bg-[var(--bg-raised)] p-6">
        <p className="whitespace-pre-line text-lg leading-relaxed text-[var(--ink)]">{q.prompt}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {q.options.map((o, k) => {
            let cls = "border-[var(--rule-bright)] text-[var(--ink)]";
            let mark = "";
            if (r.locked) {
              if (k === q.answer) {
                cls = "border-[var(--sage)] text-[var(--ink)]";
                mark = "  ✓";
              } else if (k === r.sel) {
                cls = "border-[var(--terra)] text-[var(--ink)]";
                mark = "  ✗";
              } else cls = "border-[var(--rule)] text-[var(--ink-dim)]";
            } else if (k === r.sel) cls = "border-[var(--ochre)] bg-[var(--bg-inset)] text-[var(--ink)]";
            return (
              <button
                key={k}
                onClick={() => choose(r, k)}
                disabled={r.locked}
                aria-pressed={r.sel === k}
                className={`rounded-xl border-2 px-4 py-3 text-left font-semibold ${cls}`}
              >
                <span className="text-[var(--label)]">{LETTERS[k]}.</span> {o}
                {mark}
              </button>
            );
          })}
        </div>
        {r.locked && <Working steps={q.steps} open />}
        <div className="mt-6 flex flex-wrap gap-3">
          {(r.mode === "exam" || r.locked) && (
            <button onClick={() => advance(r, r.sel)} className={`${btn} bg-[var(--ochre)] text-[var(--on-color)]`}>
              {last ? "Finish" : r.mode === "exam" && r.sel === null ? "Skip →" : "Next →"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// Opens the phone's share sheet, or WhatsApp if there is none.
function share(right: number, n: number, streak: number, topic: string) {
  const link = `${window.location.origin}/arena`;
  const text = `I scored ${right}/${n} in ${topic} on the Arena${streak > 1 ? ` (${streak}-day streak)` : ""}. Can you beat me? ${link}`;
  if (navigator.share) {
    navigator.share({ text }).catch(() => undefined);
  } else {
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  }
}

function RewardCard({ reward }: { reward: Reward }) {
  const badges = reward.newBadges.map((id) => BADGES.find((b) => b.id === id)!).filter(Boolean);
  return (
    <div className="pop-in mt-5 rounded-[20px] border-2 border-[var(--ochre)] bg-[var(--bg-raised)] p-6">
      <p className="text-xs font-bold tracking-widest text-[var(--ochre)]">EARNED</p>
      <p className="mt-2 text-3xl font-bold text-[var(--ink)]">+{reward.xp} XP</p>
      {reward.levelUp && (
        <p className="mt-2 font-bold text-[var(--sage)]">
          Level up! You are now level {reward.levelUp}: {reward.title}
        </p>
      )}
      <p className="mt-2 text-sm text-[var(--ink-dim)]">
        {reward.streak > 0 && (
          <>
            {reward.streak}-day streak{reward.streakGrew ? " and growing" : ""} ·{" "}
          </>
        )}
        {reward.todayQuestions} question{reward.todayQuestions === 1 ? "" : "s"} today
      </p>
      {badges.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-bold tracking-widest text-[var(--label)]">NEW BADGE{badges.length > 1 ? "S" : ""}</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {badges.map((b) => (
              <li key={b.id} className="rounded-xl border-2 border-[var(--ochre)] px-3 py-1.5 text-sm">
                <span className="font-bold text-[var(--ink)]">{b.name}</span>{" "}
                <span className="text-[var(--ink-dim)]">· {b.how}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mt-4 first:mt-0">
      <p className="text-xs font-bold tracking-widest text-[var(--label)]">{label.toUpperCase()}</p>
      <div className="mt-2 flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Working({ steps, open }: { steps: string[]; open?: boolean }) {
  return (
    <details open={open} className="mt-3 text-sm text-[var(--ink-dim)]">
      <summary className="cursor-pointer font-bold text-[var(--ink)]">Working</summary>
      <ol className="mt-2 list-decimal pl-5 space-y-1">
        {steps.map((s, i) => (
          <li key={i} className="whitespace-pre-line">
            {s}
          </li>
        ))}
      </ol>
    </details>
  );
}
