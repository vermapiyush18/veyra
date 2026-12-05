'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, LockKeyhole } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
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
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-16">
      <div className="grid-noise pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[620px] -translate-x-1/2 rounded-full bg-electric-500/[0.1] blur-[140px]" />
      <div className="relative w-full max-w-md">
        <Link href="/" className="mb-10 inline-flex items-center gap-2 text-xs text-chrome-400 hover:text-white"><ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Back to website</Link>
        <div className="rounded-2xl border border-white/[0.09] bg-ink-900/90 p-8 backdrop-blur-xl md:p-10">
          <Logo />
          <div className="mt-10 flex h-11 w-11 items-center justify-center rounded-xl border border-electric-400/25 bg-electric-400/10 text-electric-300">
            <LockKeyhole className="h-5 w-5" aria-hidden />
          </div>
          <h1 className="mt-6 font-display text-3xl text-white">Studio sign in</h1>
          <p className="mt-2 text-sm text-chrome-400">Secure access for authorised studio administrators.</p>

          {!supabase && (
            <p className="mt-6 rounded-lg border border-amber-400/20 bg-amber-400/10 p-4 text-xs leading-relaxed text-amber-200">
              Authentication is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, apply the migrations, then create the first administrator.
            </p>
          )}

          <form className="mt-8 space-y-5" onSubmit={(event) => void signIn(event)}>
            <div>
              <label htmlFor="email" className="field-label">Email</label>
              <input id="email" type="email" autoComplete="email" required className="field" value={email} onChange={(event) => setEmail(event.target.value)} />
            </div>
            <div>
              <label htmlFor="password" className="field-label">Password</label>
              <input id="password" type="password" autoComplete="current-password" required className="field" value={password} onChange={(event) => setPassword(event.target.value)} />
            </div>
            {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
            {notice && <p role="status" className="text-sm text-emerald-300">{notice}</p>}
            <button type="submit" className="btn-primary w-full" disabled={busy || !supabase}>{busy ? 'Signing in…' : 'Sign in'}</button>
          </form>

          <button type="button" onClick={() => void resetPassword()} disabled={busy || !supabase} className="mt-5 w-full text-center text-xs text-chrome-400 underline underline-offset-4 hover:text-white disabled:opacity-50">
            Forgot your password?
          </button>
          <p className="mt-8 border-t border-white/[0.07] pt-6 text-xs leading-relaxed text-chrome-500">
            Administrator accounts are created by the studio operator. There is no public registration.
          </p>
        </div>
      </div>
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center text-sm text-chrome-400">Loading sign in…</main>}>
      <LoginForm />
    </Suspense>
  );
}
