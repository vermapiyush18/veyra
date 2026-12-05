export function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(' ');
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}

export function formatDate(value: string | null | undefined, options?: Intl.DateTimeFormatOptions) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', options ?? { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

export function readingTime(content: string | null | undefined): number {
  if (!content) return 0;
  const words = content.replace(/<[^>]*>/g, ' ').trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 220));
}

export function stringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string');
  if (typeof value === 'string') {
    try {
      const parsed: unknown = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.filter((item): item is string => typeof item === 'string');
    } catch {
      return [];
    }
  }
  return [];
}

export function jsonObject(value: unknown): Record<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value as Record<string, unknown>;
  if (typeof value === 'string') {
    try {
      const parsed: unknown = JSON.parse(value);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  return {};
}

export function jsonObjectArray(value: unknown): Array<Record<string, unknown>> {
  if (Array.isArray(value)) return value.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object' && !Array.isArray(item));
  if (typeof value === 'string') {
    try {
      const parsed: unknown = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object' && !Array.isArray(item));
    } catch {
      return [];
    }
  }
  return [];
}

export function truncate(value: string, max = 160): string {
  return value.length > max ? `${value.slice(0, max - 1).trimEnd()}…` : value;
}

export function safeExternalUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function safeNextPath(value: string | null | undefined, root: '/admin' | '/client' | '/login' | '/'): string | null {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return null;
  try {
    const parsed = new URL(value, 'http://localhost');
    if (parsed.origin !== 'http://localhost') return null;
    const path = parsed.pathname;
    if (root === '/') {
      if (path.startsWith('/admin') || path.startsWith('/client') || path === '/login' || path.startsWith('/login/')) return `${path}${parsed.search}`;
      return null;
    }
    if (path !== root && !path.startsWith(`${root}/`)) return null;
    return `${path}${parsed.search}`;
  } catch {
    return null;
  }
}

export function safeSitePath(value: string | null | undefined): string | null {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return null;
  try {
    const parsed = new URL(value, 'http://localhost');
    if (parsed.origin !== 'http://localhost') return null;
    const path = parsed.pathname;
    const excludedPaths = ['/welcome', '/auth', '/api', '/admin/login', '/admin/reset-password', '/client/login', '/robots.txt', '/sitemap.xml'];
    if (excludedPaths.some((root) => path === root || path.startsWith(`${root}/`))) return null;
    if (path === '/login' && !parsed.searchParams.has('mode')) return null;
    return `${path}${parsed.search}`;
  } catch {
    return null;
  }
}

export function whatsappUrl(value: string | null | undefined): string | null {
  const digits = value?.replace(/\D/g, '');
  return digits ? `https://wa.me/${digits}` : null;
}

export function formatBytes(bytes: number | null | undefined): string {
  if (!bytes || bytes <= 0) return '—';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, index)).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}
