'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, LockKeyhole } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { ApertureField } from '@/components/design/Aperture';
import { SectionLabel } from '@/components/design/Editorial';
import { getBrowserSupabase } from '@/lib/supabase/client';
import { safeNextPath } from '@/lib/utils';

const ERRORS: Record<string, string> = {
  'unauthorized': 'Please sign in with an authorised studio account to access the dashboard.',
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
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-void px-gutter py-16">
      <ApertureField
        muted
        className="pointer-events-none absolute left-1/2 top-1/2 h-[920px] w-[920px] -translate-x-1/2 -translate-y-1/2 opacity-40"
      />
      <div className="relative w-full max-w-md">
        <Link
          href="/welcome"
          className="link-editorial mb-10 inline-flex items-center gap-2 text-xs text-ash transition-colors duration-180 hover:text-bone"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Back to website
        </Link>
        <div className="border border-[color:var(--line)] bg-obsidian p-7 md:p-9">
          <Logo />
          <div className="mt-9 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center border border-ember-400/30 bg-ember-400/10 text-ember-300">
              <LockKeyhole className="h-4 w-4" aria-hidden />
            </div>
            <SectionLabel>Operator access</SectionLabel>
          </div>
          <h1 className="mt-6 font-display text-3xl font-medium tracking-[-0.03em] text-bone">Studio sign in</h1>
          <p className="mt-2 text-sm leading-relaxed text-ash">Secure access for authorised studio administrators.</p>

          {!supabase && (
            <p className="mt-6 border border-amber-400/25 bg-amber-400/10 p-4 text-xs leading-relaxed text-amber-200">
              Authentication is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, apply the migrations, then create the first administrator.
            </p>
          )}

          <form className="mt-7 space-y-5" onSubmit={(event) => void signIn(event)}>
            <div>
              <label htmlFor="email" className="field-label">Email</label>
              <input id="email" type="email" autoComplete="email" required className="field" value={email} onChange={(event) => setEmail(event.target.value)} />
            </div>
            <div>
              <label htmlFor="password" className="field-label">Password</label>
              <input id="password" type="password" autoComplete="current-password" required className="field" value={password} onChange={(event) => setPassword(event.target.value)} />
            </div>
            {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
            {notice && <p role="status" className="text-sm text-emerald-300">{notice}</p>}
            <button type="submit" className="btn-primary w-full" disabled={busy || !supabase}>{busy ? 'Signing in…' : 'Sign in'}</button>
          </form>

          <button
            type="button"
            onClick={() => void resetPassword()}
            disabled={busy || !supabase}
            className="link-editorial mt-5 w-full text-center text-xs text-ash transition-colors duration-180 hover:text-bone disabled:opacity-50"
          >
            Forgot your password?
          </button>
          <p className="mt-8 border-t border-[color:var(--line)] pt-6 text-xs leading-relaxed text-mercury-500">
            Administrator accounts are created by the studio operator. There is no public registration.
          </p>
        </div>
      </div>
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center bg-void text-sm text-ash">Loading sign in…</main>}>
      <LoginForm />
    </Suspense>
  );
}
