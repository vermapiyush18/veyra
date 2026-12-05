'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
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
    <main className="flex min-h-screen items-center justify-center px-5 py-16">
      <div className="w-full max-w-md rounded-2xl border border-white/[0.09] bg-ink-900 p-8">
        <Logo />
        <h1 className="mt-10 font-display text-3xl text-white">Set a new password</h1>
        <p className="mt-2 text-sm text-chrome-400">Choose a strong password for your administrator account.</p>
        <form className="mt-8 space-y-5" onSubmit={(event) => void update(event)}>
          <div>
            <label htmlFor="new-password" className="field-label">New password</label>
            <input id="new-password" type="password" autoComplete="new-password" className="field" value={password} onChange={(event) => setPassword(event.target.value)} />
          </div>
          <div>
            <label htmlFor="confirm-password" className="field-label">Confirm password</label>
            <input id="confirm-password" type="password" autoComplete="new-password" className="field" value={confirm} onChange={(event) => setConfirm(event.target.value)} />
          </div>
          {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
          {notice && <p role="status" className="text-sm text-emerald-300">{notice}</p>}
          <button type="submit" className="btn-primary w-full" disabled={busy || !supabase}>{busy ? 'Updating…' : 'Update password'}</button>
        </form>
        <Link href="/admin/login" className="mt-6 inline-flex items-center gap-2 text-xs text-chrome-400 hover:text-white"><ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Back to sign in</Link>
      </div>
    </main>
  );
}
