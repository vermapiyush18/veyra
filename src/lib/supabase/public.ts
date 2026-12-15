import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabaseConfig } from '@/lib/env';
import type { Database } from '@/lib/database.types';

let publicClient: SupabaseClient<Database> | null = null;

/**
 * Cookie-free, anonymous Supabase client for public content.
 *
 * Public marketing pages must not depend on `cookies()`: doing so forces every
 * route into dynamic rendering with `Cache-Control: no-store` and makes static
 * generation impossible. This client keeps the anon role (RLS still applies)
 * and never persists or refreshes a session, so it cannot read private rows.
 *
 * Authenticated and private data must continue to use `getServerSupabase()`.
 */
export function getPublicSupabase(): SupabaseClient<Database> | null {
  if (!isSupabaseConfigured()) return null;

  if (!publicClient) {
    publicClient = createClient<Database>(supabaseConfig.url!, supabaseConfig.anonKey!, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
  }

  return publicClient;
}
