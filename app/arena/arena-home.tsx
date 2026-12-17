"use client";

import Link from "next/link";
import { useState } from "react";
import { BADGES, DAILY_GOAL, summarise, earned } from "@/lib/arena/rewards";
import { useAttempts, statsFor, statusOf, clearAttempts } from "@/lib/arena/store";

type T = { slug: string; name: string; blurb: string };

const LABEL = { new: "Not started", strong: "Strong", ok: "Getting there", weak: "Needs work" } as const;
const COLOURS = ["var(--sage)", "var(--blue)", "var(--ochre)", "var(--mauve)", "var(--terra)", "var(--sage)"];

export default function ArenaHome({ topics, mixed }: { topics: T[]; mixed: T }) {
  const attempts = useAttempts();
  const [confirming, setConfirming] = useState(false);

  const sum = summarise(attempts);
  const have = new Set(earned(sum));
  const goalPct = Math.min(100, Math.round((sum.todayQuestions / DAILY_GOAL) * 100));
  const levelPct = Math.round((sum.intoLevel / sum.levelSpan) * 100);

  const rows = topics.map((t, i) => {
    const s = statsFor(attempts, t.slug);
    return { ...t, s, status: statusOf(s), colour: COLOURS[i % COLOURS.length] };
  });
  const tried = rows.filter((r) => r.s);
  const weakest = tried.length ? [...tried].sort((a, b) => a.s!.accuracy - b.s!.accuracy)[0] : null;
  const next = rows.find((r) => !r.s);

  return (
    <div className="mt-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="LEVEL" big={`${sum.level}`} sub={`${sum.title} · ${sum.intoLevel}/${sum.levelSpan} XP`} pct={levelPct} colour="var(--sage)" />
        <Stat
          label="STREAK"
          big={`${sum.streak} day${sum.streak === 1 ? "" : "s"}`}
          sub={sum.streak > 0 ? `Best: ${sum.longest}. Practise today to keep it.` : "Do a drill today to start one"}
          pct={Math.min(100, sum.streak * 14)}
          colour="var(--ochre)"
        />
        <Stat
          label="TODAY'S GOAL"
          big={`${Math.min(sum.todayQuestions, DAILY_GOAL)} / ${DAILY_GOAL}`}
          sub={sum.todayQuestions >= DAILY_GOAL ? "Goal done. Anything more is bonus." : "questions answered today"}
          pct={goalPct}
          colour="var(--blue)"
        />
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {weakest && weakest.status !== "strong" ? (
          <Link
            href={`/arena/${weakest.slug}`}
            className="sticker rounded-xl bg-[var(--ochre)] text-[var(--on-color)] font-bold text-sm px-5 py-2.5"
          >
            Practise your weakest: {weakest.name} →
          </Link>
        ) : next ? (
          <Link
            href={`/arena/${next.slug}`}
            className="sticker rounded-xl bg-[var(--ochre)] text-[var(--on-color)] font-bold text-sm px-5 py-2.5"
          >
            Start with {next.name} →
          </Link>
        ) : null}
        <Link
          href={`/arena/${mixed.slug}`}
          className="sticker rounded-xl bg-[var(--bg-raised)] text-[var(--ink)] font-bold text-sm px-5 py-2.5 !border-[var(--rule-bright)]"
        >
          {mixed.name}: all topics →
        </Link>
      </div>

      <h2 className="mt-10 text-sm font-bold tracking-widest text-[var(--label)]">SKILL MAP</h2>
      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((r) => (
          <Link
            key={r.slug}
            href={`/arena/${r.slug}`}
            className="sticker flex flex-col rounded-[20px] p-5 bg-[var(--bg-raised)] text-[var(--ink)] !border-[var(--rule-bright)]"
            style={{ boxShadow: `6px 6px 0 ${r.colour}` }}
          >
            <span className="text-xl font-bold tracking-tight">{r.name}</span>
            <span className="mt-1 text-sm text-[var(--ink-dim)]">{r.blurb}</span>
            <div
              className="mt-4 h-3 rounded-full bg-[var(--bg-inset)] border border-[var(--rule)] overflow-hidden"
              role="progressbar"
              aria-label={`${r.name} accuracy`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={r.s?.accuracy ?? 0}
            >
              <div className="h-full" style={{ width: `${r.s?.accuracy ?? 0}%`, background: r.colour }} />
            </div>
            <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--ink-dim)]">
              <span className="chip font-bold">{LABEL[r.status]}</span>
              {r.s ? (
                <span>
                  {r.s.accuracy}% right · ~{r.s.secPerQ}s per question · {r.s.attempts} drill
                  {r.s.attempts === 1 ? "" : "s"}
                </span>
              ) : (
                <span>No drills yet</span>
              )}
            </span>
          </Link>
        ))}
      </div>

      <h2 className="mt-10 text-sm font-bold tracking-widest text-[var(--label)]">
        BADGES · {have.size} / {BADGES.length}
      </h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {BADGES.map((b) => {
          const on = have.has(b.id);
          return (
            <li
              key={b.id}
              className={`rounded-xl border-2 px-4 py-3 ${on ? "border-[var(--ochre)] bg-[var(--bg-raised)]" : "border-[var(--rule)] opacity-60"}`}
            >
              <p className="text-sm font-bold text-[var(--ink)]">
                {on ? "★ " : "☆ "}
                {b.name} <span className="sr-only">{on ? "(earned)" : "(locked)"}</span>
              </p>
              <p className="text-xs text-[var(--ink-dim)]">{b.how}</p>
            </li>
          );
        })}
      </ul>

      <p className="mt-6 text-xs text-[var(--label)]">
        Accuracy is over your last 5 drills in each topic. Strong is 80% or more, needs work is
        under 60%.
      </p>
      {attempts.length > 0 && (
        <div className="mt-4">
          {confirming ? (
            <span className="text-sm text-[var(--ink-dim)]">
              Erase all drill history on this device?{" "}
              <button
                className="font-bold underline text-[var(--terra)]"
                onClick={() => {
                  clearAttempts();
                  setConfirming(false);
                }}
              >
                Yes, erase
              </button>{" "}
              <button className="underline" onClick={() => setConfirming(false)}>
                Cancel
              </button>
            </span>
          ) : (
            <button className="text-sm underline text-[var(--label)]" onClick={() => setConfirming(true)}>
              Reset my history
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function Stat({ label, big, sub, pct, colour }: { label: string; big: string; sub: string; pct: number; colour: string }) {
  return (
    <div className="rounded-[20px] border-2 border-[var(--rule-bright)] bg-[var(--bg-raised)] p-5">
      <p className="text-xs font-bold tracking-widest text-[var(--label)]">{label}</p>
      <p className="mt-1 text-3xl font-bold text-[var(--ink)]">{big}</p>
      <div className="mt-3 h-2.5 rounded-full bg-[var(--bg-inset)] border border-[var(--rule)] overflow-hidden">
        <div className="bar-grow h-full" style={{ width: `${pct}%`, background: colour }} />
      </div>
      <p className="mt-2 text-xs text-[var(--ink-dim)]">{sub}</p>
    </div>
  );
}
