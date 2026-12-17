'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { AdminForm, normalizeFormPayload, type FieldConfig } from './AdminForm';
import { AdminCard, ConfirmDialog, EmptyAdmin, Modal } from './ui';

export type AdminColumnFormat = 'uppercase' | 'yes-no' | 'uppercase-yes-no' | 'confirmed-pending' | 'model-status';

export type AdminColumn = {
  key: string;
  label: string;
  render?: (row: Record<string, unknown>) => ReactNode;
  format?: AdminColumnFormat;
  className?: string;
};

function renderFormattedCell(column: AdminColumn, row: Record<string, unknown>): ReactNode {
  switch (column.format) {
    case 'uppercase':
      return <span className="text-xs text-hearth-muted">{String(row[column.key] ?? '')}</span>;
    case 'yes-no':
      return <span className="text-xs text-hearth-muted">{row[column.key] ? 'Yes' : 'No'}</span>;
    case 'uppercase-yes-no':
      return <span className="text-xs text-hearth-muted">{row[column.key] ? 'Yes' : 'No'}</span>;
    case 'confirmed-pending':
      return <span className="text-xs text-hearth-muted">{row[column.key] ? 'Confirmed' : 'Pending'}</span>;
    case 'model-status':
      return <span className="text-xs text-hearth-muted">{row.model_path || row.model_url ? 'Published' : 'None'}</span>;
    default:
      return String(row[column.key] ?? '—');
  }
}

function toFormValues(row: Record<string, unknown>, fields: FieldConfig[]): Record<string, unknown> {
  return Object.fromEntries(fields.map((field) => {
    const value = row[field.name];
    if (value === null || value === undefined) return [field.name, field.type === 'toggle' ? false : field.type === 'json' ? (field.jsonShape === 'array' ? '[]' : '{}') : ''];
    if (Array.isArray(value)) return [field.name, value.every((item) => typeof item === 'string') ? value.join(', ') : JSON.stringify(value, null, 2)];
    if (typeof value === 'object') return [field.name, JSON.stringify(value, null, 2)];
    return [field.name, value];
  }));
}

