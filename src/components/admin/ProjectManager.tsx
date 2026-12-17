'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUp, ImagePlus, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { AdminForm, type FieldConfig } from './AdminForm';
import { MediaPicker } from './MediaPicker';
import { AdminCard, ConfirmDialog, EmptyAdmin, Modal, StatusBadge } from './ui';
import { slugify } from '@/lib/utils';

type RecordLike = Record<string, unknown>;
type GalleryItem = { id?: string; media_type: 'image' | 'video'; url: string; alt_text: string; caption: string; display_order: number };

const FIELDS: FieldConfig[] = [
  { name: 'title', label: 'Project title', type: 'text', required: true, half: true },
  { name: 'slug', label: 'URL slug', type: 'text', required: true, half: true, help: 'Lowercase letters, numbers and hyphens.' },
  { name: 'short_description', label: 'Short description', type: 'textarea', rows: 2 },
  { name: 'full_description', label: 'Full description', type: 'textarea', rows: 4 },
  { name: 'category_id', label: 'Category', type: 'select', required: true, half: true, help: 'Choose the category used to group this project.' },
  { name: 'status', label: 'Status', type: 'select', half: true, options: [{ value: 'draft', label: 'Draft' }, { value: 'published', label: 'Published' }] },
  { name: 'cover_image', label: 'Cover image', type: 'image', bucket: 'project-covers', half: true },
  { name: 'thumbnail', label: 'Thumbnail', type: 'image', bucket: 'project-covers', half: true },
  { name: 'client_name', label: 'Client name (optional)', type: 'text', half: true },
  { name: 'completed_on', label: 'Completion date (optional)', type: 'date', half: true },
  { name: 'live_url', label: 'Live website URL', type: 'url' },
  { name: 'github_url', label: 'GitHub URL (optional)', type: 'url' },
  { name: 'objectives', label: 'Objectives', type: 'textarea', rows: 3 },
  { name: 'challenges', label: 'Challenges', type: 'textarea', rows: 3 },
  { name: 'solutions', label: 'Solution', type: 'textarea', rows: 3 },
  { name: 'key_features', label: 'Key features', type: 'tags', placeholder: 'Feature one, Feature two' },
  { name: 'design_approach', label: 'Design approach', type: 'textarea', rows: 3 },
  { name: 'results', label: 'Verified outcomes (optional)', type: 'textarea', rows: 3, help: 'Only include outcomes the client has confirmed.' },
  { name: 'video_url', label: 'External video URL (optional)', type: 'url' },
  { name: 'seo_title', label: 'SEO title', type: 'text', half: true },
  { name: 'seo_description', label: 'SEO description', type: 'text', half: true },
  { name: 'display_order', label: 'Display order', type: 'number', half: true },
  { name: 'featured', label: 'Featured project', type: 'toggle', half: true },
];

const DEFAULTS: RecordLike = {
  title: '', slug: '', short_description: '', full_description: '', category_id: '', status: 'draft',
  cover_image: '', thumbnail: '', client_name: '', completed_on: '', live_url: '', github_url: '',
  objectives: '', challenges: '', solutions: '', key_features: '', design_approach: '', results: '',
  video_url: '', seo_title: '', seo_description: '', display_order: 0, featured: false,
};

