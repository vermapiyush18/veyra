import { describe, expect, it } from 'vitest';
import { slugify, stringArray, readingTime, safeExternalUrl, safeNextPath, safeSitePath, whatsappUrl, formatBytes, truncate } from '@/lib/utils';
import { authForgotPasswordSchema, authSignInSchema, authSignUpSchema, dataRequestSchema, inquirySchema, projectSchema } from '@/lib/validation';
import { sanitizeRichText, stripControlCharacters } from '@/lib/sanitize';
import { publicMediaUrl } from '@/lib/media';
import { jsonLd } from '@/lib/seo';

describe('utils', () => {
  it('creates URL-safe slugs', () => {
    expect(slugify('Hello, VEYRA Studio!')).toBe('hello-veyra-studio');
    expect(slugify('  Crème   Brûlée  ')).toBe('creme-brulee');
  });

  it('normalises JSONB string arrays', () => {
    expect(stringArray('["a","b"]')).toEqual(['a', 'b']);
    expect(stringArray(['x', 2, 'y'])).toEqual(['x', 'y']);
    expect(stringArray('not json')).toEqual([]);
  });

  it('calculates reading time', () => {
    expect(readingTime('word '.repeat(440))).toBe(2);
    expect(readingTime(null)).toBe(0);
  });

  it('allows only http(s) external URLs', () => {
    expect(safeExternalUrl('https://example.com')).toBe('https://example.com/');
    expect(safeExternalUrl('javascript:alert(1)')).toBeNull();
    expect(safeExternalUrl('not-a-url')).toBeNull();
  });

  it('allows only same-origin workspace paths for post-login redirects', () => {
    expect(safeNextPath('/admin/inquiries?inquiry=abc', '/admin')).toBe('/admin/inquiries?inquiry=abc');
    expect(safeNextPath('/client/conversations/id?attachment=x', '/client')).toBe('/client/conversations/id?attachment=x');
    expect(safeNextPath('/login?mode=reset', '/login')).toBe('/login?mode=reset');
    expect(safeNextPath('//evil.example/admin', '/admin')).toBeNull();
    expect(safeNextPath('https://evil.example/admin', '/admin')).toBeNull();
    expect(safeNextPath('/admin/inquiries', '/client')).toBeNull();
  });

  it('allows only same-origin site paths for welcome redirects', () => {
    expect(safeSitePath('/projects/aurora?year=2026')).toBe('/projects/aurora?year=2026');
    expect(safeSitePath('/admin/projects')).toBe('/admin/projects');
    expect(safeSitePath('/client/conversations')).toBe('/client/conversations');
    expect(safeSitePath('//evil.example/projects')).toBeNull();
    expect(safeSitePath('/welcome')).toBeNull();
    expect(safeSitePath('/api/inquiries')).toBeNull();
    expect(safeSitePath('/admin/login')).toBeNull();
  });

  it('builds WhatsApp links only from numbers', () => {
    expect(whatsappUrl('+44 1234 567 890')).toBe('https://wa.me/441234567890');
    expect(whatsappUrl('Call the studio')).toBeNull();
    expect(whatsappUrl('')).toBeNull();
  });

  it('formats sizes and truncates text', () => {
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(null)).toBe('—');
    expect(truncate('abcdef', 4)).toBe('abc…');
  });
});

