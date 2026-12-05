import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';

export type ClientSession = {
  userId: string;
  email: string | null;
};

export function clientError(status: number, message: string) {
  return NextResponse.json({ error: message }, { status });
}

export async function requireClient(): Promise<{
  session: ClientSession | null;
  client: NonNullable<Awaited<ReturnType<typeof getServerSupabase>>> | null;
  response: NextResponse | null;
}> {
  const supabase = await getServerSupabase();
  if (!supabase) return { session: null, client: null, response: clientError(503, 'Client workspace is not configured.') };

  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return { session: null, client: null, response: clientError(401, 'Authentication required.') };

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', data.user.id)
    .maybeSingle();

  if (profileError || profile?.role !== 'client') {
    return { session: null, client: null, response: clientError(403, 'Client access required.') };
  }

  return {
    session: { userId: data.user.id, email: data.user.email ?? null },
    client: supabase,
    response: null,
  };
}
