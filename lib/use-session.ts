import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabase } from "./supabase";

// "loading" until we know, then the session (null = signed out).
export function useSession(): Session | null | "loading" {
  const [session, setSession] = useState<Session | null | "loading">("loading");
  useEffect(() => {
    const sb = getSupabase();
    if (!sb) {
      const t = window.setTimeout(() => setSession(null), 0);
      return () => window.clearTimeout(t);
    }
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  return session;
}
