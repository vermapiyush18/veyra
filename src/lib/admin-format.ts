import { stripControlCharacters } from '@/lib/sanitize';

export function formatStatusLabel(value: string): string {
  return value.replaceAll('_', ' ');
}

export function csvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const clean = stripControlCharacters(raw);
  const leading = clean.replace(/^[\s﻿]+/, '');
  const safe = /^[=+\-@]/.test(leading) ? `'${clean}` : clean;
  return `"${safe.replace(/"/g, '""')}"`;
}
