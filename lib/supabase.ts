import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// The two settings come from Vercel (Settings > Environment Variables).
// If they are missing the site still works, just without sign-in.
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const accountsEnabled = Boolean(URL && KEY);

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!accountsEnabled) return null;
  if (!client) client = createClient(URL!, KEY!);
  return client;
}
