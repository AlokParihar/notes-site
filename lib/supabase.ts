import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// The two settings come from Vercel (Settings > Environment Variables).
// If they are missing the site still works, just without sign-in.
const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const accountsEnabled = Boolean(SB_URL && SB_KEY);

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!accountsEnabled) return null;
  if (!client) client = createClient(SB_URL!, SB_KEY!);
  return client;
}

// Starts Google sign-in. We build the address ourselves and add the key to it,
// because Supabase rejects the sign-in page with "No API key found" otherwise
// (this happens with the newer sb_publishable_ keys).
export async function signInWithGoogle(redirectTo: string) {
  const sb = getSupabase();
  if (!sb) return;
  const { data, error } = await sb.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error || !data?.url) {
    window.alert("Sign-in could not start. Please try again in a moment.");
    return;
  }
  const url = new URL(data.url);
  if (!url.searchParams.has("apikey")) url.searchParams.set("apikey", SB_KEY!);
  window.location.assign(url.toString());
}
