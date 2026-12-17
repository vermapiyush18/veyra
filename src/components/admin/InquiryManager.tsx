'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Eye, Paperclip, Pencil, Search, Trash2 } from 'lucide-react';
import { formatStatusLabel } from '@/lib/admin-format';
import { displayInquiryService, requestTypeLabel } from '@/lib/inquiry-services';
import { formatBytes, safeExternalUrl } from '@/lib/utils';
import { AdminCard, ConfirmDialog, EmptyAdmin, Modal, StatusBadge } from './ui';

type Inquiry = Record<string, unknown>;
type Note = Record<string, unknown>;
type InquiryAttachment = {
  id: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
  url: string | null;
};

const STATUSES = ['new', 'contacted', 'in_progress', 'completed', 'archived'];
const PRIORITIES = ['low', 'normal', 'high', 'urgent'];

function text(value: unknown): string {
  return value === null || value === undefined ? '' : String(value);
}

function ServiceCell({ inquiry }: { inquiry: Inquiry }) {
  const display = displayInquiryService(text(inquiry.service), text(inquiry.custom_requirement));
  return (
    <>
      <p>{display.service}</p>
      {display.detail && (
        <p className="mt-1 max-w-[240px] truncate text-xs text-hearth-muted-2" title={display.detail}>{display.detail}</p>
      )}
    </>
  );
}