export function ProjectManager({ role }: { role: string }) {
  const isAdmin = role === 'admin';
  const [items, setItems] = useState<RecordLike[]>([]);
  const [categories, setCategories] = useState<RecordLike[]>([]);
  const [technologies, setTechnologies] = useState<RecordLike[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [detailReady, setDetailReady] = useState(false);
  const [draft, setDraft] = useState<RecordLike>(DEFAULTS);
  const [selectedTech, setSelectedTech] = useState<string[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [deleting, setDeleting] = useState<RecordLike | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [projects, cats, techs] = await Promise.all([
        fetch('/api/admin/projects?limit=500'),
        fetch('/api/admin/categories?limit=500'),
        fetch('/api/admin/technologies?limit=500'),
      ]);
      if (!projects.ok) throw new Error('Could not load projects.');
      const data: RecordLike[] = await projects.json().then((json) => json.data ?? []);
      data.sort((a, b) => Number(a.display_order ?? 0) - Number(b.display_order ?? 0));
      setItems(data);
      if (cats.ok) setCategories((await cats.json()).data ?? []);
      if (techs.ok) setTechnologies((await techs.json()).data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load projects.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const fields = FIELDS.map((field) => field.name === 'category_id'
    ? { ...field, options: categories.map((item) => ({ value: String(item.id), label: String(item.name) })) }
    : field);

  const filtered = items.filter((item) => String(item.title ?? '').toLowerCase().includes(search.toLowerCase()));

  function toDraft(row: RecordLike): RecordLike {
    return Object.fromEntries(Object.entries({ ...DEFAULTS, ...row }).map(([key, value]) => [
      key, Array.isArray(value) ? value.join(', ') : value ?? '',
    ]));
  }

  async function open(row: RecordLike | null) {
    setError('');
    setEditingId(row ? String(row.id) : null);
    setDetailReady(!row);
    setDraft(toDraft(row ?? {}));
    setSelectedTech([]);
    setGallery([]);
    setFormOpen(true);
    if (row) {
      try {
        const response = await fetch(`/api/admin/projects/${row.id}`);
        const json = await response.json();
        if (!response.ok) throw new Error(json.error ?? 'Could not load project.');
        setDraft(toDraft(json.data));
        setDetailReady(true);
        setSelectedTech((json.data.technologies ?? []).map((id: string) => id));
        setGallery((json.data.media ?? []).map((item: RecordLike, index: number) => ({
          id: typeof item.id === 'string' ? item.id : undefined,
          media_type: item.media_type === 'video' ? 'video' : 'image',
          url: String(item.url ?? ''),
          alt_text: String(item.alt_text ?? ''),
          caption: String(item.caption ?? ''),
          display_order: typeof item.display_order === 'number' ? item.display_order : index,
        })));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not load project.');
      }
    }
  }

  async function save() {
    if (editingId && !detailReady) {
      setError('The full project details could not be loaded. Close and reopen the project before saving.');
      return;
    }
    if (!draft.category_id) {
      setError('Select a project category before saving.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const payload: RecordLike = {
        ...draft,
        title: String(draft.title ?? '').trim(),
        slug: String(draft.slug ?? '').trim() || slugify(String(draft.title ?? '')),
        key_features: String(draft.key_features ?? '').split(',').map((item) => item.trim()).filter(Boolean),
        display_order: Number(draft.display_order ?? 0),
        category_id: draft.category_id || null,
        completed_on: draft.completed_on || null,
        technologies: selectedTech,
        media: gallery.map((item, index) => ({ ...item, display_order: index })),
      };
      const response = await fetch(editingId ? `/api/admin/projects/${editingId}` : '/api/admin/projects', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Could not save project.');
      setFormOpen(false);
      setNotice(editingId ? 'Project updated.' : 'Project created.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save project.');
    } finally {
      setBusy(false);
    }
  }

  async function toggleFeatured(row: RecordLike) {
    const response = await fetch(`/api/admin/projects/${row.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ featured: !row.featured }),
    });
    const json = await response.json().catch(() => ({}));
    if (response.ok) await load();
    else setError(json.error ?? 'Could not update featured status.');
  }

  async function toggleStatus(row: RecordLike) {
    const next = row.status === 'published' ? 'draft' : 'published';
    const response = await fetch(`/api/admin/projects/${row.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: next }),
    });
    const json = await response.json().catch(() => ({}));
    if (response.ok) await load();
    else setError(json.error ?? 'Could not update publication status.');
  }

  async function remove() {
    if (!deleting) return;
    setBusy(true);
    const response = await fetch(`/api/admin/projects/${deleting.id}`, { method: 'DELETE' });
    const json = await response.json().catch(() => ({}));
    if (response.ok) {
      setDeleting(null);
      setNotice('Project deleted.');
      await load();
    } else {
      setError(json.error ?? 'Could not delete project.');
    }
    setBusy(false);
  }

  async function move(row: RecordLike, direction: -1 | 1) {
    if (search.trim()) return;
    const index = filtered.findIndex((item) => item.id === row.id);
    const other = filtered[index + direction];
    if (!other) return;
    const responses = await Promise.all([
      fetch(`/api/admin/projects/${row.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ display_order: Number(other.display_order ?? 0) }) }),
      fetch(`/api/admin/projects/${other.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ display_order: Number(row.display_order ?? 0) }) }),
    ]);
    if (responses.some((response) => !response.ok)) {
      setError('Could not reorder projects.');
      return;
    }
    await load();
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative max-w-md flex-1">
          <span className="sr-only">Search projects</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-hearth-muted-2" aria-hidden />
          <input className="h-field !pl-10" placeholder="Search projects" value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <button type="button" className="h-btn h-btn-primary h-btn-sm" onClick={() => void open(null)}><Plus className="h-4 w-4" aria-hidden /> New project</button>
      </div>

      {error && <p role="alert" className="mb-4 rounded-hearth-sm border border-hearth-danger/30 bg-hearth-danger/10 px-4 py-3 text-sm text-hearth-danger">{error}</p>}
      {notice && <p role="status" className="mb-4 rounded-hearth-sm border border-hearth-ok/30 bg-hearth-ok/10 px-4 py-3 text-sm text-hearth-ok">{notice}</p>}

      <AdminCard className="overflow-hidden">
        {loading ? <p className="p-8 text-sm text-hearth-muted">Loading projects…</p>
          : filtered.length === 0 ? <div className="p-6"><EmptyAdmin title={search ? 'No matching projects' : 'No projects yet'} description={search ? 'Try a different search term.' : 'Create the first project record to start building the portfolio.'} /></div>
            : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-left text-sm">
                  <thead className="border-b border-hearth-line text-xs text-hearth-muted-2">
                    <tr><th className="px-5 py-3.5 font-medium">Project</th><th className="px-5 py-3.5 font-medium">Category</th><th className="px-5 py-3.5 font-medium">Status</th><th className="px-5 py-3.5 font-medium">Featured</th><th className="px-5 py-3.5 text-right font-medium">Actions</th></tr>
                  </thead>
                  <tbody className="divide-y divide-hearth-line">
                    {filtered.map((row) => (
                      <tr key={String(row.id)} className="hover:bg-hearth-raised/60">
                        <td className="px-5 py-4">
                          <p className="font-medium text-hearth-ink">{String(row.title ?? 'Untitled')}</p>
                          <p className="mt-1 text-xs text-hearth-muted-2">/{String(row.slug ?? '')}</p>
                        </td>
                        <td className="px-5 py-4 text-hearth-muted">{String(categories.find((item) => item.id === row.category_id)?.name ?? '—')}</td>
                        <td className="px-5 py-4"><StatusBadge value={String(row.status ?? 'draft')} /></td>
                        <td className="px-5 py-4"><button type="button" onClick={() => void toggleFeatured(row)} className={`rounded-full border px-2.5 py-1 text-xs ${row.featured ? 'border-hearth-clay/40 bg-hearth-clay/10 text-hearth-clay-2' : 'border-hearth-line text-hearth-muted-2'}`}>{row.featured ? 'Featured' : 'Standard'}</button></td>
                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-1">
                            <button type="button" onClick={() => void move(row, -1)} disabled={Boolean(search.trim())} className="rounded-hearth-sm p-2 text-hearth-muted-2 hover:text-hearth-ink disabled:opacity-30" aria-label={`Move ${String(row.title ?? 'project')} up`}><ArrowUp className="h-3.5 w-3.5" /></button>
                            <button type="button" onClick={() => void move(row, 1)} disabled={Boolean(search.trim())} className="rounded-hearth-sm p-2 text-hearth-muted-2 hover:text-hearth-ink disabled:opacity-30" aria-label={`Move ${String(row.title ?? 'project')} down`}><ArrowDown className="h-3.5 w-3.5" /></button>
                            <button type="button" onClick={() => void toggleStatus(row)} className="rounded-hearth-sm px-2 py-2 text-xs text-hearth-muted hover:text-hearth-ink">{row.status === 'published' ? 'Unpublish' : 'Publish'}</button>
                            <Link href={`/admin/preview/projects/${row.id}`} className="rounded-hearth-sm px-2 py-2 text-xs text-hearth-muted hover:text-hearth-ink">Preview</Link>
                            <button type="button" onClick={() => void open(row)} className="rounded-hearth-sm p-2 text-hearth-muted hover:text-hearth-ink" aria-label={`Edit ${String(row.title ?? 'project')}`}><Pencil className="h-3.5 w-3.5" /></button>
                            {role === 'admin' && <button type="button" onClick={() => setDeleting(row)} className="rounded-hearth-sm p-2 text-hearth-muted-2 hover:text-hearth-danger" aria-label={`Delete ${String(row.title ?? 'project')}`}><Trash2 className="h-3.5 w-3.5" /></button>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
      </AdminCard>

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editingId ? 'Edit project' : 'New project'} wide>
        <AdminForm fields={fields} values={draft} onChange={setDraft} isAdmin={isAdmin} />

        <div className="mt-8 rounded-hearth border border-hearth-line bg-hearth-deep p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-hearth-display text-base text-hearth-ink">Technologies</h3>
              <p className="mt-1 text-xs text-hearth-muted-2">Select the tools used in this project.</p>
            </div>
            <button type="button" className="h-btn h-btn-ghost text-xs" onClick={() => setDraft({ ...draft, slug: slugify(String(draft.title ?? '')) })}>Generate slug</button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {technologies.map((tech) => {
              const active = selectedTech.includes(String(tech.id));
              return (
                <button
                  type="button"
                  key={String(tech.id)}
                  onClick={() => setSelectedTech((prev) => active ? prev.filter((id) => id !== tech.id) : [...prev, String(tech.id)])}
                  className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${active ? 'border-hearth-clay/50 bg-hearth-clay/10 text-hearth-clay-2' : 'border-hearth-line text-hearth-muted hover:text-hearth-ink'}`}
                >
                  {String(tech.name)}
                </button>
              );
            })}
            {technologies.length === 0 && <p className="text-xs text-hearth-muted-2">Add technologies in Categories &amp; tech first.</p>}
          </div>
        </div>

        <div className="mt-5 rounded-hearth border border-hearth-line bg-hearth-deep p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-hearth-display text-base text-hearth-ink">Screenshots &amp; media</h3>
              <p className="mt-1 text-xs text-hearth-muted-2">Upload an image or video from the media library.</p>
            </div>
            <button type="button" className="h-btn h-btn-secondary !px-3 !py-2 text-xs" onClick={() => setPickerOpen(true)}><ImagePlus className="h-3.5 w-3.5" aria-hidden /> Add media</button>
          </div>
          <div className="mt-4 space-y-3">
            {gallery.map((item, index) => (
              <div key={item.id ?? `${item.url}-${index}`} className="flex flex-col gap-3 rounded-hearth-sm border border-hearth-line p-3 sm:flex-row sm:items-center">
                <div className="h-14 w-20 shrink-0 overflow-hidden rounded bg-hearth-deep">
                  {item.media_type === 'image' ? <img src={item.url} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-xs text-hearth-muted-2">Video</div>}
                </div>
                <input className="h-field !py-2 text-xs" aria-label={`Alt text for media ${index + 1}`} placeholder="Alt text" value={item.alt_text} onChange={(event) => setGallery((prev) => prev.map((entry, i) => i === index ? { ...entry, alt_text: event.target.value } : entry))} />
                <input className="h-field !py-2 text-xs" aria-label={`Caption for media ${index + 1}`} placeholder="Caption" value={item.caption} onChange={(event) => setGallery((prev) => prev.map((entry, i) => i === index ? { ...entry, caption: event.target.value } : entry))} />
                <button type="button" className="rounded-hearth-sm p-2 text-hearth-muted-2 hover:text-hearth-ink" onClick={() => setGallery((prev) => prev.map((entry, i) => i === Math.max(0, index - 1) ? { ...entry, display_order: index } : i === index ? { ...entry, display_order: index - 1 } : entry).sort((a, b) => a.display_order - b.display_order))} aria-label="Move media up"><ArrowUp className="h-3.5 w-3.5" /></button>
                <button type="button" className="rounded-hearth-sm p-2 text-hearth-muted-2 hover:text-hearth-ink" onClick={() => setGallery((prev) => prev.map((entry, i) => i === Math.min(prev.length - 1, index + 1) ? { ...entry, display_order: index } : i === index ? { ...entry, display_order: index + 1 } : entry).sort((a, b) => a.display_order - b.display_order))} aria-label="Move media down"><ArrowDown className="h-3.5 w-3.5" /></button>
                <button type="button" className="rounded-hearth-sm p-2 text-hearth-muted-2 hover:text-hearth-danger" onClick={() => setGallery((prev) => prev.filter((_, i) => i !== index))} aria-label="Remove media"><X className="h-3.5 w-3.5" /></button>
              </div>
            ))}
            {gallery.length === 0 && <p className="text-xs text-hearth-muted-2">No gallery items yet.</p>}
          </div>
        </div>

        <div className="mt-8 flex justify-end gap-3 border-t border-hearth-line pt-5">
          <button type="button" className="h-btn h-btn-secondary h-btn-sm" onClick={() => setFormOpen(false)}>Cancel</button>
          <button type="button" className="h-btn h-btn-primary h-btn-sm" disabled={busy} onClick={() => void save()}>{busy ? 'Saving…' : 'Save project'}</button>
        </div>
      </Modal>

      <MediaPicker open={pickerOpen} onClose={() => setPickerOpen(false)} isAdmin={isAdmin} onSelect={(url, bucket) => {
        setGallery((prev) => [...prev, {
          media_type: bucket === 'project-videos' || url.includes('.mp4') || url.includes('.webm') ? 'video' : 'image',
          url, alt_text: '', caption: '', display_order: prev.length,
        }]);
      }} />

      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={() => void remove()} title="Delete project" message={`Delete “${String(deleting?.title ?? 'this project')}” and its media? This cannot be undone.`} busy={busy} />
    </div>
  );
}
