import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "./config";

/** Cookie-free anonymous client safe for public catalog reads without opting routes into dynamic cookies(). */
export function createSupabasePublicClient() {
  if (!isSupabaseConfigured()) return null;
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
