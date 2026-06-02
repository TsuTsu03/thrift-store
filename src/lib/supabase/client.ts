import { createBrowserClient } from "@supabase/ssr";

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** True when real Supabase credentials are present (otherwise app uses mock data). */
export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

/** Browser-side Supabase client (for client components / admin UI). */
export function createClient() {
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
