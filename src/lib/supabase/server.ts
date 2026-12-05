import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { SupabaseClient } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabaseConfig } from '@/lib/env';
import type { Database } from '@/lib/database.types';

export async function getServerSupabase(): Promise<SupabaseClient<Database> | null> {
  if (!isSupabaseConfigured()) return null;

  const cookieStore = await cookies();

  return createServerClient<Database>(supabaseConfig.url!, supabaseConfig.anonKey!, {
    auth: { flowType: 'pkce' },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server components cannot write cookies; middleware refreshes sessions.
        }
      },
    },
  });
}

export type AdminSession = {
  userId: string;
  email: string | null;
  role: 'admin' | 'editor';
};

export type WorkspaceSession = {
  userId: string;
  email: string | null;
};

export async function getClientSession(): Promise<WorkspaceSession | null> {
  const supabase = await getServerSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', data.user.id)
    .maybeSingle();

  if (profile?.role !== 'client') return null;
  return { userId: data.user.id, email: data.user.email ?? null };
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const supabase = await getServerSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', data.user.id)
    .maybeSingle();

  const role = profile?.role;
  if (role !== 'admin' && role !== 'editor') return null;

  return { userId: data.user.id, email: data.user.email ?? null, role };
}
