import { redirect } from 'next/navigation';
import { AdminPageHeader } from '@/components/admin/ui';
import { ResourceManager } from '@/components/admin/ResourceManager';
import { getAdminSession } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const FIELDS = [
  { name: 'name', label: 'Name', type: 'text' as const, required: true, half: true },
  { name: 'slug', label: 'URL slug', type: 'text' as const, required: true, half: true },
  { name: 'description', label: 'Description', type: 'textarea' as const, rows: 3 },
  { name: 'is_active', label: 'Active', type: 'toggle' as const, half: true },
  { name: 'display_order', label: 'Display order', type: 'number' as const, half: true },
];

export default async function AdminServiceCategoriesPage() {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login?error=unauthorized');
  if (session.role !== 'admin') redirect('/admin?error=unauthorized');
  return (
    <div>
      <AdminPageHeader title="Service categories" description="Activate and reorder the service taxonomy used by the catalogue." />
      <ResourceManager
        resource="service-categories"
        title="Service categories"
        description="Manage category names, availability and display order."
        columns={[
          { key: 'name', label: 'Category' },
          { key: 'slug', label: 'Slug' },
          { key: 'is_active', label: 'Active', format: 'uppercase-yes-no' as const },
          { key: 'display_order', label: 'Order' },
        ]}
        fields={FIELDS}
        defaults={{ name: '', slug: '', description: '', is_active: true, display_order: 0 }}
        canDelete
        isAdmin
        toggle={{ key: 'is_active', on: true, off: false, label: 'Activate or deactivate category' }}
      />
    </div>
  );
}
