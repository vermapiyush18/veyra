'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { ApertureField } from '@/components/design/Aperture';
import { SectionLabel } from '@/components/design/Editorial';
import { isGoogleOAuthEnabled } from '@/lib/env';
import { getBrowserSupabase } from '@/lib/supabase/client';
import { authForgotPasswordSchema, authSignInSchema } from '@/lib/validation';
import { safeNextPath, safeSitePath } from '@/lib/utils';

const ERRORS: Record<string, string> = {
  unauthorized: 'Please sign in to continue.',
  'not-configured': 'Sign-in is not configured. Please try again later.',
  'missing-code': 'The sign-in link is invalid or incomplete. Please try again.',
  'auth-failed': 'Sign-in could not be completed. Please try again.',
  unavailable: 'Sign-in is temporarily unavailable. Please try again.',
  'workspace-pending': 'Your account is signed in, but client workspace access has not been assigned yet. Please contact the studio.',
};

type Mode = 'signin' | 'forgot' | 'reset';

export function LoginPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reduced = useReducedMotion();
  const requestedMode = searchParams.get('mode');
  const initialMode: Mode = requestedMode === 'reset' ? 'reset' : 'signin';
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [recoveryReady, setRecoveryReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(ERRORS[searchParams.get('error') ?? ''] ?? '');
  const [notice, setNotice] = useState(
    requestedMode === 'signup' ? 'Client accounts are created by the studio. Please sign in or contact us for access.' : '',
  );
  const supabase = getBrowserSupabase();
  const googleEnabled = isGoogleOAuthEnabled();
  const nextParam = searchParams.get('next');
  const siteNextPath = safeSitePath(nextParam);
  const nextPath =
    nextParam === '/welcome'
      ? '/welcome'
      : safeNextPath(nextParam, '/admin') ?? safeNextPath(nextParam, '/client') ?? siteNextPath ?? '/';
  const configured = Boolean(supabase);

  useEffect(() => {
    const err = searchParams.get('error');
    if (err && ERRORS[err]) setError(ERRORS[err]);
  }, [searchParams]);

  useEffect(() => {
    if (mode !== 'reset' || !supabase) return;
    let mounted = true;
    void (async () => {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      setRecoveryReady(Boolean(data.session));
    })();
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || session) setRecoveryReady(true);
    });
    return () => { mounted = false; sub.subscription.unsubscribe(); };
  }, [mode, supabase]);

  function switchMode(next: Mode) {
    setMode(next);
    setError('');
    setNotice('');
    setPassword('');
    setConfirmPassword('');
  }

  async function signIn(event: React.FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    const parsed = authSignInSchema.safeParse({ email, password });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Check your details and try again.'); return; }
    setBusy(true); setError(''); setNotice('');
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    if (authError || !data.user) {
      setBusy(false);
      setError('Sign-in failed. Check your email and password.');
      return;
    }
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).maybeSingle();
    const role = profile?.role ?? 'viewer';
    setBusy(false);
    if (nextParam === '/welcome') {
      router.push('/welcome');
      router.refresh();
      return;
    }
    if (role === 'admin' || role === 'editor') {
      router.push(safeNextPath(nextParam, '/admin') ?? '/admin');
      router.refresh();
      return;
    }
    if (role === 'client') {
      router.push(safeNextPath(nextParam, '/client') ?? '/client/conversations');
      router.refresh();
      return;
    }
    setNotice('Your account is signed in. Client workspace access is assigned by the studio after review.');
    router.push(siteNextPath && !siteNextPath.startsWith('/admin') && !siteNextPath.startsWith('/client') ? siteNextPath : '/');
    router.refresh();
  }

  async function forgotPassword(event: React.FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    const parsed = authForgotPasswordSchema.safeParse({ email });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Enter a valid email.'); return; }
    setBusy(true); setError(''); setNotice('');
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent('/login?mode=reset')}`,
    });
    setBusy(false);
    if (resetError) setError('Password reset could not be sent. Please try again.');
    else setNotice('If an account exists for this email, a password reset link has been sent.');
  }

  async function resetPassword(event: React.FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    if (!recoveryReady) { setError('Open the password reset link from your email to continue.'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (password !== confirmPassword) { setError('Passwords do not match.'); return; }
    setBusy(true); setError(''); setNotice('');
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) { setError('Password could not be updated. Please request a new reset link.'); return; }
    setNotice('Password updated. You can now sign in.');
    await supabase.auth.signOut();
    setMode('signin');
    setPassword('');
    setConfirmPassword('');
  }

  async function signInWithGoogle() {
    if (!supabase || !googleEnabled) return;
    setBusy(true); setError('');
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        queryParams: { prompt: 'select_account' },
      },
    });
    if (authError) {
      setError('Google sign-in could not be started. Please try again later.');
      setBusy(false);
    }
  }

  return (
    <main className="relative min-h-screen bg-void lg:grid lg:grid-cols-2">
      <section className="relative hidden overflow-hidden border-r border-[color:var(--line)] p-10 lg:flex lg:flex-col lg:justify-between xl:p-14">
        <Link href="/welcome" aria-label="VEYRA STUDIO welcome" className="relative z-10 inline-flex w-fit">
          <Logo />
        </Link>
        <ApertureField
          muted
          className="pointer-events-none absolute -right-[32%] top-1/2 h-[880px] w-[880px] -translate-y-1/2 opacity-60"
        />
        <div className="relative z-10 max-w-md">
          <SectionLabel>Client access / Secure entry</SectionLabel>
          <p className="mt-7 font-display text-display-sm font-medium leading-[1.02] text-bone">
            Built quietly.
            <br />
            <span className="editorial-emphasis">Accessed deliberately.</span>
          </p>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-ash">
            A private workspace for studio clients and collaborators. Sign in to continue to your projects, conversations,
            and shared materials.
          </p>
        </div>
        <p className="relative z-10 max-w-xs font-mono text-[0.58rem] uppercase leading-relaxed tracking-[0.16em] text-mercury-500">
          VEYRA Studio / Access is limited to invited clients and collaborators
        </p>
      </section>

      <section className="relative flex min-h-screen items-center justify-center px-gutter py-14">
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, y: reduced ? 0 : 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.52, ease: [0.16, 1, 0.3, 1] as const }}
        >
          <div className="mb-9 flex items-center justify-between lg:hidden">
            <Link href="/welcome" aria-label="VEYRA STUDIO welcome">
              <Logo />
            </Link>
            <Link href="/welcome" className="link-editorial inline-flex items-center gap-2 text-xs text-ash">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Welcome
            </Link>
          </div>

          <Link
            href="/welcome"
            className="link-editorial mb-10 hidden items-center gap-2 text-xs text-ash transition-colors duration-180 hover:text-bone lg:inline-flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Back to welcome
          </Link>

          <div className="border border-[color:var(--line)] bg-obsidian p-7 md:p-9">
            <div className="flex h-10 w-10 items-center justify-center border border-ember-400/30 bg-ember-400/10 text-ember-300">
              <LockKeyhole className="h-4 w-4" aria-hidden />
            </div>
            <h1 className="mt-6 font-display text-3xl font-medium tracking-[-0.03em] text-bone">
              {mode === 'forgot' || mode === 'reset' ? 'Reset password' : 'Sign in'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ash">
              {mode === 'forgot'
                ? 'Enter your email and we’ll send a secure password reset link.'
                : mode === 'reset'
                  ? 'Set a new password for your account.'
                  : 'Sign in to your VEYRA STUDIO account.'}
            </p>

            {!configured && (
              <p className="mt-6 border border-amber-400/25 bg-amber-400/10 p-4 text-xs leading-relaxed text-amber-200">
                Sign-in is not configured yet. Please try again later.
              </p>
            )}

            <form className="mt-7 space-y-5" noValidate onSubmit={(event) => {
              if (mode === 'signin') void signIn(event);
              else if (mode === 'forgot') void forgotPassword(event);
              else void resetPassword(event);
            }}>
              {mode !== 'reset' && (
                <div>
                  <label htmlFor="email" className="field-label">Email address</label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    className="field"
                    value={email}
                    placeholder="you@example.com"
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>
              )}

              {mode !== 'forgot' && (
                <div>
                  <label htmlFor="password" className="field-label">{mode === 'reset' ? 'New password' : 'Password'}</label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                      required
                      className="field pr-12"
                      value={password}
                      placeholder={mode === 'signin' ? 'Your password' : 'At least 8 characters'}
                      onChange={(event) => setPassword(event.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-mercury-500 transition-colors duration-180 hover:text-bone"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              )}

              {mode === 'reset' && (
                <div>
                  <label htmlFor="confirm-password" className="field-label">Confirm password</label>
                  <div className="relative">
                    <input
                      id="confirm-password"
                      type={showConfirm ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      className="field pr-12"
                      value={confirmPassword}
                      placeholder="Re-enter your password"
                      onChange={(event) => setConfirmPassword(event.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-mercury-500 transition-colors duration-180 hover:text-bone"
                      aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              )}

              {mode === 'reset' && !recoveryReady && (
                <p className="text-xs leading-relaxed text-amber-200">Open the password reset link from your email to set a new password.</p>
              )}

              {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
              {notice && <p role="status" className="text-sm text-emerald-300">{notice}</p>}

              <button type="submit" className="btn-primary w-full" disabled={busy || !configured || (mode === 'reset' && !recoveryReady)}>
                {busy ? 'Please wait…' : mode === 'forgot' ? 'Send reset link' : mode === 'reset' ? 'Update password' : 'Sign in'}
              </button>
            </form>

            {mode === 'signin' && (
              <button
                type="button"
                onClick={() => switchMode('forgot')}
                className="link-editorial mt-5 text-xs text-ash transition-colors duration-180 hover:text-bone"
              >
                Forgot password?
              </button>
            )}
            {(mode === 'forgot' || mode === 'reset') && (
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="link-editorial mt-5 text-xs text-ash transition-colors duration-180 hover:text-bone"
              >
                Back to sign in
              </button>
            )}

            {googleEnabled && configured && mode !== 'forgot' && mode !== 'reset' && (
              <div className="mt-7">
                <div className="flex items-center gap-3 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-mercury-500">
                  <span className="h-px flex-1 bg-[color:var(--line)]" />
                  <span>or</span>
                  <span className="h-px flex-1 bg-[color:var(--line)]" />
                </div>
                <button type="button" onClick={() => void signInWithGoogle()} className="btn-secondary mt-4 w-full" disabled={busy}>
                  Continue with Google
                </button>
              </div>
            )}

            <p className="mt-8 border-t border-[color:var(--line)] pt-6 text-xs leading-relaxed text-mercury-500">
              Accounts are created by the studio. Client workspace access is assigned after approval.
            </p>
          </div>
        </motion.div>
      </section>
    </main>
  );
}
