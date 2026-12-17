'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { HearthLogo } from '@/components/hearth/HearthLogo';
import { getBrowserSupabase } from '@/lib/supabase/client';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const supabase = getBrowserSupabase();

  async function update(event: React.FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    if (password.length < 8) {
      setError('Use at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    setError('');
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) setError(updateError.message);
    else {
      setNotice('Password updated. Redirecting…');
      setTimeout(() => router.push('/login'), 1200);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-hearth-deep px-5 py-16">
      <div className="w-full max-w-md">
        <div className="h-card p-7 md:p-9">
          <HearthLogo studioName="Veyra Studio" />
          <p className="h-label mt-9">Operator access</p>
          <h1 className="mt-3 font-hearth-display text-3xl leading-tight text-hearth-ink md:text-4xl">Set a new password</h1>
          <p className="mt-2 text-sm leading-relaxed text-hearth-muted">
            Choose a strong password for your administrator account.
          </p>
          <form className="mt-8 space-y-5" onSubmit={(event) => void update(event)}>
            <div>
              <label htmlFor="new-password" className="h-label mb-2 block">
                New password
              </label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                className="h-field"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>
            <div>
              <label htmlFor="confirm-password" className="h-label mb-2 block">
                Confirm password
              </label>
              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                className="h-field"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
              />
            </div>
            {error && (
              <p role="alert" className="h-message h-message-danger">
                {error}
              </p>
            )}
            {notice && (
              <p role="status" className="h-message h-message-success">
                {notice}
              </p>
            )}
            <button type="submit" className="h-btn h-btn-primary w-full" disabled={busy || !supabase}>
              {busy ? 'Updating…' : 'Update password'}
            </button>
          </form>
          <Link href="/admin/login" className="h-link mt-6 inline-flex items-center gap-2 text-xs">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Back to sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
