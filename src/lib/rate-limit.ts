type RateLimitBucket = { count: number; resetAt: number };

type RateLimitState = {
  buckets: Map<string, RateLimitBucket>;
};

const globalState = globalThis as typeof globalThis & {
  __veyraRateLimitState?: RateLimitState;
};

const state: RateLimitState = globalState.__veyraRateLimitState ?? { buckets: new Map<string, RateLimitBucket>() };
globalState.__veyraRateLimitState = state;

export function clearRateLimits(): void {
  state.buckets.clear();
}

export function consumeRateLimit(key: string, limit: number, windowMs: number, now: number = Date.now()): boolean {
  for (const [bucketKey, bucket] of state.buckets) {
    if (bucket.resetAt <= now) state.buckets.delete(bucketKey);
  }

  const existing = state.buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    state.buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (existing.count >= limit) return false;
  existing.count += 1;
  return true;
}

export function hashRateLimitKey(value: string): string {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function firstTrustedAddress(value: string | null): string | null {
  const address = value?.split(',')[0]?.trim();
  return address || null;
}

function trustedClientAddress(headers: Headers): string | null {
  if (process.env.VERCEL === '1') {
    return firstTrustedAddress(headers.get('x-vercel-forwarded-for'));
  }
  if (headers.has('cf-ray')) {
    return firstTrustedAddress(headers.get('cf-connecting-ip'));
  }
  if (process.env.TRUST_PROXY_HEADERS === 'true') {
    return firstTrustedAddress(headers.get('x-real-ip'));
  }
  return null;
}

export function clientRateLimitKey(request: { headers: Headers }, scope: string): string {
  const address = trustedClientAddress(request.headers) ?? 'unknown';
  return `${scope}:${hashRateLimitKey(address)}`;
}
