'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, LockKeyhole } from 'lucide-react';
import { HearthLogo } from '@/components/hearth/HearthLogo';
import { getBrowserSupabase } from '@/lib/supabase/client';
import { safeNextPath } from '@/lib/utils';

const ERRORS: Record<string, string> = {
  unauthorized: 'Please sign in with an authorised studio account to access the dashboard.',
  'not-configured': 'Supabase authentication is not configured. Add the environment variables and apply the database migrations first.',
  'auth-failed': 'The sign-in link is invalid or has expired. Please try again.',
};

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(ERRORS[searchParams.get('error') ?? ''] ?? '');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const supabase = getBrowserSupabase();
  const nextPath = safeNextPath(searchParams.get('next'), '/admin') ?? '/admin';

  async function signIn(event: React.FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError('');
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) {
      setError(authError.message);
      setBusy(false);
      return;
    }
    router.push(nextPath);
    router.refresh();
  }

  async function resetPassword() {
    if (!supabase) return;
    if (!email.trim()) {
      setError('Enter your email address first.');
      return;
    }
    setBusy(true);
    setError('');
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/admin/reset-password`,
    });
    setBusy(false);
    if (resetError) setError(resetError.message);
    else setNotice('If an account exists for this email, a password reset link has been sent.');
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-hearth-deep px-5 py-16">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_18%,rgba(118,85,139,0.2),transparent_50%),radial-gradient(ellipse_at_75%_25%,rgba(49,91,89,0.18),transparent_46%),radial-gradient(ellipse_at_60%_80%,rgba(180,123,145,0.12),transparent_55%)]"
        aria-hidden
      />
      <div className="h-grain pointer-events-none absolute inset-0 opacity-50" aria-hidden />
      <div className="pointer-events-none absolute right-[8%] top-[12%] h-64 w-64 rounded-full border border-hearth-clay/15" aria-hidden />
      <div className="pointer-events-none absolute right-[5%] top-[8%] h-80 w-80 rounded-full border border-hearth-violet/10" aria-hidden />
      <div className="relative w-full max-w-md">
        <Link href="/" className="h-link mb-8 inline-flex items-center gap-2 text-xs">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Back to website
        </Link>
        <div className="h-card p-7 md:p-9">
          <HearthLogo studioName="Veyra Studio" />
          <div className="mt-9 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-hearth-clay/35 bg-hearth-clay/10 text-hearth-clay-2">
              <LockKeyhole className="h-4 w-4" aria-hidden />
            </div>
            <p className="h-label">Operator access</p>
          </div>
          <h1 className="mt-5 font-hearth-display text-3xl leading-tight text-hearth-ink md:text-4xl">Studio sign in</h1>
          <p className="mt-2 text-sm leading-relaxed text-hearth-muted">Secure access for authorised studio administrators.</p>

          {!supabase && (
            <p className="h-message h-message-warn mt-6">
              Authentication is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, apply the
              migrations, then create the first administrator.
            </p>
          )}

          <form className="mt-7 space-y-5" onSubmit={(event) => void signIn(event)}>
            <div>
              <label htmlFor="email" className="h-label mb-2 block">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                className="h-field"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            <div>
              <label htmlFor="password" className="h-label mb-2 block">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                className="h-field"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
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
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <button
            type="button"
            onClick={() => void resetPassword()}
            disabled={busy || !supabase}
            className="h-link mt-5 text-xs disabled:opacity-50"
          >
            Forgot your password?
          </button>
          <p className="mt-8 border-t border-hearth-line pt-6 text-xs leading-relaxed text-hearth-muted-2">
            Administrator accounts are created by the studio operator. There is no public registration.
          </p>
        </div>
      </div>
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-hearth-deep text-sm text-hearth-muted">
          Loading sign in…
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
