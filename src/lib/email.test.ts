import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildOwnerNotification,
  clearNotificationDedupe,
  getEmailConfig,
  sendOwnerNotification,
  type OwnerNotificationEvent,
} from './email';

const env = {
  RESEND_API_KEY: 're_test_key',
  INQUIRY_TO_EMAIL: 'owner@example.com',
  INQUIRY_FROM_EMAIL: 'studio@example.com',
};

const inquiryEvent: OwnerNotificationEvent = {
  type: 'inquiry',
  id: 'inquiry-1',
  data: {
    inquiryId: 'inquiry-1',
    fullName: 'Ada Lovelace',
    email: 'ada@example.com',
    service: 'Other',
    customRequirement: 'Data Cleaning',
    requestType: 'Project inquiry',
    privacyConsentAccepted: true,
    description: 'A detailed project description.',
    submittedAt: '2026-11-29T10:00:00.000Z',
  },
};

const messageEvent: OwnerNotificationEvent = {
  type: 'conversation_message',
  id: 'message-1',
  data: {
    conversationId: 'conversation-1',
    messageId: 'message-1',
    clientName: 'Grace Hopper',
    clientEmail: 'grace@example.com',
    subject: 'Portal redesign',
    preview: 'Could you share the updated timeline?',
    sentAt: '2026-11-29T11:00:00.000Z',
    isReply: true,
  },
};

const attachmentEvent: OwnerNotificationEvent = {
  type: 'attachment',
  id: 'attachment-1',
  data: {
    conversationId: 'conversation-1',
    attachmentId: 'attachment-1',
    clientName: 'Grace Hopper',
    clientEmail: 'grace@example.com',
    subject: 'Portal redesign',
    fileName: 'brief.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 262144,
    sentAt: '2026-11-29T11:05:00.000Z',
  },
};

const inquiryAttachmentEvent: OwnerNotificationEvent = {
  type: 'inquiry_attachment',
  id: 'inquiry-attachment-1',
  data: {
    inquiryId: 'inquiry-1',
    attachmentId: 'inquiry-attachment-1',
    clientName: 'Website visitor',
    fileName: 'brief.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 262144,
    sentAt: '2026-11-29T11:05:00.000Z',
  },
};

const dataRequestEvent: OwnerNotificationEvent = {
  type: 'data_request',
  id: 'VR-ABCDEF1234',
  data: {
    requestId: 'VR-ABCDEF1234',
    email: 'ada@example.com',
    requestType: 'access',
    details: 'Please provide my project records.',
    reference: 'VR-ABCDEF1234',
    submittedAt: '2026-11-29T12:00:00.000Z',
  },
};

function jsonResponse(status: number): Response {
  return new Response(JSON.stringify({ id: 'email-1' }), { status, headers: { 'Content-Type': 'application/json' } });
}

