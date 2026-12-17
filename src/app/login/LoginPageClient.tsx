'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { HearthLogo } from '@/components/hearth/HearthLogo';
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

export function LoginPageClient({
  studioName = 'Veyra Studio',
  customLogo = null,
}: {
  studioName?: string;
  customLogo?: string | null;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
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
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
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
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Check your details and try again.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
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
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Enter a valid email.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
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
    if (!recoveryReady) {
      setError('Open the password reset link from your email to continue.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError('Password could not be updated. Please request a new reset link.');
      return;
    }
    setNotice('Password updated. You can now sign in.');
    await supabase.auth.signOut();
    setMode('signin');
    setPassword('');
    setConfirmPassword('');
  }

  async function signInWithGoogle() {
    if (!supabase || !googleEnabled) return;
    setBusy(true);
    setError('');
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

  const heading = mode === 'forgot' || mode === 'reset' ? 'Reset password' : 'Sign in';
  const description =
    mode === 'forgot'
      ? 'Enter your email and we’ll send a secure password reset link.'
      : mode === 'reset'
        ? 'Set a new password for your account.'
        : 'Sign in to your VEYRA STUDIO account.';

  return (
    <main className="grid min-h-screen bg-hearth-paper lg:grid-cols-[1.02fr_0.98fr]">
      <section className="relative hidden overflow-hidden border-r border-hearth-line bg-hearth-deep p-10 lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_18%_16%,rgba(118,85,139,0.22),transparent_52%),radial-gradient(ellipse_at_82%_22%,rgba(49,91,89,0.2),transparent_48%),radial-gradient(ellipse_at_65%_82%,rgba(180,123,145,0.16),transparent_52%)]"
          aria-hidden
        />
        <div className="h-grain pointer-events-none absolute inset-0 opacity-60" aria-hidden />
        <Link href="/welcome" aria-label={`${studioName} welcome`} className="relative z-10 inline-flex w-fit">
          <HearthLogo studioName={studioName} customLogo={customLogo} />
        </Link>
        <div className="relative z-10 max-w-md">
          <p className="h-label">Client access</p>
          <p className="mt-5 font-hearth-display text-display-md leading-[1.04] text-hearth-ink">
            Built quietly.
            <br />
            Accessed deliberately.
          </p>
          <p className="mt-6 max-w-sm text-[0.95rem] leading-relaxed text-hearth-muted">
            A private workspace for studio clients and collaborators. Sign in to continue to your projects, conversations,
            and shared materials.
          </p>
        </div>
        <p className="relative z-10 max-w-xs text-xs leading-relaxed text-hearth-muted-2">
          {studioName} / Access is limited to invited clients and collaborators.
        </p>
      </section>

      <section className="relative flex min-h-screen items-center justify-center px-5 py-14 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-9 flex items-center justify-between lg:hidden">
            <Link href="/welcome" aria-label={`${studioName} welcome`}>
              <HearthLogo studioName={studioName} customLogo={customLogo} />
            </Link>
            <Link href="/welcome" className="h-link inline-flex items-center gap-2 text-xs">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Welcome
            </Link>
          </div>

          <Link href="/welcome" className="h-link mb-9 hidden items-center gap-2 text-xs lg:inline-flex">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Back to welcome
          </Link>

          <div className="h-card p-7 md:p-9">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-hearth-clay/35 bg-hearth-clay/10 text-hearth-clay-2">
              <LockKeyhole className="h-4 w-4" aria-hidden />
            </div>
            <h1 className="mt-6 font-hearth-display text-3xl leading-tight text-hearth-ink md:text-4xl">{heading}</h1>
            <p className="mt-2 text-sm leading-relaxed text-hearth-muted">{description}</p>

            {!configured && (
              <p className="h-message h-message-warn mt-6">
                Sign-in is not configured yet. Please try again later.
              </p>
            )}

            <form
              className="mt-7 space-y-5"
              noValidate
              onSubmit={(event) => {
                if (mode === 'signin') void signIn(event);
                else if (mode === 'forgot') void forgotPassword(event);
                else void resetPassword(event);
              }}
            >
              {mode !== 'reset' && (
                <div>
                  <label htmlFor="email" className="h-label mb-2 block">
                    Email address
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    className="h-field"
                    value={email}
                    placeholder="you@example.com"
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>
              )}

              {mode !== 'forgot' && (
                <div>
                  <label htmlFor="password" className="h-label mb-2 block">
                    {mode === 'reset' ? 'New password' : 'Password'}
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                      required
                      className="h-field pr-12"
                      value={password}
                      placeholder={mode === 'signin' ? 'Your password' : 'At least 8 characters'}
                      onChange={(event) => setPassword(event.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-hearth-muted-2 transition-colors duration-160 hover:text-hearth-ink"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
                    </button>
                  </div>
                </div>
              )}

              {mode === 'reset' && (
                <div>
                  <label htmlFor="confirm-password" className="h-label mb-2 block">
                    Confirm password
                  </label>
                  <div className="relative">
                    <input
                      id="confirm-password"
                      type={showConfirm ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      className="h-field pr-12"
                      value={confirmPassword}
                      placeholder="Re-enter your password"
                      onChange={(event) => setConfirmPassword(event.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-hearth-muted-2 transition-colors duration-160 hover:text-hearth-ink"
                      aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showConfirm ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
                    </button>
                  </div>
                </div>
              )}

              {mode === 'reset' && !recoveryReady && (
                <p className="h-message h-message-warn">
                  Open the password reset link from your email to set a new password.
                </p>
              )}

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

              <button
                type="submit"
                className="h-btn h-btn-primary w-full"
                disabled={busy || !configured || (mode === 'reset' && !recoveryReady)}
              >
                {busy
                  ? 'Please wait…'
                  : mode === 'forgot'
                    ? 'Send reset link'
                    : mode === 'reset'
                      ? 'Update password'
                      : 'Sign in'}
              </button>
            </form>

            {mode === 'signin' && (
              <button
                type="button"
                onClick={() => switchMode('forgot')}
                className="h-link mt-5 text-xs"
              >
                Forgot password?
              </button>
            )}
            {(mode === 'forgot' || mode === 'reset') && (
              <button type="button" onClick={() => switchMode('signin')} className="h-link mt-5 text-xs">
                Back to sign in
              </button>
            )}

            {googleEnabled && configured && mode !== 'forgot' && mode !== 'reset' && (
              <div className="mt-7">
                <div className="flex items-center gap-3 text-[0.78rem] text-hearth-muted-2">
                  <span className="h-px flex-1 bg-hearth-line" />
                  <span>or</span>
                  <span className="h-px flex-1 bg-hearth-line" />
                </div>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="h-btn h-btn-secondary mt-4 w-full"
                  disabled={busy}
                >
                  Continue with Google
                </button>
              </div>
            )}

            <p className="mt-8 border-t border-hearth-line pt-6 text-xs leading-relaxed text-hearth-muted-2">
              Accounts are created by the studio. Client workspace access is assigned after approval.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
