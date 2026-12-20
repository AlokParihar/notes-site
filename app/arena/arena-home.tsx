"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Leaderboard from "./leaderboard";
import { BADGES, DAILY_GOAL, summarise, earned } from "@/lib/arena/rewards";
import { useAttempts, statsFor, statusOf, clearAttempts, keepStorage } from "@/lib/arena/store";

type T = { slug: string; name: string; blurb: string };

const LABEL = { new: "Not started", strong: "Strong", ok: "Getting there", weak: "Needs work" } as const;
const COLOURS = ["var(--sage)", "var(--blue)", "var(--ochre)", "var(--mauve)", "var(--terra)"];

export default function ArenaHome({ topics, mixed, advanced }: { topics: T[]; mixed: T; advanced: T & { count: number } }) {
  const attempts = useAttempts();
  const [confirming, setConfirming] = useState(false);
  useEffect(() => keepStorage(), []);

  const sum = summarise(attempts);
  const have = new Set(earned(sum));
  const goalPct = Math.min(100, Math.round((sum.todayQuestions / DAILY_GOAL) * 100));
  const levelPct = Math.round((sum.intoLevel / sum.levelSpan) * 100);

  const rows = topics.map((t, i) => {
    const s = statsFor(attempts, t.slug);
    return { ...t, s, status: statusOf(s), colour: COLOURS[i % COLOURS.length] };
  });
  const adv = statsFor(attempts, advanced.slug);
  const tried = rows.filter((r) => r.s);
  const weakest = tried.length ? [...tried].sort((a, b) => a.s!.accuracy - b.s!.accuracy)[0] : null;
  const next = rows.find((r) => !r.s);
  const cta = weakest && weakest.status !== "strong" ? { r: weakest, text: `Practise your weakest: ${weakest.name}` } : next ? { r: next, text: `Start with ${next.name}` } : null;

  return (
    <div className="mt-8">
      {/* ---- progress strip ---- */}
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
          sub={sum.todayQuestions >= DAILY_GOAL ? "Goal done. More is bonus." : "questions answered today"}
          pct={goalPct}
          colour="var(--blue)"
        />
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {cta && (
          <Link href={`/arena/${cta.r.slug}`} className="sticker rounded-xl bg-[var(--ochre)] text-[var(--on-color)] font-bold text-sm px-5 py-2.5">
            {cta.text} →
          </Link>
        )}
        <Link href={`/arena/${mixed.slug}`} className="sticker rounded-xl bg-[var(--bg-raised)] text-[var(--ink)] font-bold text-sm px-5 py-2.5 !border-[var(--rule-bright)]">
          {mixed.name} →
        </Link>
      </div>

      {/* ---- main column + sidebar ---- */}
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_21rem] lg:items-start">
        <div>
          <h2 className="text-sm font-bold tracking-widest text-[var(--label)]">TOPICS</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <Link
              href={`/arena/${advanced.slug}`}
              className="sticker flex flex-col rounded-[20px] p-5 bg-[var(--bg-raised)] text-[var(--ink)] !border-[var(--rule-bright)] sm:col-span-2"
              style={{ boxShadow: "6px 6px 0 var(--terra)" }}
            >
              <span className="text-xs font-bold tracking-widest text-[var(--terra)]">ADVANCED · REAL PAPERS</span>
              <span className="mt-1 text-xl font-bold tracking-tight">{advanced.name}</span>
              <span className="mt-1 text-sm text-[var(--ink-dim)]">
                {advanced.blurb} {advanced.count} question{advanced.count === 1 ? "" : "s"} so far.
              </span>
              <span className="mt-3 text-xs text-[var(--ink-dim)]">
                {adv ? `${adv.accuracy}% right · ~${adv.secPerQ}s per question · ${adv.attempts} drill${adv.attempts === 1 ? "" : "s"}` : "No drills yet"}
              </span>
            </Link>

            {rows.map((r) => (
              <Link
                key={r.slug}
                href={`/arena/${r.slug}`}
                className="sticker flex flex-col rounded-[20px] p-5 bg-[var(--bg-raised)] text-[var(--ink)] !border-[var(--rule-bright)]"
                style={{ boxShadow: `6px 6px 0 ${r.colour}` }}
              >
                <span className="text-lg font-bold tracking-tight">{r.name}</span>
                <span className="mt-1 text-sm text-[var(--ink-dim)]">{r.blurb}</span>
                <div
                  className="mt-4 h-3 rounded-full bg-[var(--bg-inset)] border border-[var(--rule)] overflow-hidden"
                  role="progressbar"
                  aria-label={`${r.name} accuracy`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={r.s?.accuracy ?? 0}
                >
                  <div className="bar-grow h-full" style={{ width: `${r.s?.accuracy ?? 0}%`, background: r.colour }} />
                </div>
                <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--ink-dim)]">
                  <span className="chip font-bold">{LABEL[r.status]}</span>
                  {r.s ? (
                    <span>
                      {r.s.accuracy}% right · ~{r.s.secPerQ}s per question · {r.s.attempts} drill{r.s.attempts === 1 ? "" : "s"}
                    </span>
                  ) : (
                    <span>No drills yet</span>
                  )}
                </span>
              </Link>
            ))}
          </div>
          <p className="mt-5 text-xs text-[var(--label)]">
            Accuracy is over your last 5 drills in each topic. Strong is 80% or more, needs work is under 60%.
          </p>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-4">
          <Leaderboard />

          <div className="rounded-[20px] border-2 border-[var(--rule-bright)] bg-[var(--bg-raised)] p-5">
            <p className="text-xs font-bold tracking-widest text-[var(--label)]">
              BADGES · {have.size} / {BADGES.length}
            </p>
            <ul className="mt-3 space-y-2">
              {[...BADGES].sort((a, b) => Number(have.has(b.id)) - Number(have.has(a.id))).map((b) => {
                const on = have.has(b.id);
                return (
                  <li key={b.id} className={`rounded-lg border-2 px-3 py-2 ${on ? "border-[var(--ochre)]" : "border-[var(--rule)] opacity-60"}`}>
                    <p className="text-sm font-bold text-[var(--ink)]">
                      {on ? "★ " : "☆ "}
                      {b.name} <span className="sr-only">{on ? "(earned)" : "(locked)"}</span>
                    </p>
                    <p className="text-xs text-[var(--ink-dim)]">{b.how}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>
      </div>

      {attempts.length > 0 && (
        <div className="mt-8">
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