describe('owner email notifications', () => {
  beforeEach(() => {
    clearNotificationDedupe();
    vi.restoreAllMocks();
  });

  it('validates recipient, sender and provider configuration', () => {
    expect(getEmailConfig(env)).toMatchObject({ configured: true, reason: 'ready' });
    expect(getEmailConfig({})).toMatchObject({ configured: false, reason: 'missing' });
    expect(getEmailConfig({ ...env, INQUIRY_TO_EMAIL: 'not-an-email' })).toMatchObject({ configured: false, reason: 'invalid' });
  });

  it('builds branded inquiry emails with every required field and a secure admin link', () => {
    const content = buildOwnerNotification(inquiryEvent, 'https://veyra.example/');
    expect(content.subject).toContain('Project inquiry');
    for (const value of [
      'Ada Lovelace', 'ada@example.com', 'Project inquiry', 'Other', 'Data Cleaning',
      'Privacy policy: Accepted', 'A detailed project description.',
    ]) {
      expect(content.text).toContain(value);
      expect(content.html).toContain(value.replace('Privacy policy: Accepted', 'Accepted'));
    }
    expect(content.text).not.toContain('Phone:');
    expect(content.text).not.toContain('Budget:');
    expect(content.text).not.toContain('Timeline:');
    expect(content.text).toContain('https://veyra.example/admin/inquiries?inquiry=inquiry-1');
    expect(content.html).toContain('VEYRA STUDIO');
    expect(content.html).toContain('linear-gradient(');
    expect(content.replyTo).toBe('ada@example.com');
  });

  it('builds privacy request notifications without exposing lookup tokens', () => {
    const content = buildOwnerNotification(dataRequestEvent, 'https://veyra.example');
    expect(content.subject).toContain('VR-ABCDEF1234');
    expect(content.text).toContain('Please provide my project records.');
    expect(content.text).toContain('https://veyra.example/admin/data-requests');
    expect(content.text).not.toContain('lookup_token');
    expect(content.html).not.toContain('lookup_token');
  });

  it('labels consultation inquiries and sends inquiry attachment notifications to the inquiry admin link', () => {
    const consultation = buildOwnerNotification({
      ...inquiryEvent,
      data: { ...inquiryEvent.data, requestType: 'Consultation request' },
    }, 'https://veyra.example');
    expect(consultation.subject).toContain('Consultation request');
    expect(consultation.text).toContain('Request type: Consultation request');

    const attachment = buildOwnerNotification(inquiryAttachmentEvent, 'https://veyra.example');
    expect(attachment.subject).toContain('New inquiry attachment');
    expect(attachment.text).toContain('brief.pdf');
    expect(attachment.text).toContain('https://veyra.example/admin/inquiries?inquiry=inquiry-1');
    expect(attachment.text).not.toContain('client-files/');
  });

  it('escapes HTML in notification content', () => {
    const event: OwnerNotificationEvent = {
      ...inquiryEvent,
      data: { ...inquiryEvent.data, fullName: '<script>alert(1)</script>' },
    };
    const content = buildOwnerNotification(event, 'https://veyra.example');
    expect(content.html).not.toContain('<script>');
    expect(content.html).toContain('&lt;script&gt;');
  });

  it('identifies client replies and omits private attachment paths', () => {
    const message = buildOwnerNotification(messageEvent, 'https://veyra.example');
    expect(message.subject).toContain('Client reply');
    expect(message.text).toContain('https://veyra.example/admin/conversations?conversation=conversation-1');
    expect(message.text).not.toContain('client-files/');

    const attachment = buildOwnerNotification(attachmentEvent, 'https://veyra.example');
    expect(attachment.text).toContain('brief.pdf');
    expect(attachment.text).toContain('256.0 KB');
    expect(attachment.text).toContain('https://veyra.example/admin/conversations?conversation=conversation-1&attachment=attachment-1');
    expect(attachment.text).not.toContain('client-files/');
    expect(attachment.text).not.toContain('https://veyra.example/storage');
  });

  it('skips safely when email configuration is missing or invalid', async () => {
    const fetchImpl = vi.fn() as unknown as typeof fetch;
    const missing = await sendOwnerNotification(inquiryEvent, { siteUrl: 'https://veyra.example', env: {}, fetchImpl });
    expect(missing.status).toBe('unconfigured');
    expect(fetchImpl).not.toHaveBeenCalled();

    const invalid = await sendOwnerNotification(inquiryEvent, {
      siteUrl: 'https://veyra.example',
      env: { ...env, INQUIRY_FROM_EMAIL: 'bad' },
      fetchImpl,
    });
    expect(invalid.status).toBe('invalid-config');
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('sends through Resend with an idempotency key and blocks duplicate notifications', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse(200)) as unknown as typeof fetch;
    const first = await sendOwnerNotification(inquiryEvent, { siteUrl: 'https://veyra.example', env, fetchImpl });
    const second = await sendOwnerNotification(inquiryEvent, { siteUrl: 'https://veyra.example', env, fetchImpl });
    expect(first.status).toBe('sent');
    expect(second.status).toBe('duplicate');
    expect(fetchImpl).toHaveBeenCalledTimes(1);

    const call = vi.mocked(fetchImpl).mock.calls[0];
    const init = call[1] as RequestInit;
    expect(call[0]).toBe('https://api.resend.com/emails');
    expect(init.headers).toMatchObject({ Authorization: 'Bearer re_test_key', 'Idempotency-Key': 'inquiry:inquiry-1' });
    expect(String(init.body)).toContain('owner@example.com');
    expect(String(init.body)).not.toContain('re_test_key');
    expect(String(init.body)).not.toContain('upload_token');
  });

  it('retries transient provider failures without losing the saved event', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(jsonResponse(500))
      .mockResolvedValueOnce(jsonResponse(429))
      .mockResolvedValueOnce(jsonResponse(200)) as unknown as typeof fetch;
    const result = await sendOwnerNotification(messageEvent, {
      siteUrl: 'https://veyra.example',
      env,
      fetchImpl,
      delay: async () => {},
    });
    expect(result.status).toBe('sent');
    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });

  it('stops retrying permanent provider errors and logs safe diagnostics', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const fetchImpl = vi.fn(async () => jsonResponse(400)) as unknown as typeof fetch;
    const result = await sendOwnerNotification(attachmentEvent, {
      siteUrl: 'https://veyra.example',
      env,
      fetchImpl,
      delay: async () => {},
    });
    expect(result.status).toBe('failed');
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(warn.mock.calls)).not.toContain('grace@example.com');
  });

  it('retries thrown network failures and reports failure without throwing', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const fetchImpl = vi.fn(async () => { throw new Error('network down'); }) as unknown as typeof fetch;
    const result = await sendOwnerNotification(messageEvent, {
      siteUrl: 'https://veyra.example',
      env,
      fetchImpl,
      delay: async () => {},
    });
    expect(result.status).toBe('failed');
    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });

  it('allows a fresh notification after the dedupe window expires', async () => {
    const times = [1000, 1000, 1000 + 25 * 60 * 60 * 1000];
    const now = vi.fn(() => times.shift() ?? 1000 + 25 * 60 * 60 * 1000);
    const fetchImpl = vi.fn(async () => jsonResponse(200)) as unknown as typeof fetch;
    const options = { siteUrl: 'https://veyra.example', env, fetchImpl, now };
    expect((await sendOwnerNotification(inquiryAttachmentEvent, options)).status).toBe('sent');
    expect((await sendOwnerNotification(inquiryAttachmentEvent, options)).status).toBe('duplicate');
    expect((await sendOwnerNotification(inquiryAttachmentEvent, options)).status).toBe('sent');
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });
});
