'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Plus, X } from 'lucide-react';
import type { ClientConversation } from '@/lib/types';

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString();
}

function statusLabel(value: string): string {
  const spaced = value.replaceAll('_', ' ');
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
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
      <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="h-display-md">Conversations</h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-hearth-muted">
            Private messages with the VEYRA STUDIO team. Start a thread when you have a question or update to share.
          </p>
        </div>
        <button
          type="button"
          className={showForm ? 'h-btn h-btn-secondary shrink-0' : 'h-btn h-btn-primary shrink-0'}
          onClick={() => setShowForm((open) => !open)}
        >
          {showForm ? <X className="h-4 w-4" aria-hidden /> : <Plus className="h-4 w-4" aria-hidden />}
          {showForm ? 'Cancel' : 'New conversation'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={(event) => void create(event)} className="h-card mb-8 space-y-5 p-6 md:p-7">
          <div>
            <label htmlFor="subject" className="h-label mb-2 block">
              Subject
            </label>
            <input
              id="subject"
              className="h-field"
              required
              minLength={3}
              maxLength={200}
              placeholder="What is this about?"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="body" className="h-label mb-2 block">
              Message
            </label>
            <textarea
              id="body"
              className="h-field min-h-[140px] resize-y"
              required
              maxLength={8000}
              placeholder="Write your message to the studio."
              value={body}
              onChange={(event) => setBody(event.target.value)}
            />
          </div>
          <div className="flex justify-end">
            <button type="submit" className="h-btn h-btn-primary" disabled={busy}>
              {busy ? 'Sending…' : 'Start conversation'}
            </button>
          </div>
        </form>
      )}

      {error && (
        <p role="alert" className="h-message h-message-danger mb-6">
          {error}
        </p>
      )}

      {items.length === 0 ? (
        <div className="h-card h-grain p-8 md:p-12">
          <h2 className="font-hearth-display text-2xl text-hearth-ink">No conversations yet</h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-hearth-muted">
            Start a thread when you are ready. Messages stay private between you and the studio team.
          </p>
          {!showForm && (
            <button type="button" className="h-btn h-btn-primary mt-6" onClick={() => setShowForm(true)}>
              <Plus className="h-4 w-4" aria-hidden />
              New conversation
            </button>
          )}
        </div>
      ) : (
        <ul className="h-card divide-y divide-hearth-line overflow-hidden">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={`/client/conversations/${item.id}`}
                className="group flex flex-wrap items-center justify-between gap-4 px-5 py-5 transition-colors duration-160 hover:bg-hearth-surface md:px-6"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-hearth-ink transition-colors group-hover:text-hearth-clay-2">
                    {item.subject}
                  </p>
                  <p className="mt-1.5 text-xs text-hearth-muted-2">Updated {formatDate(item.updated_at) || 'recently'}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="h-tag">{statusLabel(item.status)}</span>
                  <ArrowRight
                    className="h-4 w-4 text-hearth-clay transition-transform duration-160 group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
