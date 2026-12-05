import { describe, expect, it } from 'vitest';
import { hasAllowedAttachmentSignature, isAllowedAttachmentType } from '@/lib/file-validation';
import { clearRateLimits, consumeRateLimit } from '@/lib/rate-limit';
import {
  attachmentMetaSchema, attachmentUploadSchema, clientMessageSchema, conversationMessageSchema, conversationStartSchema,
  dataRequestSchema, dataRequestStatusSchema, dataRequestUpdateSchema, inquiryUpdateSchema, serviceCategorySchema, settingsSchema,
  categorySchema, studioMessageSchema, testimonialSchema,
} from '@/lib/validation';

describe('additional validation rules', () => {
  it('requires a studio name and a valid hex accent in settings', () => {
    expect(settingsSchema.safeParse({ studio_name: 'VEYRA STUDIO' }).success).toBe(true);
    expect(settingsSchema.safeParse({ studio_name: '' }).success).toBe(false);
    expect(settingsSchema.safeParse({ studio_name: 'VEYRA STUDIO', theme_accent: 'red' }).success).toBe(false);
  });

  it('accepts editor display_order values used by taxonomy managers', () => {
    expect(categorySchema.safeParse({ name: 'Web', slug: 'web', display_order: 3 }).success).toBe(true);
    expect(categorySchema.safeParse({ name: 'Web', slug: 'Web Slug' }).success).toBe(false);
  });

  it('allows only real publication states for testimonials', () => {
    const base = { client_name: 'Client', quote: 'A review supplied by the client.' };
    expect(testimonialSchema.safeParse({ ...base, approved: true, published: true }).success).toBe(true);
    expect(testimonialSchema.safeParse({ ...base, approved: false, published: false }).success).toBe(true);
  });

  it('validates service categories and inquiry priority', () => {
    expect(serviceCategorySchema.safeParse({ name: 'Web', slug: 'web', is_active: false, display_order: 4 }).success).toBe(true);
    expect(serviceCategorySchema.safeParse({ name: 'Web', slug: 'Web' }).success).toBe(false);
    expect(inquiryUpdateSchema.safeParse({ priority: 'urgent' }).success).toBe(true);
    expect(inquiryUpdateSchema.safeParse({ priority: 'immediate' }).success).toBe(false);
  });

  it('validates private conversation and data request input', () => {
    expect(conversationStartSchema.safeParse({ subject: 'Project kickoff', body: 'Hello' }).success).toBe(true);
    expect(conversationStartSchema.safeParse({ subject: 'Hi', body: 'Hello' }).success).toBe(false);
    expect(conversationMessageSchema.safeParse({ body: 'Hello', is_internal: false }).success).toBe(true);
    expect(conversationMessageSchema.safeParse({ body: '' }).success).toBe(false);
    expect(clientMessageSchema.safeParse({ body: 'Hello', is_internal: true }).data).toEqual({ body: 'Hello' });
    expect(studioMessageSchema.safeParse({ body: 'Hello', is_internal: true }).data?.is_internal).toBe(true);
    expect(dataRequestSchema.safeParse({ email: 'client@example.com', request_type: 'access', details: 'Please provide my data.' }).success).toBe(true);
    expect(dataRequestSchema.safeParse({ email: 'client@example.com', request_type: 'delete', details: 'Please provide my data.' }).success).toBe(false);
    expect(dataRequestUpdateSchema.safeParse({ status: 'in_review' }).success).toBe(true);
    expect(dataRequestUpdateSchema.safeParse({ status: 'done' }).success).toBe(false);
    expect(dataRequestStatusSchema.safeParse({ reference: 'VR-ABCDE12345', token: 'a'.repeat(64) }).success).toBe(true);
    expect(dataRequestStatusSchema.safeParse({ reference: 'VR-short', token: 'a'.repeat(64) }).success).toBe(false);
  });

  it('limits attachment metadata to the private bucket policy', () => {
    const base = {
      action: 'register' as const,
      inquiry_id: '11111111-1111-4111-8111-111111111111',
      upload_token: '22222222-2222-4222-8222-222222222222',
      file_name: 'brief.pdf',
      mime_type: 'application/pdf',
      size_bytes: 1024,
    };
    expect(attachmentMetaSchema.safeParse(base).success).toBe(true);
    expect(attachmentMetaSchema.safeParse({ ...base, upload_token: 'invalid' }).success).toBe(false);
    expect(attachmentMetaSchema.safeParse({ ...base, size_bytes: 10485761 }).success).toBe(false);
    expect(attachmentMetaSchema.safeParse({ ...base, action: 'url' }).success).toBe(true);
    expect(attachmentMetaSchema.safeParse({ ...base, action: 'delete' }).success).toBe(false);

    const uploadFields = {
      inquiry_id: base.inquiry_id,
      upload_token: base.upload_token,
      file_name: base.file_name,
      mime_type: base.mime_type,
      size_bytes: base.size_bytes,
    };
    expect(attachmentUploadSchema.safeParse(uploadFields).success).toBe(true);
    expect(attachmentUploadSchema.safeParse({ ...uploadFields, inquiry_id: 'invalid' }).success).toBe(false);
  });

  it('enforces local rate limits with expiring buckets', () => {
    clearRateLimits();
    expect(consumeRateLimit('test', 2, 1000, 1000)).toBe(true);
    expect(consumeRateLimit('test', 2, 1000, 1100)).toBe(true);
    expect(consumeRateLimit('test', 2, 1000, 1200)).toBe(false);
    expect(consumeRateLimit('test', 2, 1000, 2100)).toBe(true);
    clearRateLimits();
  });

  it('checks declared attachment types against file signatures', () => {
    expect(isAllowedAttachmentType('application/pdf')).toBe(true);
    expect(isAllowedAttachmentType('application/x-msdownload')).toBe(false);
    expect(hasAllowedAttachmentSignature(new TextEncoder().encode('%PDF-1.7'), 'application/pdf')).toBe(true);
    expect(hasAllowedAttachmentSignature(new TextEncoder().encode('not a pdf'), 'application/pdf')).toBe(false);
    expect(hasAllowedAttachmentSignature(new Uint8Array([0xff, 0xd8, 0xff, 0xd9]), 'image/jpeg')).toBe(true);
    expect(hasAllowedAttachmentSignature(new Uint8Array([0, 1, 2]), 'text/plain')).toBe(false);
  });
});
