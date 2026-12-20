"use client";

import { useEffect, useRef } from "react";
import { getSupabase } from "@/lib/supabase";
import { useSession } from "@/lib/use-session";
import { CHANGE_EVENT, getAttemptsNow, mergeAttempts } from "@/lib/arena/store";
import { summarise, weekStartOf, weekXp } from "@/lib/arena/rewards";

// Renders nothing. When someone is signed in it:
//  1. downloads their saved progress and merges it with this device's,
//  2. then uploads the result after every change (a short delay batches quick changes).
// Pushing only starts after step 1, so an empty new device can never wipe the account.
export default function AuthSync() {
  const session = useSession();
  const userId = session && session !== "loading" ? session.user.id : null;
  const ready = useRef(false);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb || !userId) {
      ready.current = false;
      return;
    }
    let timer: number | undefined;
    let cancelled = false;

    const push = async () => {
      const list = getAttemptsNow();
      await sb.from("progress").upsert({ user_id: userId, attempts: list, updated_at: new Date().toISOString() });
      // Keep the leaderboard row (if you joined) up to date. Does nothing if you have not joined.
      await sb
        .from("profiles")
        .update({ xp: summarise(list).xp, week_start: weekStartOf(), week_xp: weekXp(list), updated_at: new Date().toISOString() })
        .eq("user_id", userId);
    };

    (async () => {
      const { data } = await sb.from("progress").select("attempts").eq("user_id", userId).maybeSingle();
      if (cancelled) return;
      if (data && Array.isArray(data.attempts)) mergeAttempts(data.attempts);
      ready.current = true;
      await push(); // also uploads anything that only existed on this device
    })();

    const onChange = () => {
      if (!ready.current) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(push, 1500);
    };
    window.addEventListener(CHANGE_EVENT, onChange);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener(CHANGE_EVENT, onChange);
    };
  }, [userId]);

  return null;
}
