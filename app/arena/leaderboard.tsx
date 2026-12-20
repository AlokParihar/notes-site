"use client";

import { useCallback, useEffect, useState } from "react";
import { accountsEnabled, getSupabase, signInWithGoogle } from "@/lib/supabase";
import { useSession } from "@/lib/use-session";
import { useAttempts } from "@/lib/arena/store";
import { summarise, weekStartOf, weekXp } from "@/lib/arena/rewards";

type Row = { user_id: string; nickname: string; week_xp: number };

export default function Leaderboard() {
  const session = useSession();
  const attempts = useAttempts();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [mine, setMine] = useState<{ nickname: string; show: boolean } | null>(null);
  const [nick, setNick] = useState("");
  const [msg, setMsg] = useState("");
  const userId = session && session !== "loading" ? session.user.id : null;

  const load = useCallback(async () => {
    const sb = getSupabase();
    if (!sb) return;
    const { data } = await sb
      .from("profiles")
      .select("user_id, nickname, week_xp")
      .eq("show", true)
      .eq("week_start", weekStartOf())
      .order("week_xp", { ascending: false })
      .limit(10);
    setRows((data as Row[]) ?? []);
    if (userId) {
      const { data: me } = await sb.from("profiles").select("nickname, show").eq("user_id", userId).maybeSingle();
      setMine(me ?? null);
    } else setMine(null);
  }, [userId]);

  useEffect(() => {
    const t = window.setTimeout(load, 0);
    return () => window.clearTimeout(t);
  }, [load]);

  if (!accountsEnabled) return null;

  async function join() {
    const sb = getSupabase();
    if (!sb || !userId) return;
    const name = nick.trim();
    if (!/^[A-Za-z0-9_ ]{3,16}$/.test(name)) {
      setMsg("Use 3 to 16 letters, numbers, spaces or underscores. Please do not use your full real name.");
      return;
    }
    const { error } = await sb.from("profiles").upsert({
      user_id: userId,
      nickname: name,
      xp: summarise(attempts).xp,
      week_start: weekStartOf(),
      week_xp: weekXp(attempts),
      show: true,
      updated_at: new Date().toISOString(),
    });
    setMsg(error ? `Could not join. Database says: ${error.message} (code ${error.code ?? "none"})` : "You are on the board.");
    if (!error) {
      setNick("");
      load();
    }
  }

  async function leave() {
    const sb = getSupabase();
    if (!sb || !userId) return;
    await sb.from("profiles").delete().eq("user_id", userId);
    setMsg("Removed. You no longer appear on the board.");
    load();
  }

  return (
    <div className="mt-8 rounded-[20px] border-2 border-[var(--rule-bright)] bg-[var(--bg-raised)] p-5">
      <p className="text-xs font-bold tracking-widest text-[var(--label)]">THIS WEEK&apos;S LEADERBOARD</p>
      <p className="mt-1 text-xs text-[var(--ink-dim)]">Top 10 by XP earned since Monday. Resets every week.</p>
      {rows === null ? (
        <p className="mt-3 text-sm text-[var(--ink-dim)]">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="mt-3 text-sm text-[var(--ink-dim)]">Nobody yet. Be the first on the board.</p>
      ) : (
        <ol className="mt-3 space-y-1.5">
          {rows.map((r, i) => (
            <li
              key={r.user_id}
              className={`flex items-center justify-between rounded-lg border-2 px-3 py-1.5 text-sm ${
                r.user_id === userId ? "border-[var(--ochre)]" : "border-[var(--rule)]"
              }`}
            >
              <span className="text-[var(--ink)]">
                <span className="inline-block w-7 font-bold text-[var(--label)]">{i + 1}.</span>
                {r.nickname}
                {r.user_id === userId ? " (you)" : ""}
              </span>
              <span className="font-bold text-[var(--ink)]">{r.week_xp} XP</span>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-4">
        {session === "loading" ? null : !session ? (
          <button
            onClick={() => signInWithGoogle(window.location.href)}
            className="sticker rounded-xl bg-[var(--sage)] text-[var(--on-color)] font-bold text-sm px-4 py-2"
          >
            Sign in to join the board
          </button>
        ) : mine ? (
          <p className="text-sm text-[var(--ink-dim)]">
            You appear as <b className="text-[var(--ink)]">{mine.nickname}</b>.{" "}
            <button onClick={leave} className="underline text-[var(--label)]">
              Remove me from the board
            </button>
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            <input
              value={nick}
              onChange={(e) => setNick(e.target.value)}
              maxLength={16}
              aria-label="Nickname"
              placeholder="Pick a nickname"
              className="rounded-xl border-2 border-[var(--rule-bright)] bg-[var(--bg-inset)] px-3 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
            />
            <button onClick={join} className="sticker rounded-xl bg-[var(--ochre)] text-[var(--on-color)] font-bold text-sm px-4 py-2">
              Join the board
            </button>
          </div>
        )}
        {msg && <p className="mt-2 text-xs text-[var(--sage)]" role="status">{msg}</p>}
      </div>
    </div>
  );
}
