import { ClientFileManager } from '@/components/admin/ClientFileManager';
import { AdminPageHeader } from '@/components/admin/ui';

export const dynamic = 'force-dynamic';

export default function AdminClientFilesPage() {
  return (
    <div>
      <AdminPageHeader title="Client files" description="Review and remove files submitted through client conversations and project inquiries. Download links expire after ten minutes." />
      <ClientFileManager />
    </div>
  );
}
