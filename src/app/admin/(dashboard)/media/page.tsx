import { AdminPageHeader } from '@/components/admin/ui';
import { MediaManager } from '@/components/admin/MediaManager';
import { getAdminSession } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminMediaPage() {
  const session = await getAdminSession();
  return (
    <div>
      <AdminPageHeader title="Media library" description="Upload, inspect and remove files used across the website. Supported types and sizes are enforced." />
      <MediaManager canDelete={session?.role === 'admin'} isAdmin={session?.role === 'admin'} />
    </div>
  );
}
