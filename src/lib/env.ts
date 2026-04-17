import { z } from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
});

export type PublicEnv = z.infer<typeof envSchema>;

let cached: PublicEnv | null = null;

function parseEnv(): PublicEnv | null {
  const result = envSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  });
  return result.success ? result.data : null;
}

/** Typed Supabase-related environment (lazy). Returns null if unset or invalid. */
export function getEnv(): PublicEnv | null {
  if (cached) return cached;
  cached = parseEnv();
  return cached;
}

/** Use from server-side services that require database access. */
export function requireEnv(): PublicEnv {
  const env = getEnv();
  if (!env) {
    throw new Error(
      "Missing or invalid Supabase environment variables. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }
  return env;
}
