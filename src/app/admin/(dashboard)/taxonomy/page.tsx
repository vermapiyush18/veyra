import { AdminPageHeader } from '@/components/admin/ui';
import { TaxonomyManager } from '@/components/admin/TaxonomyManager';
import { getAdminSession } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminTaxonomyPage() {
  const session = await getAdminSession();
  return (
    <div>
      <AdminPageHeader title="Categories & technology" description="Maintain the taxonomy used by projects, filters and insights." />
      <TaxonomyManager canDelete={session?.role === 'admin'} />
    </div>
  );
}
