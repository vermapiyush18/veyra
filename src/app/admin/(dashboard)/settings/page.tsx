import { redirect } from 'next/navigation';
import { AdminPageHeader } from '@/components/admin/ui';
import { SettingsManager } from '@/components/admin/SettingsManager';
import { getAdminSession } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login?error=unauthorized');
  if (session.role !== 'admin') redirect('/admin?error=unauthorized');

  return (
    <div>
      <AdminPageHeader title="Website settings" description="Control branding, contact details, visibility, SEO defaults and the announcement bar." />
      <SettingsManager isAdmin={session.role === 'admin'} />
    </div>
  );
}
