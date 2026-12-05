'use client';

import { ResourceManager, type AdminColumn } from './ResourceManager';
import type { FieldConfig } from './AdminForm';

const FIELDS: FieldConfig[] = [
  { name: 'name', label: 'Service name', type: 'text', required: true, half: true },
  { name: 'slug', label: 'URL slug', type: 'text', required: true, half: true },
  { name: 'short_description', label: 'Short description', type: 'textarea', rows: 2 },
  { name: 'description', label: 'Detailed description', type: 'textarea', rows: 5 },
  { name: 'icon', label: 'Icon', type: 'select', half: true, options: ['Globe2', 'AppWindow', 'Smartphone', 'BrainCircuit', 'PenTool', 'ShoppingBag', 'Workflow', 'Sparkles', 'Cable', 'CloudCog', 'ShieldCheck', 'Gauge', 'ChartNoAxesCombined', 'LockKeyhole'].map((value) => ({ value, label: value })) },
  { name: 'category', label: 'Category', type: 'text', half: true },
  { name: 'features', label: 'Features', type: 'tags' },
  { name: 'technologies', label: 'Technologies', type: 'tags' },
  { name: 'cover_image', label: 'Cover image (optional)', type: 'image', bucket: 'site-assets' },
  { name: 'status', label: 'Status', type: 'select', half: true, options: [{ value: 'draft', label: 'Draft' }, { value: 'published', label: 'Published' }] },
  { name: 'display_order', label: 'Display order', type: 'number', half: true },
];

const COLUMNS: AdminColumn[] = [
  { key: 'name', label: 'Service' },
  { key: 'category', label: 'Category' },
  { key: 'status', label: 'Status', render: (row) => <span className="text-xs uppercase tracking-wide text-chrome-400">{String(row.status ?? '')}</span> },
  { key: 'display_order', label: 'Order' },
];

const DEFAULTS: Record<string, unknown> = {
  name: '',
  slug: '',
  short_description: '',
  description: '',
  icon: 'Sparkles',
  category: 'Development',
  features: '',
  technologies: '',
  cover_image: '',
  status: 'draft',
  display_order: 0,
};

export function ServicesManager({ canDelete, isAdmin }: { canDelete: boolean; isAdmin: boolean }) {
  return (
    <ResourceManager
      resource="services"
      title="Services"
      description="Configure published services and their details."
      columns={COLUMNS}
      fields={FIELDS}
      defaults={DEFAULTS}
      canDelete={canDelete}
      isAdmin={isAdmin}
      toggle={{ key: 'status', on: 'published', off: 'draft', label: 'Publish or unpublish service' }}
    />
  );
}
