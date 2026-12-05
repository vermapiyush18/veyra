import { redirect } from 'next/navigation';
import { AdminPageHeader } from '@/components/admin/ui';
import { ConversationManager } from '@/components/admin/ConversationManager';
import { getAdminSession } from '@/lib/supabase/server';
import { isUuid } from '@/lib/uuid';

export const dynamic = 'force-dynamic';

export default async function AdminConversationsPage({ searchParams }: { searchParams: Promise<{ conversation?: string; attachment?: string }> }) {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login?error=unauthorized');
  if (session.role !== 'admin') redirect('/admin?error=unauthorized');
  const { conversation, attachment } = await searchParams;
  return (
    <div>
      <AdminPageHeader title="Client conversations" description="Private project threads with invited clients. Internal notes are never shown to clients." />
      <ConversationManager
        initialConversationId={isUuid(conversation) ? conversation : undefined}
        initialAttachmentId={isUuid(attachment) ? attachment : undefined}
      />
    </div>
  );
}
