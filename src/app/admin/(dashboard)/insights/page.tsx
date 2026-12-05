import { AdminPageHeader } from '@/components/admin/ui';
import { InsightManager } from '@/components/admin/InsightManager';
import { getAdminSession } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminInsightsPage() {
  const session = await getAdminSession();
  return (
    <div>
      <AdminPageHeader title="Insights" description="Draft and publish editorial articles with SEO metadata and cover images." />
      <InsightManager canDelete={session?.role === 'admin'} />
    </div>
  );
}
