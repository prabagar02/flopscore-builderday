"use client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase env vars are missing");
  client = createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } });
  return client;
}

/** Ensures an (anonymous) session exists and the profile + personal circle are bootstrapped. */
export async function ensureSession(): Promise<{ userId: string; personalCircle: string }> {
  const sb = getSupabase();
  const { data } = await sb.auth.getSession();
  let user = data.session?.user ?? null;
  if (!user) {
    const { data: signIn, error } = await sb.auth.signInAnonymously();
    if (error) throw error;
    user = signIn.user;
  }
  if (!user) throw new Error("Could not start a session");
  const { data: circle, error } = await sb.rpc("bootstrap", {});
  if (error) throw error;
  return { userId: user.id, personalCircle: circle as string };
}
