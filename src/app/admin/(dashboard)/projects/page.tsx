import { AdminPageHeader } from '@/components/admin/ui';
import { ProjectManager } from '@/components/admin/ProjectManager';
import { getAdminSession } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminProjectsPage() {
  const session = await getAdminSession();
  return (
    <div>
      <AdminPageHeader title="Projects" description="Create case studies, manage gallery media and control what is published." />
      <ProjectManager role={session?.role ?? 'editor'} />
    </div>
  );
}
