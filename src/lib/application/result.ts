import type { ApplicationFailure } from "@/lib/application/application-failure";

export type Result<T> = { ok: true; value: T } | { ok: false; error: ApplicationFailure };

export function ok<T>(value: T): Result<T> {
  return { ok: true, value };
}

export function fail<T>(error: ApplicationFailure): Result<T> {
  return { ok: false, error };
}

export function unwrap<T>(result: Result<T>): T {
  if (result.ok) return result.value;
  throw result.error;
}
