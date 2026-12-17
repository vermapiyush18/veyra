'use client';

import { useState } from 'react';
import { ImageIcon } from 'lucide-react';
import { MediaPicker } from './MediaPicker';
import type { MediaBucket } from '@/lib/media';

export type FieldConfig = {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'select' | 'toggle' | 'tags' | 'image' | 'url' | 'date' | 'json';
  options?: { value: string; label: string }[];
  placeholder?: string;
  help?: string;
  required?: boolean;
  half?: boolean;
  bucket?: MediaBucket;
  jsonShape?: 'array' | 'object';
  rows?: number;
};

function asString(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) return value.every((item) => typeof item === 'string') ? value.join(', ') : JSON.stringify(value, null, 2);
  if (typeof value === 'object') return JSON.stringify(value, null, 2);
  return String(value);
}

const ADMIN_ONLY_FIELDS = new Set(['original_photo_path', 'original_model_path', 'consent_confirmed', 'approved']);

export function AdminForm({
  fields,
  values,
  onChange,
  isAdmin = false,
}: {
  fields: FieldConfig[];
  values: Record<string, unknown>;
  onChange: (values: Record<string, unknown>) => void;
  isAdmin?: boolean;
}) {
  const [pickerFor, setPickerFor] = useState<string | null>(null);
  const visibleFields = isAdmin ? fields : fields.filter((field) => !ADMIN_ONLY_FIELDS.has(field.name));

  const set = (name: string, value: unknown) => onChange({ ...values, [name]: value });

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {visibleFields.map((field) => {
        const value = values[field.name];
        const common = {
          id: `field-${field.name}`,
          'aria-describedby': field.help ? `help-${field.name}` : undefined,
          'aria-required': field.required || undefined,
          required: field.required,
        };

        if (field.type === 'toggle') {
          return (
            <label key={field.name} className="flex items-center justify-between rounded-hearth-sm border border-hearth-line bg-hearth-deep px-4 py-3 text-sm text-hearth-ink-2">
              <span>{field.label}</span>
              <input
                type="checkbox"
                className="h-4 w-4 accent-hearth-clay"
                checked={Boolean(value)}
                onChange={(event) => set(field.name, event.target.checked)}
              />
            </label>
          );
        }

        return (
          <div key={field.name} className={field.type === 'textarea' || field.type === 'tags' || field.type === 'json' ? 'sm:col-span-2' : field.half ? '' : 'sm:col-span-2'}>
            <label htmlFor={common.id} className="h-label">
              {field.label}{field.required && <span className="ml-1 text-hearth-clay">*</span>}
            </label>

            {field.type === 'textarea' && (
              <textarea
                {...common}
                rows={field.rows ?? 5}
                className="h-field resize-y"
                placeholder={field.placeholder}
                value={asString(value)}
                onChange={(event) => set(field.name, event.target.value)}
              />
            )}

            {field.type === 'json' && (
              <textarea
                {...common}
                rows={field.rows ?? 5}
                className="h-field resize-y font-hearth tabular-nums text-xs"
                placeholder={field.placeholder ?? (field.jsonShape === 'array' ? '[]' : '{}')}
                value={asString(value)}
                onChange={(event) => set(field.name, event.target.value)}
              />
            )}

            {field.type === 'tags' && (
              <input
                {...common}
                type="text"
                className="h-field"
                placeholder={field.placeholder ?? 'Separate values with commas'}
                value={asString(value)}
                onChange={(event) => set(field.name, event.target.value)}
              />
            )}

            {field.type === 'number' && (
              <input
                {...common}
                type="number"
                className="h-field"
                value={asString(value)}
                onChange={(event) => {
                  const next = event.target.value;
                  set(field.name, next === '' ? (field.name === 'rating' ? null : 0) : Number(next));
                }}
              />
            )}

            {field.type === 'date' && (
              <input {...common} type="date" className="h-field" value={asString(value)} onChange={(event) => set(field.name, event.target.value || null)} />
            )}

            {field.type === 'select' && (
              <select {...common} className="h-field" value={asString(value)} onChange={(event) => set(field.name, event.target.value)}>
                {(field.options ?? []).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            )}

            {(field.type === 'text' || field.type === 'url') && (
              <input
                {...common}
                type={field.type === 'url' ? 'url' : 'text'}
                className="h-field"
                placeholder={field.placeholder}
                value={asString(value)}
                onChange={(event) => set(field.name, event.target.value)}
              />
            )}

            {field.type === 'image' && (
              <div className="flex gap-2">
                <input
                  {...common}
                  type="text"
                  className="h-field"
                  placeholder="Storage path or public URL"
                  value={asString(value)}
                  onChange={(event) => set(field.name, event.target.value)}
                />
                <button type="button" className="h-btn h-btn-secondary h-btn-sm shrink-0 !px-3" onClick={() => setPickerFor(field.name)} aria-label={`Choose ${field.label.toLowerCase()}`}>
                  <ImageIcon className="h-4 w-4" aria-hidden />
                </button>
              </div>
            )}

            {field.help && <p id={`help-${field.name}`} className="mt-2 text-xs leading-relaxed text-hearth-muted-2">{field.help}</p>}

            {pickerFor === field.name && (
              <MediaPicker
                open
                bucket={field.bucket ?? 'site-assets'}
                isAdmin={isAdmin}
                onClose={() => setPickerFor(null)}
                onSelect={(selected) => { set(field.name, selected); setPickerFor(null); }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function normalizeTags(values: Record<string, unknown>, fields: FieldConfig[]): Record<string, unknown> {
  const result = { ...values };
  for (const field of fields) {
    if (field.type !== 'tags') continue;
    const raw = asString(result[field.name]);
    result[field.name] = raw.split(',').map((item) => item.trim()).filter(Boolean);
  }
  return result;
}

export function normalizeFormPayload(values: Record<string, unknown>, fields: FieldConfig[]): Record<string, unknown> {
  const result = normalizeTags(values, fields);
  for (const field of fields) {
    if (field.type !== 'json') continue;
    const fallback = field.jsonShape === 'array' ? [] : {};
    const raw = asString(result[field.name]).trim();
    if (!raw) {
      result[field.name] = fallback;
      continue;
    }
    try {
      const parsed: unknown = JSON.parse(raw);
      const valid = field.jsonShape === 'array' ? Array.isArray(parsed) : Boolean(parsed && typeof parsed === 'object' && !Array.isArray(parsed));
      result[field.name] = valid ? parsed : fallback;
    } catch {
      result[field.name] = fallback;
    }
  }
  return result;
}