describe('validation', () => {
  const valid = {
    request_type: 'project',
    full_name: 'Ada Lovelace',
    email: 'ada@example.com',
    service: 'Website Development',
    project_description: 'We need a secure web application with a documented API and analytics.',
    privacy_consent: true,
  };

  it('accepts a valid inquiry', () => {
    expect(inquirySchema.safeParse(valid).success).toBe(true);
  });

  it('rejects invalid emails and short descriptions', () => {
    expect(inquirySchema.safeParse({ ...valid, email: 'bad' }).success).toBe(false);
    expect(inquirySchema.safeParse({ ...valid, project_description: 'short' }).success).toBe(false);
  });

  it('validates text length after control characters are removed', () => {
    const request = { email: 'ada@example.com', request_type: 'access' as const, details: 'a\u0000b' };
    expect(dataRequestSchema.safeParse(request).success).toBe(false);
    expect(dataRequestSchema.safeParse({ ...request, details: 'a\u0000bcdefghijk' }).success).toBe(true);
  });

  it('requires privacy consent for every inquiry', () => {
    expect(inquirySchema.safeParse({ ...valid, privacy_consent: false }).success).toBe(false);
    expect(inquirySchema.safeParse({ ...valid, privacy_consent: true }).success).toBe(true);
  });

  it('accepts the exact contact form payload for a predefined service', () => {
    const browserPayload = {
      ...valid,
      custom_requirement: '',
      website: '',
    };
    const parsed = inquirySchema.safeParse(browserPayload);
    expect(parsed.success).toBe(true);
    expect(parsed.success && parsed.data.custom_requirement).toBe('');
    expect(inquirySchema.safeParse({ ...browserPayload, custom_requirement: null }).success).toBe(false);
    expect(inquirySchema.safeParse({ ...browserPayload, privacy_consent: false }).success).toBe(false);
  });

  it('rejects malformed project slugs', () => {
    const base = { title: 'Example', slug: 'Not A Slug' };
    expect(projectSchema.safeParse(base).success).toBe(false);
    expect(projectSchema.safeParse({ ...base, slug: 'example-project' }).success).toBe(true);
  });

  it('validates public sign-in and sign-up payloads', () => {
    expect(authSignInSchema.safeParse({ email: 'user@example.com', password: 'password123' }).success).toBe(true);
    expect(authSignInSchema.safeParse({ email: 'bad', password: 'short' }).success).toBe(false);
    const signup = {
      full_name: 'Test User',
      email: 'user@example.com',
      phone: '98765 43210',
      phone_country: 'IN',
      password: 'password123',
      confirm_password: 'password123',
      privacy_consent: true,
    };
    const parsedSignup = authSignUpSchema.safeParse(signup);
    expect(parsedSignup.success).toBe(true);
    expect(parsedSignup.success && parsedSignup.data.phone).toBe('+919876543210');
    expect(authSignUpSchema.safeParse({ ...signup, phone: '12345' }).success).toBe(false);
    expect(authSignUpSchema.safeParse({ ...signup, phone_country: 'ZZ' }).success).toBe(false);
    expect(authSignUpSchema.safeParse({
      ...signup,
      phone: '(415) 555-2671',
      phone_country: 'US',
    }).success).toBe(true);
    expect(authSignUpSchema.safeParse({ ...signup, confirm_password: 'different123' }).success).toBe(false);
    expect(authSignUpSchema.safeParse({ ...signup, privacy_consent: false }).success).toBe(false);
    expect(authForgotPasswordSchema.safeParse({ email: 'user@example.com' }).success).toBe(true);
  });
});

describe('sanitization', () => {
  it('removes scripts, event handlers and unsafe links from rich text', () => {
    const html = '<p onclick="alert(1)">Hello<script>alert(2)</script> <a href="javascript:alert(3)">link</a></p>';
    const clean = sanitizeRichText(html);
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('onclick');
    expect(clean).not.toContain('javascript:');
    expect(clean).toContain('Hello');
  });

  it('strips control characters', () => {
    expect(stripControlCharacters('hello\u0000world')).toBe('helloworld');
  });
});

describe('seo', () => {
  it('escapes JSON-LD characters that can break out of a script tag', () => {
    const output = jsonLd({ name: '</script><script>alert("x")</script> & more' });
    expect(output).not.toContain('<script');
    expect(output).toContain('\\u003c/script\\u003e');
    expect(output).toContain('\\u0026');
  });
});

describe('media paths', () => {
  it('passes through absolute URLs unchanged', () => {
    expect(publicMediaUrl('https://cdn.example.com/a.webp', 'site-assets')).toBe('https://cdn.example.com/a.webp');
  });

  it('returns null for relative paths without a configured Supabase URL', () => {
    expect(publicMediaUrl('folder/image.webp', 'site-assets')).toBeNull();
  });
});
