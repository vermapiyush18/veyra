import { redirect } from 'next/navigation';
import { AdminPageHeader } from '@/components/admin/ui';
import { DataRequestManager } from '@/components/admin/DataRequestManager';
import { getAdminSession } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminDataRequestsPage() {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login?error=unauthorized');
  if (session.role !== 'admin') redirect('/admin?error=unauthorized');
  return (
    <div>
      <AdminPageHeader title="Privacy requests" description="Review access, correction, deletion, portability and objection requests submitted through the website." />
      <DataRequestManager />
    </div>
  );
}
