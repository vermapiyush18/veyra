'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, Send, ShieldAlert } from 'lucide-react';
import { AdminCard, EmptyAdmin } from './ui';
import type { ClientConversation, ConversationMessage } from '@/lib/types';

type AttachmentView = { id: string; file_name: string; url: string | null };
type MessageView = ConversationMessage & { attachments: AttachmentView[] };
const STATUSES = ['open', 'waiting_on_client', 'waiting_on_studio', 'closed'] as const;

export function ConversationManager({ initialConversationId, initialAttachmentId }: {
  initialConversationId?: string;
  initialAttachmentId?: string;
}) {
  const [items, setItems] = useState<ClientConversation[]>([]);
  const [activeId, setActiveId] = useState('');
  const [messages, setMessages] = useState<MessageView[]>([]);
  const [body, setBody] = useState('');
  const [internal, setInternal] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const initialConversationRef = useRef(initialConversationId);

  const loadList = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/conversations', { cache: 'no-store' });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Could not load conversations.');
      const loaded: ClientConversation[] = json.data ?? [];
      setItems(loaded);
      setActiveId((current) => {
        const target = initialConversationRef.current;
        if (target && loaded.some((item) => item.id === target)) {
          initialConversationRef.current = undefined;
          return target;
        }
        return current || (loaded[0]?.id ?? '');
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load conversations.');
    }
  }, []);

  const loadMessages = useCallback(async () => {
    if (!activeId) return;
    try {
      const response = await fetch(`/api/admin/conversations/${activeId}/messages`, { cache: 'no-store' });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Could not load messages.');
      setMessages(json.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load messages.');
    }
  }, [activeId]);

  useEffect(() => {
    void loadList();
    const timer = window.setInterval(() => void loadList(), 30000);
    return () => window.clearInterval(timer);
  }, [loadList]);

  useEffect(() => {
    void loadMessages();
    const timer = window.setInterval(() => void loadMessages(), 15000);
    return () => window.clearInterval(timer);
  }, [loadMessages]);

  useEffect(() => {
    const container = bottomRef.current?.parentElement;
    if (!container) return;
    const nearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 160;
    if (!nearBottom) return;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    bottomRef.current?.scrollIntoView({ behavior, block: 'end' });
  }, [messages.length]);

  useEffect(() => {
    if (!initialAttachmentId || messages.length === 0) return;
    document.getElementById(`admin-attachment-${initialAttachmentId}`)?.scrollIntoView({ block: 'center' });
  }, [initialAttachmentId, messages.length]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (!activeId || !body.trim()) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/conversations/${activeId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body, is_internal: internal }),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Could not send the message.');
      setBody('');
      await Promise.all([loadMessages(), loadList()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send the message.');
    } finally {
      setBusy(false);
    }
  }

  async function updateStatus(status: string) {
    if (!activeId) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/conversations/${activeId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error('Could not update the conversation.');
      await loadList();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the conversation.');
    } finally {
      setBusy(false);
    }
  }

  const active = items.find((item) => item.id === activeId) ?? null;

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      {error && <p role="alert" className="lg:col-span-2 rounded-lg border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}
      <AdminCard className="h-fit overflow-hidden">
        <div className="border-b border-[color:var(--line)] px-4 py-3 text-[0.65rem] uppercase tracking-[0.14em] text-mercury-500">Threads</div>
        {items.length === 0 ? <div className="p-4"><EmptyAdmin title="No conversations" description="Client threads will appear here." /></div> : (
          <div className="divide-y divide-white/[0.05]">
            {items.map((item) => (
              <button key={item.id} type="button" onClick={() => setActiveId(item.id)} className={`w-full px-4 py-4 text-left transition-colors ${item.id === activeId ? 'bg-bone/[0.04]' : 'hover:bg-white/[0.02]'}`}>
                <p className="truncate text-sm text-bone">{item.subject}</p>
                <p className="mt-1 truncate text-xs text-mercury-500">{item.client_email ?? item.client_name ?? item.client_user_id}</p>
              </button>
            ))}
          </div>
        )}
      </AdminCard>

      <AdminCard className="p-5 md:p-6">
        {!active ? <EmptyAdmin title="Select a conversation" description="Choose a thread to review and reply privately." /> : (
          <>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-[color:var(--line)] pb-5">
              <div>
                <p className="field-label">Conversation</p>
                <p className="mt-1 text-lg text-bone">{active.subject}</p>
              </div>
              <select className="field !w-auto !py-2 text-xs" value={active.status} disabled={busy} onChange={(event) => void updateStatus(event.target.value)} aria-label="Conversation status">
                {STATUSES.map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}
              </select>
            </div>

            <div className="mb-5 max-h-[50vh] min-h-[280px] space-y-4 overflow-y-auto pr-1">
              {messages.map((message) => (
                <article key={message.id} className={`rounded-xl border p-4 ${message.is_internal ? 'border-amber-400/20 bg-amber-400/[0.06]' : 'border-[color:var(--line)] bg-ink-900/70'}`}>
                  <div className="mb-2 flex items-center justify-between gap-4 text-[0.65rem] uppercase tracking-[0.12em] text-mercury-500">
                    <span className={message.is_internal ? 'text-amber-200' : ''}>{message.is_internal ? 'Internal note' : 'Message'}</span>
                    <span>{new Date(message.created_at).toLocaleString()}</span>
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-mercury-200">{message.body}</p>
                   {message.attachments.map((attachment) => (
                     attachment.url ? (
                       <a
                         key={attachment.id}
                         id={`admin-attachment-${attachment.id}`}
                         href={attachment.url}
                         target="_blank"
                         rel="noopener noreferrer"
                         className={`mt-2 inline-block rounded px-1 text-xs text-ember-300 hover:text-bone ${attachment.id === initialAttachmentId ? 'ring-2 ring-ember-400/60' : ''}`}
                       >
                         {attachment.file_name}
                       </a>
                     ) : (
                       <span key={attachment.id} id={`admin-attachment-${attachment.id}`} className={`mt-2 inline-block rounded px-1 text-xs text-mercury-500 ${attachment.id === initialAttachmentId ? 'ring-2 ring-ember-400/60' : ''}`}>{attachment.file_name} (link unavailable)</span>
                     )
                   ))}
                </article>
              ))}
              <div ref={bottomRef} />
            </div>

            <form onSubmit={(event) => void send(event)} className="space-y-4 border-t border-[color:var(--line)] pt-5">
              <label htmlFor="admin-message" className="field-label">Reply</label>
              <textarea id="admin-message" className="field min-h-[110px] resize-y" maxLength={8000} required value={body} onChange={(event) => setBody(event.target.value)} />
              <div className="flex flex-wrap items-center justify-between gap-4">
                <label className={`inline-flex cursor-pointer items-center gap-2 text-xs ${internal ? 'text-amber-200' : 'text-ash'}`}>
                  <input type="checkbox" checked={internal} onChange={(event) => setInternal(event.target.checked)} className="h-4 w-4 rounded border-[color:var(--line-strong)] bg-ink-900" />
                  <ShieldAlert className="h-3.5 w-3.5" aria-hidden /> Internal note only
                </label>
                <button type="submit" className="btn-primary" disabled={busy || !body.trim()}>
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}
                  {internal ? 'Save note' : 'Send reply'}
                </button>
              </div>
            </form>
          </>
        )}
      </AdminCard>
    </div>
  );
}
