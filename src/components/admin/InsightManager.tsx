'use client';

import { useEffect, useState } from 'react';
import { ResourceManager } from './ResourceManager';
import type { FieldConfig } from './AdminForm';

export function InsightManager({ canDelete }: { canDelete: boolean }) {
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    void (async () => {
      const response = await fetch('/api/admin/blog-categories?limit=200');
      if (response.ok) {
        const json = await response.json();
        setCategories(json.data ?? []);
      }
    })();
  }, []);

  const fields: FieldConfig[] = [
    { name: 'title', label: 'Article title', type: 'text', required: true, half: true },
    { name: 'slug', label: 'URL slug', type: 'text', required: true, half: true },
    { name: 'excerpt', label: 'Excerpt', type: 'textarea', rows: 2 },
    {
      name: 'category_id', label: 'Category', type: 'select', half: true,
      options: [{ value: '', label: 'No category' }, ...categories.map((item) => ({ value: item.id, label: item.name }))],
    },
    { name: 'status', label: 'Status', type: 'select', half: true, options: [{ value: 'draft', label: 'Draft' }, { value: 'published', label: 'Published' }] },
    { name: 'cover_image', label: 'Cover image', type: 'image', bucket: 'blog-media' },
    { name: 'content', label: 'Article content (HTML)', type: 'textarea', rows: 14, help: 'Only common formatting tags are kept. Scripts and unsafe attributes are removed on save.' },
    { name: 'tags', label: 'Tags', type: 'tags' },
    { name: 'seo_title', label: 'SEO title', type: 'text', half: true },
    { name: 'seo_description', label: 'SEO description', type: 'text', half: true },
    { name: 'display_order', label: 'Display order', type: 'number', half: true },
  ];

  return (
    <ResourceManager
      resource="posts"
      title="Insights"
      description="Write, review and publish articles. Reading time is calculated automatically."
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'status', label: 'Status', render: (row) => <span className="text-xs uppercase tracking-wide text-chrome-400">{String(row.status ?? '')}</span> },
        { key: 'published_at', label: 'Published', render: (row) => <span className="text-xs text-chrome-500">{row.published_at ? String(row.published_at).slice(0, 10) : '—'}</span> },
      ]}
      fields={fields}
      defaults={{ title: '', slug: '', excerpt: '', category_id: '', status: 'draft', cover_image: '', content: '', tags: '', seo_title: '', seo_description: '', display_order: 0 }}
      canDelete={canDelete}
      toggle={{ key: 'status', on: 'published', off: 'draft', label: 'Publish or unpublish article' }}
    />
  );
}
