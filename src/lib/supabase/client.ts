"use client";

import { createClient } from "@supabase/supabase-js";

import type { PublicEnv } from "@/lib/env";

/** Browser client for future interactive features. */
export function getSupabaseBrowserClient(
  env: Pick<PublicEnv, "NEXT_PUBLIC_SUPABASE_URL" | "NEXT_PUBLIC_SUPABASE_ANON_KEY">,
) {
  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}