export function InquiryManager({ role, initialInquiryId }: { role: string; initialInquiryId?: string }) {
  const [items, setItems] = useState<Inquiry[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [selected, setSelected] = useState<Inquiry | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [attachments, setAttachments] = useState<InquiryAttachment[]>([]);
  const [attachmentsError, setAttachmentsError] = useState('');
  const [noteText, setNoteText] = useState('');
  const [editingNote, setEditingNote] = useState<{ id: string; note: string } | null>(null);
  const [deleting, setDeleting] = useState<Inquiry | null>(null);
  const [deletingNoteId, setDeletingNoteId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const openedInitialInquiry = useRef(false);

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/inquiries?limit=500');
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Could not load inquiries.');
      setItems(json.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load inquiries.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadAttachments = useCallback(async (inquiryId: string) => {
    setAttachments([]);
    setAttachmentsError('');
    try {
      const response = await fetch(`/api/admin/inquiries/${inquiryId}/attachments`, { cache: 'no-store' });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Could not load attachments.');
      setAttachments(json.data ?? []);
    } catch (err) {
      setAttachmentsError(err instanceof Error ? err.message : 'Could not load attachments.');
    }
  }, []);

  const open = useCallback(async (row: Inquiry) => {
    setSelected(row);
    setNoteText('');
    setEditingNote(null);
    setDeletingNoteId(null);
    setNotes([]);
    setError('');
    void loadAttachments(text(row.id));
    try {
      const response = await fetch(`/api/admin/notes?inquiry_id=${row.id}`);
      const json = await response.json();
      setNotes(response.ok ? json.data ?? [] : []);
    } catch (err) {
      setNotes([]);
      setError(err instanceof Error ? err.message : 'Could not load notes.');
    }
  }, [loadAttachments]);

  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    if (loading || openedInitialInquiry.current || !initialInquiryId) return;
    const target = items.find((item) => item.id === initialInquiryId);
    if (!target) return;
    openedInitialInquiry.current = true;
    void open(target);
  }, [loading, items, initialInquiryId, open]);

  const selectedServiceDisplay = selected
    ? displayInquiryService(text(selected.service), text(selected.custom_requirement))
    : null;
  const selectedRequestType = selected ? requestTypeLabel(text(selected.source), text(selected.service)) : '';
  const referenceUrl = selected ? safeExternalUrl(text(selected.reference_url)) : null;

  const filtered = useMemo(() => {
    const term = search.toLowerCase().trim();
    return items.filter((item) => {
      const matchesStatus = status === 'all' || item.status === status;
      const matchesPriority = priority === 'all' || (item.priority ?? 'normal') === priority;
      const serviceDisplay = displayInquiryService(text(item.service), text(item.custom_requirement));
      const haystack = `${text(item.full_name)} ${text(item.email)} ${text(item.company)} ${serviceDisplay.service} ${serviceDisplay.detail} ${requestTypeLabel(text(item.source), text(item.service))} ${text(item.project_description)}`.toLowerCase();
      return matchesStatus && matchesPriority && (!term || haystack.includes(term));
    });
  }, [items, search, status, priority]);

  async function updateStatus(next: string) {
    if (!selected) return;
    setBusy(true);
    const response = await fetch(`/api/admin/inquiries/${selected.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: next }),
    });
    if (response.ok) {
      setSelected({ ...selected, status: next });
      await load();
    } else setError('Could not update status.');
    setBusy(false);
  }

  async function updatePriority(next: string) {
    if (!selected) return;
    setBusy(true);
    const response = await fetch(`/api/admin/inquiries/${selected.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ priority: next }),
    });
    if (response.ok) {
      setSelected({ ...selected, priority: next });
      await load();
    } else setError('Could not update priority.');
    setBusy(false);
  }

  async function addNote() {
    if (!selected || !noteText.trim()) return;
    setBusy(true);
    const response = await fetch('/api/admin/notes', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inquiry_id: selected.id, note: noteText.trim() }),
    });
    if (response.ok) {
      const json = await response.json();
      setNotes((prev) => [json.data, ...prev]);
      setNoteText('');
    } else setError('Could not add note.');
    setBusy(false);
  }

  async function saveNote() {
    if (!editingNote || !editingNote.note.trim()) return;
    setBusy(true);
    const response = await fetch(`/api/admin/notes/${editingNote.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ note: editingNote.note.trim() }),
    });
    if (response.ok) {
      const json = await response.json();
      setNotes((prev) => prev.map((item) => text(item.id) === editingNote.id ? json.data : item));
      setEditingNote(null);
    } else setError('Could not update note.');
    setBusy(false);
  }

  async function removeNote() {
    if (!deletingNoteId) return;
    setBusy(true);
    const response = await fetch(`/api/admin/notes/${deletingNoteId}`, { method: 'DELETE' });
    if (response.ok) {
      setNotes((prev) => prev.filter((item) => text(item.id) !== deletingNoteId));
      setDeletingNoteId(null);
    } else setError('Could not delete note.');
    setBusy(false);
  }

  async function remove() {
    if (!deleting) return;
    setBusy(true);
    const response = await fetch(`/api/admin/inquiries/${deleting.id}`, { method: 'DELETE' });
    if (response.ok) {
      setDeleting(null);
      await load();
    } else setError('Could not delete inquiry.');
    setBusy(false);
  }

  async function exportCsv() {
    try {
      const response = await fetch('/api/admin/inquiries/export', { cache: 'no-store' });
      if (!response.ok) throw new Error('Could not export inquiries.');
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `veyra-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not export inquiries.');
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <label className="relative max-w-sm flex-1">
          <span className="sr-only">Search inquiries</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-hearth-muted-2" aria-hidden />
          <input className="h-field !pl-10" placeholder="Search inquiries" value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <select className="h-field sm:w-52" aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="all">All statuses</option>
          {STATUSES.map((item) => <option key={item} value={item}>{formatStatusLabel(item)}</option>)}
        </select>
        <select className="h-field sm:w-44" aria-label="Filter by priority" value={priority} onChange={(event) => setPriority(event.target.value)}>
          <option value="all">All priorities</option>
          {PRIORITIES.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <button type="button" className="h-btn h-btn-secondary h-btn-sm" onClick={() => void exportCsv()} disabled={items.length === 0}>
          <Download className="h-3.5 w-3.5" aria-hidden /> Export all CSV</button>
      </div>

      {error && <p role="alert" className="mb-4 rounded-hearth-sm border border-hearth-danger/30 bg-hearth-danger/10 px-4 py-3 text-sm text-hearth-danger">{error}</p>}

      <AdminCard className="overflow-hidden">
        {loading ? <p className="p-8 text-sm text-hearth-muted">Loading inquiries…</p>
          : filtered.length === 0 ? <div className="p-6"><EmptyAdmin title="No inquiries found" description="Project inquiries will appear here when visitors submit the contact form." /></div> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-sm">
              <thead className="border-b border-hearth-line text-xs text-hearth-muted-2">
                <tr><th className="px-5 py-3.5 font-medium">Contact</th><th className="px-5 py-3.5 font-medium">Request type</th><th className="px-5 py-3.5 font-medium">Service</th><th className="px-5 py-3.5 font-medium">Budget</th><th className="px-5 py-3.5 font-medium">Priority</th><th className="px-5 py-3.5 font-medium">Status</th><th className="px-5 py-3.5 font-medium">Received</th><th className="px-5 py-3.5 text-right font-medium">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-hearth-line">
                {filtered.map((item) => (
                  <tr key={text(item.id)} className="hover:bg-hearth-raised/60">
                    <td className="px-5 py-4"><p className="text-hearth-ink">{text(item.full_name)}</p><p className="mt-1 text-xs text-hearth-muted-2">{text(item.email)}</p></td>
                    <td className="px-5 py-4 text-hearth-muted">{requestTypeLabel(text(item.source), text(item.service))}</td>
                    <td className="px-5 py-4 text-hearth-muted"><ServiceCell inquiry={item} /></td>
                    <td className="px-5 py-4 text-hearth-muted">{text(item.budget) || '—'}</td>
                    <td className="px-5 py-4"><span className={`text-xs ${text(item.priority ?? 'normal') === 'urgent' ? 'text-hearth-danger' : 'text-hearth-muted'}`}>{text(item.priority ?? 'normal')}</span></td>
                    <td className="px-5 py-4"><StatusBadge value={text(item.status)} /></td>
                    <td className="px-5 py-4 text-xs text-hearth-muted-2">{text(item.created_at).slice(0, 10)}</td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">
                        <button type="button" onClick={() => void open(item)} className="rounded-hearth-sm p-2 text-hearth-muted hover:text-hearth-ink" aria-label="View inquiry"><Eye className="h-3.5 w-3.5" /></button>
                        {role === 'admin' && <button type="button" onClick={() => setDeleting(item)} className="rounded-hearth-sm p-2 text-hearth-muted-2 hover:text-hearth-danger" aria-label="Delete inquiry"><Trash2 className="h-3.5 w-3.5" /></button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selectedRequestType || 'Inquiry'} wide>
        {selected && (
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-5 text-sm">
              <div className="grid gap-4 sm:grid-cols-2">
                <div><p className="h-label">Name</p><p className="text-hearth-ink-2">{text(selected.full_name)}</p></div>
                <div><p className="h-label">Email</p><a className="break-all text-hearth-clay-2" href={`mailto:${text(selected.email)}`}>{text(selected.email)}</a></div>
                <div><p className="h-label">Request type</p><p className="text-hearth-ink-2">{selectedRequestType}</p></div>
                <div><p className="h-label">Service</p><p className="text-hearth-ink-2">{selectedServiceDisplay?.service ?? '—'}</p></div>
                {selectedServiceDisplay?.detail && (
                  <div className="sm:col-span-2">
                    <p className="h-label">Custom requirement</p>
                    <p className="whitespace-pre-wrap leading-relaxed text-hearth-ink-2">{selectedServiceDisplay.detail}</p>
                  </div>
                )}
                <div><p className="h-label">Phone</p><p className="text-hearth-ink-2">{text(selected.phone) || '—'}</p></div>
                <div><p className="h-label">Company</p><p className="text-hearth-ink-2">{text(selected.company) || '—'}</p></div>
                <div><p className="h-label">Budget</p><p className="text-hearth-ink-2">{text(selected.budget) || '—'}</p></div>
                <div><p className="h-label">Timeline</p><p className="text-hearth-ink-2">{text(selected.timeline) || '—'}</p></div>
              </div>
              <div><p className="h-label">Description</p><p className="whitespace-pre-wrap leading-relaxed text-hearth-ink-2">{text(selected.project_description)}</p></div>
              {text(selected.additional_message) && <div><p className="h-label">Additional message</p><p className="whitespace-pre-wrap leading-relaxed text-hearth-ink-2">{text(selected.additional_message)}</p></div>}
              {referenceUrl && <div><p className="h-label">Reference URL</p><a href={referenceUrl} target="_blank" rel="noopener noreferrer" className="break-all text-hearth-clay-2">{referenceUrl}</a></div>}
              <div>
                <p className="h-label">Attachments</p>
                {attachmentsError ? (
                  <p role="alert" className="rounded-hearth-sm border border-hearth-danger/30 bg-hearth-danger/10 px-3 py-2 text-xs text-hearth-danger">{attachmentsError}</p>
                ) : attachments.length === 0 ? (
                  <p className="text-xs text-hearth-muted-2">No files uploaded.</p>
                ) : (
                  <ul className="space-y-2">
                    {attachments.map((attachment) => (
                      <li key={attachment.id} className="flex items-center justify-between gap-3 rounded-hearth-sm border border-hearth-line bg-hearth-deep px-3 py-2 text-xs text-hearth-ink-2">
                        <span className="flex min-w-0 items-center gap-2">
                          <Paperclip className="h-3.5 w-3.5 shrink-0 text-hearth-muted-2" aria-hidden />
                          <span className="truncate" title={attachment.file_name}>{attachment.file_name}</span>
                          <span className="shrink-0 text-hearth-muted-2">{formatBytes(attachment.size_bytes)}</span>
                        </span>
                        {attachment.url ? (
                          <a href={attachment.url} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1 text-hearth-clay-2 hover:text-hearth-ink" aria-label={`Download ${attachment.file_name}`}>
                            <Download className="h-3.5 w-3.5" aria-hidden /> Download
                          </a>
                        ) : (
                          <span className="shrink-0 text-hearth-muted-2">Link unavailable</span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="space-y-5 border-t border-hearth-line pt-6 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
              <div>
                <label htmlFor="inquiry-status" className="h-label">Status</label>
                <select id="inquiry-status" className="h-field" value={text(selected.status)} disabled={busy} onChange={(event) => void updateStatus(event.target.value)}>
                  {STATUSES.map((item) => <option key={item} value={item}>{formatStatusLabel(item)}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="inquiry-priority" className="h-label">Priority</label>
                <select id="inquiry-priority" className="h-field" value={text(selected.priority ?? 'normal')} disabled={busy} onChange={(event) => void updatePriority(event.target.value)}>
                  {PRIORITIES.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </div>
              <div>
                <p className="h-label">Internal notes</p>
                <div className="space-y-2">
                  {notes.map((note) => (
                    <div key={text(note.id)} className="rounded-hearth-sm border border-hearth-line bg-hearth-deep p-3 text-xs text-hearth-ink-2">
                      {editingNote?.id === text(note.id) ? (
                        <>
                          <textarea className="h-field resize-y" rows={3} value={editingNote.note} disabled={busy} onChange={(event) => setEditingNote({ ...editingNote, note: event.target.value })} aria-label="Edit internal note" />
                          <div className="mt-2 flex gap-2">
                            <button type="button" className="h-btn h-btn-secondary !py-1.5 text-xs" disabled={busy || !editingNote.note.trim()} onClick={() => void saveNote()}>Save</button>
                            <button type="button" className="rounded-hearth-sm px-2 text-xs text-hearth-muted hover:text-hearth-ink" disabled={busy} onClick={() => setEditingNote(null)}>Cancel</button>
                          </div>
                        </>
                      ) : (
                        <>
                          <p className="whitespace-pre-wrap">{text(note.note)}</p>
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <p className="text-hearth-muted-2">{text(note.created_at).slice(0, 16).replace('T', ' ')}</p>
                            {role === 'admin' && (
                              <div className="flex gap-1">
                                <button type="button" disabled={busy} onClick={() => setEditingNote({ id: text(note.id), note: text(note.note) })} className="rounded-hearth-sm p-1.5 text-hearth-muted-2 hover:text-hearth-ink" aria-label="Edit note"><Pencil className="h-3 w-3" /></button>
                                <button type="button" disabled={busy} onClick={() => setDeletingNoteId(text(note.id))} className="rounded-hearth-sm p-1.5 text-hearth-muted-2 hover:text-hearth-danger" aria-label="Delete note"><Trash2 className="h-3 w-3" /></button>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                  {notes.length === 0 && <p className="text-xs text-hearth-muted-2">No notes yet.</p>}
                </div>
                <textarea className="h-field mt-3 resize-y" rows={3} placeholder="Add an internal note" value={noteText} onChange={(event) => setNoteText(event.target.value)} aria-label="Internal note" />
                <button type="button" className="h-btn h-btn-secondary mt-3 w-full !py-2 text-xs" disabled={busy || !noteText.trim()} onClick={() => void addNote()}>Add note</button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={() => void remove()} title="Delete inquiry" message="Delete this inquiry permanently? This removes its internal notes too." busy={busy} />
      <ConfirmDialog open={Boolean(deletingNoteId)} onClose={() => setDeletingNoteId(null)} onConfirm={() => void removeNote()} title="Delete note" message="Delete this internal note permanently?" busy={busy} />
    </div>
  );
}
