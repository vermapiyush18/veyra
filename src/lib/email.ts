import 'server-only';
import { truncate } from '@/lib/utils';

export type EmailConfig = {
  configured: boolean;
  reason: 'ready' | 'missing' | 'invalid';
  apiKey: string;
  to: string;
  from: string;
};

export type InquiryNotificationData = {
  inquiryId: string;
  fullName: string;
  email: string;
  service: string;
  customRequirement?: string | null;
  requestType: string;
  privacyConsentAccepted: boolean;
  description: string;
  submittedAt: string;
};

export type ConversationNotificationData = {
  conversationId: string;
  messageId: string;
  clientName: string;
  clientEmail: string | null;
  subject: string;
  preview: string;
  sentAt: string;
  isReply: boolean;
};

export type AttachmentNotificationData = {
  conversationId: string;
  attachmentId: string;
  clientName: string;
  clientEmail: string | null;
  subject: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  sentAt: string;
};

export type InquiryAttachmentNotificationData = {
  inquiryId: string;
  attachmentId: string;
  clientName: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  sentAt: string;
};

export type DataRequestNotificationData = {
  requestId: string;
  email: string;
  requestType: string;
  details: string;
  reference: string;
  submittedAt: string;
};

export type OwnerNotificationEvent =
  | { type: 'inquiry'; id: string; data: InquiryNotificationData }
  | { type: 'data_request'; id: string; data: DataRequestNotificationData }
  | { type: 'conversation_message'; id: string; data: ConversationNotificationData }
  | { type: 'attachment'; id: string; data: AttachmentNotificationData }
  | { type: 'inquiry_attachment'; id: string; data: InquiryAttachmentNotificationData };

export type OwnerNotificationContent = {
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
};

export type NotificationStatus = 'sent' | 'duplicate' | 'unconfigured' | 'invalid-config' | 'failed';

export type NotificationResult = {
  status: NotificationStatus;
};

type EmailEnv = {
  [key: string]: string | undefined;
  RESEND_API_KEY?: string;
  INQUIRY_TO_EMAIL?: string;
  INQUIRY_FROM_EMAIL?: string;
};

type SendOptions = {
  siteUrl: string;
  env?: EmailEnv;
  fetchImpl?: typeof fetch;
  now?: () => number;
  delay?: (ms: number) => Promise<void>;
  dedupeTtlMs?: number;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type NotificationState = { ids: Map<string, number> };
const globalEmailState = globalThis as typeof globalThis & { __veyraNotificationState?: NotificationState };
const notificationState: NotificationState = globalEmailState.__veyraNotificationState ?? { ids: new Map<string, number>() };
globalEmailState.__veyraNotificationState = notificationState;
const notificationIds = notificationState.ids;

export function getEmailConfig(env: EmailEnv = process.env): EmailConfig {
  const apiKey = env.RESEND_API_KEY?.trim() ?? '';
  const to = env.INQUIRY_TO_EMAIL?.trim() ?? '';
  const from = env.INQUIRY_FROM_EMAIL?.trim() ?? '';

  if (!apiKey || !to || !from) {
    return { configured: false, reason: 'missing', apiKey: '', to, from };
  }
  if (!EMAIL_PATTERN.test(to) || !EMAIL_PATTERN.test(from)) {
    return { configured: false, reason: 'invalid', apiKey: '', to, from };
  }
  return { configured: true, reason: 'ready', apiKey, to, from };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function display(value: string | null | undefined, fallback = 'Not provided'): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return display(value, 'Not provided');
  return `${date.toISOString().replace('T', ' ').slice(0, 19)} UTC`;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function row(label: string, value: string): string {
  return `<tr><td style="padding:10px 12px;border-bottom:1px solid #262a33;color:#8f96a5;font-size:12px;text-transform:uppercase;letter-spacing:.08em;vertical-align:top;">${escapeHtml(label)}</td><td style="padding:10px 12px;border-bottom:1px solid #262a33;color:#e8ecf5;font-size:14px;line-height:1.6;white-space:pre-wrap;word-break:break-word;">${escapeHtml(value)}</td></tr>`;
}

function layout(heading: string, preheader: string, rows: string[]): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(heading)}</title></head><body style="margin:0;background:#07080b;color:#e8ecf5;font-family:Inter,Arial,sans-serif;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#07080b;padding:24px 12px;"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:#101218;border:1px solid #262a33;border-radius:18px;overflow:hidden;"><tr><td style="padding:24px 28px;background:linear-gradient(135deg,#121725,#0a0b10);"><p style="margin:0 0 18px;color:#b9c2d4;font-size:12px;letter-spacing:.24em;text-transform:uppercase;">VEYRA STUDIO</p><h1 style="margin:0 0 10px;color:#ffffff;font-size:24px;line-height:1.25;">${escapeHtml(heading)}</h1><p style="margin:0;color:#9aa4b8;font-size:14px;line-height:1.6;">${escapeHtml(preheader)}</p></td></tr><tr><td style="padding:8px 28px 24px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">${rows.join('')}</table></td></tr><tr><td style="padding:20px 28px;background:#0b0d12;color:#6f7889;font-size:12px;line-height:1.6;">Private studio notification. Do not forward or share this message.</td></tr></table></td></tr></table></body></html>`;
}

