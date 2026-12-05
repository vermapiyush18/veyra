import { AdminPageHeader } from '@/components/admin/ui';
import { ServicesManager } from '@/components/admin/ServicesManager';
import { getAdminSession } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminServicesPage() {
  const session = await getAdminSession();
  return (
    <div>
      <AdminPageHeader title="Services" description="Manage the service catalogue shown on the public website." />
      <ServicesManager
        canDelete={session?.role === 'admin'}
        isAdmin={session?.role === 'admin'}
      />
    </div>
  );
}
