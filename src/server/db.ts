import "server-only";
import { createClient } from "@supabase/supabase-js";

export function setting(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is missing from .env.local`);
  return value;
}

/** Full-access connection. Only files in src/server may import this file. */
export const db = createClient(setting("SUPABASE_URL"), setting("SUPABASE_SECRET_KEY"), {
  auth: { persistSession: false, autoRefreshToken: false },
  // Access checks must never be answered from a cache.
  global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
});

export const sessionSecret = setting("SESSION_SECRET");