function notificationOrigin(siteUrl: string): string {
  const value = display(siteUrl, '').trim();
  if (!value) throw new Error('site URL is required');
  const parsed = new URL(value);
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') throw new Error('invalid site URL');
  if (process.env.NODE_ENV === 'production' && parsed.hostname === 'localhost') throw new Error('production site URL is required');
  return parsed.origin;
}

export function buildOwnerNotification(event: OwnerNotificationEvent, siteUrl: string): OwnerNotificationContent {
  const origin = notificationOrigin(siteUrl);

  if (event.type === 'inquiry') {
    const data = event.data;
    const link = `${origin}/admin/inquiries?inquiry=${encodeURIComponent(data.inquiryId)}`;
    const description = truncate(display(data.description, 'No project description provided.'), 4000);
    const rows = [
      row('Name', display(data.fullName)),
      row('Email', display(data.email)),
      row('Request type', display(data.requestType)),
      row('Service', display(data.service)),
      row('Custom requirement', display(data.customRequirement, 'Not applicable')),
      row('Privacy policy', data.privacyConsentAccepted ? 'Accepted' : 'Not provided'),
      row('Submitted', formatDate(data.submittedAt)),
      row('Project description', description),
      row('Admin dashboard', link),
    ];
    return {
      subject: `New ${display(data.requestType, 'inquiry')} — ${display(data.fullName)}`,
      text: [
        `Name: ${display(data.fullName)}`,
        `Email: ${display(data.email)}`,
        `Request type: ${display(data.requestType)}`,
        `Service: ${display(data.service)}`,
        `Custom requirement: ${display(data.customRequirement, 'Not applicable')}`,
        `Privacy policy: ${data.privacyConsentAccepted ? 'Accepted' : 'Not provided'}`,
        `Submitted: ${formatDate(data.submittedAt)}`,
        '',
        description,
        '',
        `Open in admin dashboard: ${link}`,
      ].join('\n'),
      html: layout('New client inquiry', `${data.requestType} received from ${display(data.fullName)}.`, rows),
      replyTo: data.email,
    };
  }

  if (event.type === 'data_request') {
    const data = event.data;
    const link = `${origin}/admin/data-requests`;
    const rows = [
      row('Email', display(data.email)),
      row('Request type', display(data.requestType)),
      row('Reference', display(data.reference)),
      row('Received', formatDate(data.submittedAt)),
      row('Details', truncate(display(data.details), 2000)),
      row('Admin dashboard', link),
    ];
    return {
      subject: `New privacy request — ${display(data.reference)}`,
      text: [
        `Email: ${display(data.email)}`,
        `Request type: ${display(data.requestType)}`,
        `Reference: ${display(data.reference)}`,
        `Received: ${formatDate(data.submittedAt)}`,
        '',
        truncate(display(data.details), 2000),
        '',
        `Open in admin dashboard: ${link}`,
      ].join('\n'),
      html: layout('New privacy request', `${display(data.requestType)} submitted with reference ${display(data.reference)}.`, rows),
      replyTo: data.email,
    };
  }

  if (event.type === 'conversation_message') {
    const data = event.data;
    const link = `${origin}/admin/conversations?conversation=${encodeURIComponent(data.conversationId)}`;
    const preview = truncate(display(data.preview, 'Message body unavailable.'), 500);
    const rows = [
      row('Client', display(data.clientName)),
      row('Conversation', display(data.subject)),
      row('Type', data.isReply ? 'Client reply' : 'New client conversation'),
      row('Received', formatDate(data.sentAt)),
      row('Message preview', preview),
      row('Admin dashboard', link),
    ];
    return {
      subject: data.isReply ? `Client reply — ${display(data.subject)}` : `New client conversation — ${display(data.subject)}`,
      text: [
        `Client: ${display(data.clientName)}`,
        `Conversation: ${display(data.subject)}`,
        `Type: ${data.isReply ? 'Client reply' : 'New client conversation'}`,
        `Received: ${formatDate(data.sentAt)}`,
        `Message preview: ${preview}`,
        '',
        `Open in admin dashboard: ${link}`,
      ].join('\n'),
      html: layout(data.isReply ? 'Client reply received' : 'New client conversation', `Workspace update from ${display(data.clientName)}.`, rows),
      replyTo: data.clientEmail ?? undefined,
    };
  }

  if (event.type === 'inquiry_attachment') {
    const data = event.data;
    const link = `${origin}/admin/inquiries?inquiry=${encodeURIComponent(data.inquiryId)}`;
    const rows = [
      row('Inquiry', display(data.clientName, 'Website visitor')),
      row('File name', display(data.fileName)),
      row('Type', display(data.mimeType)),
      row('Size', formatSize(data.sizeBytes)),
      row('Uploaded', formatDate(data.sentAt)),
      row('Admin dashboard', link),
    ];
    return {
      subject: `New inquiry attachment — ${display(data.fileName)}`,
      text: [
        `Inquiry: ${display(data.clientName, 'Website visitor')}`,
        `File name: ${display(data.fileName)}`,
        `Type: ${display(data.mimeType)}`,
        `Size: ${formatSize(data.sizeBytes)}`,
        `Uploaded: ${formatDate(data.sentAt)}`,
        '',
        `Open in admin dashboard: ${link}`,
      ].join('\n'),
      html: layout('New inquiry attachment', `${display(data.fileName)} was attached to a website inquiry.`, rows),
    };
  }

  const data = event.data;
  const link = `${origin}/admin/conversations?conversation=${encodeURIComponent(data.conversationId)}&attachment=${encodeURIComponent(data.attachmentId)}`;
  const rows = [
    row('Client', display(data.clientName)),
    row('Conversation', display(data.subject)),
    row('File name', display(data.fileName)),
    row('Type', display(data.mimeType)),
    row('Size', formatSize(data.sizeBytes)),
    row('Uploaded', formatDate(data.sentAt)),
    row('Admin dashboard', link),
  ];
  return {
    subject: `Client attachment — ${display(data.subject)}`,
    text: [
      `Client: ${display(data.clientName)}`,
      `Conversation: ${display(data.subject)}`,
      `File name: ${display(data.fileName)}`,
      `Type: ${display(data.mimeType)}`,
      `Size: ${formatSize(data.sizeBytes)}`,
      `Uploaded: ${formatDate(data.sentAt)}`,
      '',
      `Open in admin dashboard: ${link}`,
    ].join('\n'),
    html: layout('New client attachment', `${display(data.clientName)} uploaded a file in ${display(data.subject)}.`, rows),
    replyTo: data.clientEmail ?? undefined,
  };
}

