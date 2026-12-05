import { ActivityLog } from '@/components/admin/ActivityLog';
import { AdminPageHeader } from '@/components/admin/ui';

export const dynamic = 'force-dynamic';

export default function AdminActivityPage() {
  return (
    <div>
      <AdminPageHeader title="Activity" description="A chronological record of administrator changes and client conversation events." />
      <ActivityLog />
    </div>
  );
}
