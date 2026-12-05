import { AdminPageHeader } from '@/components/admin/ui';
import { ResourceManager } from '@/components/admin/ResourceManager';
import { getAdminSession } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const FIELDS = [
  { name: 'client_name', label: 'Client name', type: 'text' as const, required: true, half: true },
  { name: 'client_role', label: 'Client role', type: 'text' as const, half: true },
  { name: 'company', label: 'Company', type: 'text' as const, half: true },
  { name: 'rating', label: 'Rating (1–5)', type: 'number' as const, half: true },
  { name: 'quote', label: 'Verified quote', type: 'textarea' as const, rows: 4, required: true },
  { name: 'approved', label: 'Client approved wording', type: 'toggle' as const, half: true },
  { name: 'published', label: 'Published', type: 'toggle' as const, half: true },
  { name: 'display_order', label: 'Display order', type: 'number' as const, half: true },
];

export default async function AdminTestimonialsPage() {
  const session = await getAdminSession();
  return (
    <div>
      <AdminPageHeader title="Testimonials" description="Publish only genuine, client-approved feedback. Nothing is generated or invented." />
      <ResourceManager
        resource="testimonials"
        title="Testimonials"
        description="Each testimonial needs client approval before it can appear publicly."
        columns={[
          { key: 'client_name', label: 'Client' },
          { key: 'company', label: 'Company' },
          { key: 'approved', label: 'Approved', format: 'yes-no' as const },
          { key: 'published', label: 'Published', format: 'yes-no' as const },
        ]}
        fields={FIELDS}
        defaults={{ client_name: '', client_role: '', company: '', rating: 5, quote: '', approved: false, published: false, display_order: 0 }}
        canDelete={session?.role === 'admin'}
        isAdmin={session?.role === 'admin'}
        toggle={{ key: 'published', on: true, off: false, label: 'Publish or unpublish testimonial' }}
      />
    </div>
  );
}
