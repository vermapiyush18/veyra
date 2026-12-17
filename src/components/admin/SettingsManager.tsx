'use client';

import { useEffect, useState } from 'react';
import { AdminForm, type FieldConfig } from './AdminForm';
import { AdminCard } from './ui';
import { DEFAULT_SETTINGS } from '@/lib/defaults';
import type { SiteSettings } from '@/lib/types';

const FIELDS: FieldConfig[] = [
  { name: 'studio_name', label: 'Studio name', type: 'text', required: true, half: true },
  { name: 'tagline', label: 'Tagline', type: 'text', half: true },
  { name: 'description', label: 'Studio description', type: 'textarea', rows: 3 },
  { name: 'email', label: 'Public email', type: 'text', half: true, help: 'Leave empty to hide this contact method.' },
  { name: 'phone', label: 'Phone', type: 'text', half: true },
  { name: 'whatsapp_number', label: 'WhatsApp number', type: 'text', half: true, help: 'Include country code, e.g. 441234567890.' },
  { name: 'address', label: 'Address', type: 'text', half: true },
  { name: 'social_linkedin', label: 'LinkedIn URL', type: 'url', half: true },
  { name: 'social_instagram', label: 'Instagram URL', type: 'url', half: true },
  { name: 'social_github', label: 'GitHub URL', type: 'url', half: true },
  { name: 'social_x', label: 'X URL', type: 'url', half: true },
  { name: 'logo_path', label: 'Custom logo', type: 'image', bucket: 'site-assets' },
  { name: 'og_image_path', label: 'Social preview image', type: 'image', bucket: 'site-assets' },
  { name: 'announcement_enabled', label: 'Show announcement bar', type: 'toggle', half: true },
  { name: 'announcement_text', label: 'Announcement text', type: 'text', half: true },
  { name: 'insights_enabled', label: 'Enable insights section', type: 'toggle', half: true },
  { name: 'testimonials_enabled', label: 'Enable testimonials section', type: 'toggle', half: true },
  { name: 'theme_accent', label: 'Theme accent colour', type: 'text', half: true, help: 'Hex value, e.g. #DD7A47.' },
  { name: 'footer_text', label: 'Footer text', type: 'textarea', rows: 2 },
  { name: 'seo_title', label: 'Default SEO title', type: 'text', half: true },
  { name: 'seo_description', label: 'Default SEO description', type: 'text', half: true },
];

export function SettingsManager({ isAdmin = true }: { isAdmin?: boolean }) {
  const [values, setValues] = useState<Record<string, unknown>>(DEFAULT_SETTINGS as unknown as Record<string, unknown>);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const response = await fetch('/api/admin/settings');
        if (!response.ok) throw new Error('Could not load settings.');
        const json = await response.json();
        setValues(json.data ?? DEFAULT_SETTINGS);
        setLoaded(true);
      } catch {
        setError('Could not load settings. Refresh the page before saving.');
      }
    })();
  }, []);

  async function save() {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/admin/settings', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Could not save settings.');
      setNotice('Website settings saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save settings.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {error && <p role="alert" className="mb-4 text-sm text-hearth-danger">{error}</p>}
      {notice && <p role="status" className="mb-4 text-sm text-hearth-ok">{notice}</p>}
      <AdminCard className="p-6 md:p-8">
        <h2 className="mb-6 font-hearth-display text-xl text-hearth-ink">Brand &amp; contact</h2>
        <AdminForm fields={FIELDS} values={values} onChange={setValues} isAdmin={isAdmin} />
        <div className="mt-8 flex justify-end border-t border-hearth-line pt-6">
          <button type="button" className="h-btn h-btn-primary h-btn-sm" disabled={busy || !loaded} onClick={() => void save()}>{busy ? 'Saving…' : 'Save settings'}</button>
        </div>
      </AdminCard>
      <p className="mt-5 text-xs leading-relaxed text-hearth-muted-2">
        The custom logo field stores a storage path or URL. The built-in vector monogram remains the default mark. Contact details appear publicly only after you save them here.
      </p>
    </div>
  );
}