export function ResourceManager({
  resource,
  title,
  description,
  columns,
  fields,
  defaults,
  canDelete = true,
  toggle,
  reorder = true,
  newLabel = 'Add new',
  isAdmin = false,
}: {
  resource: string;
  title: string;
  description: string;
  columns: AdminColumn[];
  fields: FieldConfig[];
  defaults: Record<string, unknown>;
  canDelete?: boolean;
  toggle?: { key: string; on: unknown; off: unknown; label: string };
  reorder?: boolean;
  newLabel?: string;
  isAdmin?: boolean;
}) {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [formDraft, setFormDraft] = useState<Record<string, unknown>>({});
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Record<string, unknown> | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/${resource}?limit=500`);
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Could not load records.');
      const data: Record<string, unknown>[] = json.data ?? [];
      data.sort((a, b) => Number(a.display_order ?? 0) - Number(b.display_order ?? 0));
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load records.');
    } finally {
      setLoading(false);
    }
  }, [resource]);

  useEffect(() => { void load(); }, [load]);

  const filtered = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return items;
    return items.filter((item) => columns.some((column) => String(item[column.key] ?? '').toLowerCase().includes(term)));
  }, [items, search, columns]);

  async function save(values: Record<string, unknown>) {
    setSaving(true);
    setError('');
    try {
      const payload = normalizeFormPayload(values, fields);
      const response = await fetch(editing ? `/api/admin/${resource}/${editing.id}` : `/api/admin/${resource}`, {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Could not save record.');
      setFormOpen(false);
      setEditing(null);
      setNotice(editing ? 'Record updated.' : 'Record created.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save record.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(row: Record<string, unknown>) {
    if (!toggle) return;
    const current = row[toggle.key];
    const next = current === toggle.on ? toggle.off : toggle.on;
    try {
      const response = await fetch(`/api/admin/${resource}/${row.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [toggle.key]: next }),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Could not update record.');
      setItems((prev) => prev.map((item) => item.id === row.id ? { ...item, [toggle.key]: next } : item));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update record.');
    }
  }

  async function remove() {
    if (!deleting) return;
    setSaving(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/${resource}/${deleting.id}`, { method: 'DELETE' });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Could not delete record.');
      setDeleting(null);
      setNotice('Record deleted.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete record.');
    } finally {
      setSaving(false);
    }
  }

  async function move(row: Record<string, unknown>, direction: -1 | 1) {
    if (search.trim()) return;
    const index = filtered.findIndex((item) => item.id === row.id);
    const other = filtered[index + direction];
    if (!other) return;
    const orderA = Number(row.display_order ?? index);
    const orderB = Number(other.display_order ?? index + direction);
    try {
      const responses = await Promise.all([
        fetch(`/api/admin/${resource}/${row.id}`, {
          method: 'PATCH', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ display_order: orderB }),
        }),
        fetch(`/api/admin/${resource}/${other.id}`, {
          method: 'PATCH', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ display_order: orderA }),
        }),
      ]);
      if (responses.some((response) => !response.ok)) throw new Error('Reorder failed.');
      await load();
    } catch {
      setError('Could not reorder records.');
    }
  }

  function openNew() {
    setEditing(null);
    setFormDraft(toFormValues(defaults, fields));
    setFormOpen(true);
    setError('');
  }

  function openEdit(row: Record<string, unknown>) {
    setEditing(row);
    setFormDraft(toFormValues(row, fields));
    setFormOpen(true);
    setError('');
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative max-w-md flex-1">
          <span className="sr-only">Search {title}</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-hearth-muted-2" aria-hidden />
          <input className="h-field !pl-10" placeholder={`Search ${title.toLowerCase()}`} value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <button type="button" className="h-btn h-btn-primary h-btn-sm" onClick={openNew}>
          <Plus className="h-4 w-4" aria-hidden /> {newLabel}
        </button>
      </div>

      {error && <p role="alert" className="mb-4 rounded-hearth-sm border border-hearth-danger/30 bg-hearth-danger/10 px-4 py-3 text-sm text-hearth-danger">{error}</p>}
      {notice && <p role="status" className="mb-4 rounded-hearth-sm border border-hearth-ok/30 bg-hearth-ok/10 px-4 py-3 text-sm text-hearth-ok">{notice}</p>}

      <AdminCard className="overflow-hidden">
        {loading ? (
          <p className="p-8 text-sm text-hearth-muted">Loading records…</p>
        ) : filtered.length === 0 ? (
          <div className="p-6"><EmptyAdmin title={search ? 'No matching records' : 'Nothing here yet'} description={search ? 'Try a different search term.' : `${title} will appear here after you add the first record.`} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-hearth-line text-xs text-hearth-muted-2">
                <tr>
                  {columns.map((column) => <th key={column.key} className={`px-5 py-3.5 font-medium ${column.className ?? ''}`}>{column.label}</th>)}
                  <th className="px-5 py-3.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hearth-line">
                {filtered.map((row) => (
                  <tr key={String(row.id)} className="hover:bg-hearth-raised/60">
                    {columns.map((column) => (
                      <td key={column.key} className={`px-5 py-4 align-middle text-hearth-ink-2 ${column.className ?? ''}`}>
                        {column.render ? column.render(row) : renderFormattedCell(column, row)}
                      </td>
                    ))}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        {reorder && (
                          <>
                            <button type="button" onClick={() => void move(row, -1)} disabled={Boolean(search.trim())} className="rounded-hearth-sm p-2 text-hearth-muted-2 hover:bg-hearth-raised/70 hover:text-hearth-ink disabled:opacity-30" aria-label={`Move ${String(row.name ?? row.title ?? 'record')} up`}><ArrowUp className="h-3.5 w-3.5" /></button>
                            <button type="button" onClick={() => void move(row, 1)} disabled={Boolean(search.trim())} className="rounded-hearth-sm p-2 text-hearth-muted-2 hover:bg-hearth-raised/70 hover:text-hearth-ink disabled:opacity-30" aria-label={`Move ${String(row.name ?? row.title ?? 'record')} down`}><ArrowDown className="h-3.5 w-3.5" /></button>
                          </>
                        )}
                        {toggle && (
                          <button type="button" onClick={() => void toggleStatus(row)} className="rounded-hearth-sm px-2 py-2 text-xs text-hearth-muted hover:bg-hearth-raised/70 hover:text-hearth-ink" aria-label={toggle.label}>
                            {row[toggle.key] === toggle.on ? 'Hide' : 'Publish'}
                          </button>
                        )}
                          <button type="button" onClick={() => openEdit(row)} className="rounded-hearth-sm p-2 text-hearth-muted hover:bg-hearth-raised/70 hover:text-hearth-ink" aria-label={`Edit ${String(row.name ?? row.title ?? 'record')}`}><Pencil className="h-3.5 w-3.5" /></button>
                          {canDelete && (
                            <button type="button" onClick={() => setDeleting(row)} className="rounded-hearth-sm p-2 text-hearth-muted-2 hover:bg-hearth-danger/10 hover:text-hearth-danger" aria-label={`Delete ${String(row.name ?? row.title ?? 'record')}`}><Trash2 className="h-3.5 w-3.5" /></button>
                          )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      <Modal open={formOpen} onClose={() => { setFormOpen(false); setError(''); }} title={editing ? `Edit ${title.replace(/s$/, '')}` : newLabel} wide>
        <AdminForm fields={fields} values={formDraft} onChange={setFormDraft} isAdmin={isAdmin} />
        <div className="mt-8 flex justify-end gap-3 border-t border-hearth-line pt-5">
          <button type="button" className="h-btn h-btn-secondary h-btn-sm" onClick={() => setFormOpen(false)}>Cancel</button>
          <button type="button" className="h-btn h-btn-primary h-btn-sm" disabled={saving} onClick={() => void save(formDraft)}>{saving ? 'Saving…' : 'Save record'}</button>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => void remove()}
        title="Delete record"
        message={`Delete “${String(deleting?.title ?? deleting?.name ?? deleting?.full_name ?? 'this record')}”? This action cannot be undone. Associated public media files will also be removed.`}
        busy={saving}
      />
    </div>
  );
}
