'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Plus } from 'lucide-react';
import type { ClientConversation } from '@/lib/types';

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString();
}

export function ClientConversations() {
  const [items, setItems] = useState<ClientConversation[]>([]);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/client/conversations', { cache: 'no-store' });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Could not load conversations.');
      setItems(json.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load conversations.');
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 30000);
    return () => window.clearInterval(timer);
  }, [load]);

  async function create(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/client/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, body }),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Could not start the conversation.');
      setSubject('');
      setBody('');
      setShowForm(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start the conversation.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="eyebrow mb-4">Client workspace</p>
          <h1 className="font-display text-4xl text-white md:text-5xl">Conversations</h1>
          <p className="mt-3 text-sm text-chrome-400">Private messages with the VEYRA STUDIO team.</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setShowForm((open) => !open)}>
          <Plus className="h-4 w-4" aria-hidden /> {showForm ? 'Cancel' : 'New conversation'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={(event) => void create(event)} className="surface-card mb-8 space-y-5 p-6">
          <div>
            <label htmlFor="subject" className="field-label">Subject</label>
            <input id="subject" className="field" required minLength={3} maxLength={200} value={subject} onChange={(event) => setSubject(event.target.value)} />
          </div>
          <div>
            <label htmlFor="body" className="field-label">Message</label>
            <textarea id="body" className="field min-h-[140px] resize-y" required maxLength={8000} value={body} onChange={(event) => setBody(event.target.value)} />
          </div>
          <button type="submit" className="btn-primary" disabled={busy}>{busy ? 'Sending…' : 'Start conversation'}</button>
        </form>
      )}

      {error && <p role="alert" className="mb-6 rounded-lg border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}

      <div className="surface-card divide-y divide-white/[0.06]">
        {items.length === 0 && <p className="p-6 text-sm text-chrome-500">No conversations yet. Start one when you are ready.</p>}
        {items.map((item) => (
          <Link key={item.id} href={`/client/conversations/${item.id}`} className="flex flex-wrap items-center justify-between gap-4 p-5 transition-colors hover:bg-white/[0.02]">
            <div>
              <p className="text-chrome-100">{item.subject}</p>
              <p className="mt-1 text-xs text-chrome-500">Updated {formatDate(item.updated_at)}</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs uppercase tracking-[0.14em] text-chrome-500">{item.status.replaceAll('_', ' ')}</span>
              <ArrowRight className="h-4 w-4 text-electric-300" aria-hidden />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
