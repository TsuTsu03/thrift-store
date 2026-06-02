import "server-only";
import { isSupabaseConfigured } from "./supabase/client";
import { createClient } from "./supabase/server";

export interface SessionInfo {
  /** True only when a real seller is logged in via Supabase. */
  authed: boolean;
  /** True when Supabase isn't configured → admin runs read-only on demo data. */
  demo: boolean;
  email: string | null;
}

export async function getSession(): Promise<SessionInfo> {
  if (!isSupabaseConfigured())
    return { authed: false, demo: true, email: null };
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return { authed: Boolean(user), demo: false, email: user?.email ?? null };
  } catch {
    return { authed: false, demo: false, email: null };
  }
}
