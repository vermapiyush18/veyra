import { redirect } from 'next/navigation';
import { AdminPageHeader } from '@/components/admin/ui';
import { InquiryManager } from '@/components/admin/InquiryManager';
import { getAdminSession } from '@/lib/supabase/server';
import { isUuid } from '@/lib/uuid';

export const dynamic = 'force-dynamic';

export default async function AdminInquiriesPage({ searchParams }: { searchParams: Promise<{ inquiry?: string }> }) {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login?error=unauthorized');
  if (session.role !== 'admin') redirect('/admin?error=unauthorized');
  const { inquiry } = await searchParams;
  const initialInquiryId = isUuid(inquiry) ? inquiry : undefined;
  return (
    <div>
      <AdminPageHeader title="Inquiries" description="Review project inquiries, track status and keep internal notes. Records are private to administrators." />
      <InquiryManager role={session.role} initialInquiryId={initialInquiryId} />
    </div>
  );
}
