import { redirect } from 'next/navigation';
import { isSupabaseConfigured } from '@/lib/env';
import { getClientSession } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function ClientConversationsLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) redirect('/login?error=not-configured');
  const session = await getClientSession();
  if (!session) redirect('/login?error=unauthorized&next=%2Fclient%2Fconversations');

  return children;
}
