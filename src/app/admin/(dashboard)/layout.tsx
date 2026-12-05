import { redirect } from 'next/navigation';
import { AdminShell } from '@/components/admin/AdminShell';
import { getAdminSession } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) redirect('/admin/login?error=not-configured');
  const session = await getAdminSession();
  if (!session) redirect('/admin/login?error=unauthorized');

  return <AdminShell email={session.email} role={session.role}>{children}</AdminShell>;
}
