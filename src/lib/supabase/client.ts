import type { SupabaseClient } from '@supabase/supabase-js';
import { createBrowserClient } from '@supabase/ssr';
import { isSupabaseConfigured, supabaseConfig } from '@/lib/env';
import type { Database } from '@/lib/database.types';

let browserClient: SupabaseClient<Database> | null = null;

export function getBrowserSupabase(): SupabaseClient<Database> | null {
  if (!isSupabaseConfigured()) return null;
  if (!browserClient) {
    browserClient = createBrowserClient<Database>(supabaseConfig.url!, supabaseConfig.anonKey!);
  }
  return browserClient;
}
