'use client';

import { ResourceManager } from './ResourceManager';
import type { FieldConfig } from './AdminForm';

const CATEGORY_FIELDS: FieldConfig[] = [
  { name: 'name', label: 'Category name', type: 'text', required: true, half: true },
  { name: 'slug', label: 'Slug', type: 'text', required: true, half: true },
  { name: 'description', label: 'Description', type: 'textarea', rows: 2 },
  { name: 'display_order', label: 'Display order', type: 'number', half: true },
];

const TECHNOLOGY_FIELDS: FieldConfig[] = [
  { name: 'name', label: 'Technology name', type: 'text', required: true, half: true },
  { name: 'slug', label: 'Slug', type: 'text', required: true, half: true },
  { name: 'display_order', label: 'Display order', type: 'number', half: true },
];

export function TaxonomyManager({ canDelete }: { canDelete: boolean }) {
  return (
    <div className="space-y-12">
      <section>
        <h2 className="mb-6 font-hearth-display text-xl text-hearth-ink">Project categories</h2>
        <ResourceManager
          resource="categories"
          title="Categories"
          description="Group projects by discipline or industry."
          columns={[
            { key: 'name', label: 'Name' },
            { key: 'slug', label: 'Slug' },
            { key: 'display_order', label: 'Order' },
          ]}
          fields={CATEGORY_FIELDS}
          defaults={{ name: '', slug: '', description: '', display_order: 0 }}
          canDelete={canDelete}
        />
      </section>
      <section>
        <h2 className="mb-6 font-hearth-display text-xl text-hearth-ink">Insight categories</h2>
        <ResourceManager
          resource="blog-categories"
          title="Insight categories"
          description="Organise articles in the insights section."
          columns={[
            { key: 'name', label: 'Name' },
            { key: 'slug', label: 'Slug' },
            { key: 'display_order', label: 'Order' },
          ]}
          fields={CATEGORY_FIELDS}
          defaults={{ name: '', slug: '', description: '', display_order: 0 }}
          canDelete={canDelete}
        />
      </section>
      <section>
        <h2 className="mb-6 font-hearth-display text-xl text-hearth-ink">Technologies</h2>
        <ResourceManager
          resource="technologies"
          title="Technologies"
          description="Capabilities shown on project cards and case studies."
          columns={[
            { key: 'name', label: 'Name' },
            { key: 'slug', label: 'Slug' },
            { key: 'display_order', label: 'Order' },
          ]}
          fields={TECHNOLOGY_FIELDS}
          defaults={{ name: '', slug: '', display_order: 0 }}
          canDelete={canDelete}
        />
      </section>
    </div>
  );
}
