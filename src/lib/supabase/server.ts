import { createClient } from "@supabase/supabase-js";

import { requireEnv } from "@/lib/env";

/** Server-side Supabase client (no persistent browser session). Uses service role when configured. */
export function getSupabaseServer() {
  const env = requireEnv();
  const key = env.SUPABASE_SERVICE_ROLE_KEY ?? env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