export function clearNotificationDedupe(): void {
  notificationIds.clear();
}

export async function sendOwnerNotification(
  event: OwnerNotificationEvent,
  options: SendOptions,
): Promise<NotificationResult> {
  const env = options.env ?? process.env;
  const config = getEmailConfig(env);
  if (!config.configured) return { status: config.reason === 'missing' ? 'unconfigured' : 'invalid-config' };

  const now = options.now ?? Date.now;
  const delay = options.delay ?? ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)));
  const ttl = options.dedupeTtlMs ?? 24 * 60 * 60 * 1000;
  const key = `${event.type}:${event.id}`;
  const current = now();

  for (const [id, timestamp] of notificationIds) {
    if (current - timestamp >= ttl) notificationIds.delete(id);
  }
  const previous = notificationIds.get(key);
  if (previous !== undefined && current - previous < ttl) return { status: 'duplicate' };

  let content: OwnerNotificationContent;
  try {
    content = buildOwnerNotification(event, options.siteUrl);
  } catch {
    console.warn('[email] owner notification content failed', {
      type: event.type,
      event_id: event.id,
    });
    return { status: 'failed' };
  }
  const fetchImpl = options.fetchImpl ?? fetch;
  const delays = [150, 400];
  let lastStatus = 0;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetchImpl('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${config.apiKey}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': key,
        },
        body: JSON.stringify({
          from: config.from,
          to: [config.to],
          reply_to: content.replyTo,
          subject: content.subject,
          text: content.text,
          html: content.html,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (response.ok) {
        notificationIds.set(key, current);
        return { status: 'sent' };
      }
      lastStatus = response.status;
      if (response.status < 500 && response.status !== 429) break;
    } catch {
      lastStatus = 0;
    }
    if (attempt < delays.length) await delay(delays[attempt]);
  }

  console.warn('[email] owner notification failed', {
    type: event.type,
    event_id: event.id,
    status: lastStatus,
    attempts: 3,
  });
  return { status: 'failed' };
}
