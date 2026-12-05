import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearRateLimits, clientRateLimitKey, consumeRateLimit, hashRateLimitKey } from './rate-limit';

describe('client rate limits', () => {
  beforeEach(() => clearRateLimits());

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('ignores untrusted client-supplied ip headers by default', () => {
    const request = {
      headers: new Headers({
        'x-forwarded-for': '203.0.113.9',
        'x-real-ip': '198.51.100.4',
        'x-vercel-forwarded-for': '192.0.2.10',
        'cf-connecting-ip': '198.51.100.4',
      }),
    };
    expect(clientRateLimitKey(request, 'inquiries')).toBe(`inquiries:${hashRateLimitKey('unknown')}`);
  });

  it('uses the Vercel forwarded header only in a Vercel runtime', () => {
    vi.stubEnv('VERCEL', '1');
    const request = {
      headers: new Headers({
        'x-vercel-forwarded-for': '192.0.2.10, 192.0.2.11',
        'cf-connecting-ip': '198.51.100.4',
      }),
    };
    expect(clientRateLimitKey(request, 'messages')).toBe(`messages:${hashRateLimitKey('192.0.2.10')}`);
  });

  it('uses the Cloudflare header only when Cloudflare marked the request', () => {
    const request = {
      headers: new Headers({
        'cf-ray': 'abc-def',
        'cf-connecting-ip': '198.51.100.4',
      }),
    };
    expect(clientRateLimitKey(request, 'uploads')).toBe(`uploads:${hashRateLimitKey('198.51.100.4')}`);
  });

  it('allows an explicitly trusted reverse proxy header', () => {
    vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
    const request = { headers: new Headers({ 'x-real-ip': '203.0.113.9' }) };
    expect(clientRateLimitKey(request, 'data-requests')).toBe(`data-requests:${hashRateLimitKey('203.0.113.9')}`);
  });

  it('enforces the configured request limit inside each window', () => {
    expect(consumeRateLimit('scope:a', 2, 1000, 100)).toBe(true);
    expect(consumeRateLimit('scope:a', 2, 1000, 200)).toBe(true);
    expect(consumeRateLimit('scope:a', 2, 1000, 300)).toBe(false);
    expect(consumeRateLimit('scope:a', 2, 1000, 1101)).toBe(true);
  });
});
