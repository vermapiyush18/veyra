'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2, Paperclip, Send } from 'lucide-react';
import type { ClientAttachment, ClientConversation, ConversationMessage } from '@/lib/types';

type AttachmentView = ClientAttachment & { url: string | null };
type MessageView = ConversationMessage & { attachments: AttachmentView[] };

function statusLabel(value: string): string {
  const spaced = value.replaceAll('_', ' ');
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

export function ConversationThread({ id }: { id: string }) {
  const [conversation, setConversation] = useState<ClientConversation | null>(null);
  const [messages, setMessages] = useState<MessageView[]>([]);
  const [body, setBody] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const load = useCallback(async () => {
    try {
      const [conversationResponse, messagesResponse] = await Promise.all([
        fetch(`/api/client/conversations/${id}`, { cache: 'no-store' }),
        fetch(`/api/client/conversations/${id}/messages`, { cache: 'no-store' }),
      ]);
      const conversationJson = await conversationResponse.json();
      const messagesJson = await messagesResponse.json();
      if (!conversationResponse.ok) throw new Error(conversationJson.error ?? 'Could not load the conversation.');
      if (!messagesResponse.ok) throw new Error(messagesJson.error ?? 'Could not load messages.');
      setConversation(conversationJson.data ?? null);
      const loaded = (messagesJson.data ?? []) as MessageView[];
      setMessages(loaded);
      if (loaded.some((message) => !message.read_at)) {
        void fetch(`/api/client/conversations/${id}/read`, { method: 'POST', cache: 'no-store' }).catch(() => undefined);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the conversation.');
    }
  }, [id]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 15000);
    return () => window.clearInterval(timer);
  }, [load]);

  useEffect(() => {
    const container = bottomRef.current?.parentElement;
    if (!container) return;
    const nearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 160;
    if (!nearBottom) return;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    bottomRef.current?.scrollIntoView({ behavior, block: 'end' });
  }, [messages.length]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (!body.trim()) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/client/conversations/${id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body }),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Could not send the message.');
      if (file && json.data?.id) {
        const upload = new FormData();
        upload.set('message_id', String(json.data.id));
        upload.set('file', file);
        const uploadResponse = await fetch(`/api/client/conversations/${id}/attachments`, { method: 'POST', body: upload });
        if (!uploadResponse.ok) {
          const uploadJson: { error?: string } = await uploadResponse.json();
          throw new Error(uploadJson.error ?? 'The message was sent, but the file could not be attached.');
        }
        setFile(null);
      }
      setBody('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send the message.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <Link href="/client/conversations" className="h-link mb-7 inline-flex items-center gap-2 text-xs">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> All conversations
      </Link>
      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="h-display-sm break-words">{conversation?.subject ?? 'Loading…'}</h1>
          {conversation && <span className="h-tag">{statusLabel(conversation.status)}</span>}
        </div>
        <p className="mt-3 text-sm leading-relaxed text-hearth-muted">Messages in this thread stay private between you and the studio.</p>
      </div>

      {error && (
        <p role="alert" className="h-message h-message-danger mb-6">
          {error}
        </p>
      )}

      <div className="h-card mb-6 max-h-[55vh] min-h-[300px] space-y-4 overflow-y-auto p-5 md:p-7">
        {messages.length === 0 && (
          <p className="text-sm text-hearth-muted">No messages yet. Write the first one below.</p>
        )}
        {messages.map((message) => (
          <article key={message.id} className="rounded-hearth-sm border border-hearth-line bg-hearth-deep p-4 md:p-5">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-[0.78rem] text-hearth-muted-2">
              <span>Message</span>
              <span>{new Date(message.created_at).toLocaleString()}</span>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-hearth-ink-2">{message.body}</p>
            {message.attachments.map((attachment) =>
              attachment.url ? (
                <a
                  key={attachment.id}
                  href={attachment.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-link mt-3 inline-flex items-center gap-2 text-xs"
                >
                  <Paperclip className="h-3.5 w-3.5" aria-hidden /> {attachment.file_name}
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ) : (
                <span key={attachment.id} className="mt-3 inline-flex items-center gap-2 text-xs text-hearth-muted-2">
                  <Paperclip className="h-3.5 w-3.5" aria-hidden /> {attachment.file_name} (link unavailable)
                </span>
              ),
            )}
          </article>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={(event) => void send(event)} className="h-card space-y-4 p-5 md:p-6">
        <div>
          <label htmlFor="message" className="h-label mb-2 block">
            Reply
          </label>
          <textarea
            id="message"
            className="h-field min-h-[120px] resize-y"
            maxLength={8000}
            required
            placeholder="Write a reply…"
            value={body}
            onChange={(event) => setBody(event.target.value)}
          />
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-hearth-muted transition-colors hover:text-hearth-ink">
            <Paperclip className="h-3.5 w-3.5" aria-hidden />
            {file ? file.name : 'Attach a file'}
            <input
              type="file"
              className="sr-only"
              accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.csv"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            />
          </label>
          <button type="submit" className="h-btn h-btn-primary shrink-0" disabled={busy || !body.trim()}>
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <Send className="h-4 w-4" aria-hidden />
            )}
            Send reply
          </button>
        </div>
      </form>
    </div>
  );
}
