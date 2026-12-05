'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ChevronDown, Eye, EyeOff, LockKeyhole, ShieldCheck } from 'lucide-react';
import type { ZodError } from 'zod';
import { Logo } from '@/components/brand/Logo';
import { isGoogleOAuthEnabled } from '@/lib/env';
import { DEFAULT_PHONE_COUNTRY, getDialCode, getPhoneCountryOptions, phonePlaceholder } from '@/lib/phone';
import { getBrowserSupabase } from '@/lib/supabase/client';
import { authForgotPasswordSchema, authSignInSchema, authSignUpSchema } from '@/lib/validation';
import { cn, safeNextPath, safeSitePath } from '@/lib/utils';

const ERRORS: Record<string, string> = {
  unauthorized: 'Please sign in to continue.',
  'not-configured': 'Sign-in is not configured. Please try again later.',
  'missing-code': 'The sign-in link is invalid or incomplete. Please try again.',
  'auth-failed': 'Sign-in could not be completed. Please try again.',
  unavailable: 'Sign-in is temporarily unavailable. Please try again.',
  'workspace-pending': 'Your account is signed in, but client workspace access has not been assigned yet. Please contact the studio.',
};

type Mode = 'signin' | 'signup' | 'forgot' | 'reset';

export function LoginPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reduced = useReducedMotion();
  const requestedMode = searchParams.get('mode');
  const initialMode: Mode = requestedMode === 'signup' ? 'signup' : requestedMode === 'reset' ? 'reset' : 'signin';
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneCountry, setPhoneCountry] = useState<string>(DEFAULT_PHONE_COUNTRY);
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [recoveryReady, setRecoveryReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState(ERRORS[searchParams.get('error') ?? ''] ?? '');
  const [notice, setNotice] = useState('');
  const signupLock = useRef(false);
  const phoneCountries = useMemo(() => getPhoneCountryOptions(), []);
  const selectedDialCode = getDialCode(phoneCountry) ?? '+91';
  const supabase = getBrowserSupabase();
  const googleEnabled = isGoogleOAuthEnabled();
  const nextParam = searchParams.get('next');
  const siteNextPath = safeSitePath(nextParam);
  const nextPath = safeNextPath(nextParam, '/admin') ?? safeNextPath(nextParam, '/client') ?? siteNextPath ?? '/';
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
    setFieldErrors({});
    setPassword('');
    setConfirmPassword('');
  }

  function clearFieldError(key: string) {
    setFieldErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function collectFieldErrors(error: ZodError): Record<string, string> {
    const next: Record<string, string> = {};
    for (const issue of error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!next[key]) next[key] = issue.message;
    }
    return next;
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

  async function signUp(event: React.FormEvent) {
    event.preventDefault();
    if (!supabase || signupLock.current) return;
    const parsed = authSignUpSchema.safeParse({
      full_name: fullName,
      email,
      phone,
      phone_country: phoneCountry,
      password,
      confirm_password: confirmPassword,
      privacy_consent: privacyConsent,
    });
    if (!parsed.success) {
      const nextErrors = collectFieldErrors(parsed.error);
      setFieldErrors(nextErrors);
      setError(Object.values(nextErrors)[0] ?? 'Check your details and try again.');
      return;
    }

    signupLock.current = true;
    setBusy(true); setError(''); setNotice(''); setFieldErrors({});
    try {
      const { data, error: authError } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          data: {
            full_name: parsed.data.full_name,
            phone: parsed.data.phone,
            phone_country: parsed.data.phone_country,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      if (authError) {
        setError('Account could not be created. Please check your details or sign in if you already have an account.');
        return;
      }
      if (data.session) {
        setNotice('Account created and signed in. Client workspace access is assigned by the studio after review.');
        router.push(siteNextPath && !siteNextPath.startsWith('/admin') && !siteNextPath.startsWith('/client') ? siteNextPath : '/');
        router.refresh();
        return;
      }
      setNotice('Account created. Check your email to confirm your account. Workspace access is assigned by the studio after review.');
    } finally {
      signupLock.current = false;
      setBusy(false);
    }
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
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-16">
      <div className="grid-noise pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[620px] -translate-x-1/2 rounded-full bg-electric-500/[0.1] blur-[140px]" />
      <div className="pointer-events-none absolute right-[6%] bottom-[4%] h-[360px] w-[360px] rounded-full bg-violet-500/[0.08] blur-[130px]" />
      <motion.div
        className={cn('relative w-full', mode === 'signup' ? 'max-w-xl' : 'max-w-md')}
        initial={{ opacity: 0, y: reduced ? 0 : 20, scale: reduced ? 1 : 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reduced ? 0 : 0.75, ease: [0.22, 1, 0.36, 1] as const }}
      >
        <Link href="/welcome" className="mb-10 inline-flex items-center gap-2 text-xs text-chrome-400 hover:text-white"><ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Back to welcome</Link>
        <div className="rounded-2xl border border-white/[0.09] bg-ink-900/90 p-8 backdrop-blur-xl md:p-10">
          <Logo />
          <div className="mt-10 flex h-11 w-11 items-center justify-center rounded-xl border border-electric-400/25 bg-electric-400/10 text-electric-300">
            <LockKeyhole className="h-5 w-5" aria-hidden />
          </div>
          <h1 className="mt-6 font-display text-3xl text-white">
            {mode === 'signup' ? 'Create your account' : mode === 'forgot' || mode === 'reset' ? 'Reset password' : 'Sign in'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-chrome-400">
            {mode === 'signup'
              ? 'Join VEYRA STUDIO with a secure account. Client workspace access is assigned by the studio after review.'
              : mode === 'forgot'
                ? 'Enter your email and we’ll send a secure password reset link.'
                : mode === 'reset'
                  ? 'Set a new password for your account.'
                  : 'Sign in to your VEYRA STUDIO account.'}
          </p>

          {!configured && (
            <p className="mt-6 rounded-lg border border-amber-400/20 bg-amber-400/10 p-4 text-xs leading-relaxed text-amber-200">
              Sign-in is not configured yet. Please try again later.
            </p>
          )}

          {mode !== 'forgot' && mode !== 'reset' && (
            <div className="mt-8 grid grid-cols-2 gap-2 rounded-xl border border-white/[0.08] bg-white/[0.02] p-1">
              <button type="button" onClick={() => switchMode('signin')} className={`rounded-lg px-3 py-2 text-sm transition ${mode === 'signin' ? 'bg-white/[0.08] text-white' : 'text-chrome-400 hover:text-white'}`}>Sign in</button>
              <button type="button" onClick={() => switchMode('signup')} className={`rounded-lg px-3 py-2 text-sm transition ${mode === 'signup' ? 'bg-white/[0.08] text-white' : 'text-chrome-400 hover:text-white'}`}>Create account</button>
            </div>
          )}

          <form className="mt-6 space-y-5" noValidate onSubmit={(event) => {
            if (mode === 'signin') void signIn(event);
            else if (mode === 'signup') void signUp(event);
            else if (mode === 'forgot') void forgotPassword(event);
            else void resetPassword(event);
          }}>
            {mode === 'signup' && (
              <div>
                <label htmlFor="full-name" className="field-label">Full name</label>
                <input
                  id="full-name"
                  type="text"
                  autoComplete="name"
                  required
                  className={cn('field', fieldErrors.full_name && 'border-red-400/60 focus:border-red-400/70 focus:ring-red-400/20')}
                  value={fullName}
                  aria-invalid={Boolean(fieldErrors.full_name)}
                  aria-describedby={fieldErrors.full_name ? 'full-name-error' : undefined}
                  placeholder="Your full name"
                  onChange={(event) => { setFullName(event.target.value); clearFieldError('full_name'); }}
                />
                {fieldErrors.full_name && <p id="full-name-error" className="mt-2 text-xs text-red-300">{fieldErrors.full_name}</p>}
              </div>
            )}
            {mode !== 'reset' && (
              <div>
                <label htmlFor="email" className="field-label">Email address</label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  className={cn('field', fieldErrors.email && 'border-red-400/60 focus:border-red-400/70 focus:ring-red-400/20')}
                  value={email}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                  placeholder="you@example.com"
                  onChange={(event) => { setEmail(event.target.value); clearFieldError('email'); }}
                />
                {fieldErrors.email && <p id="email-error" className="mt-2 text-xs text-red-300">{fieldErrors.email}</p>}
              </div>
            )}

            {mode === 'signup' && (
              <div>
                <label htmlFor="phone" className="field-label">Phone number</label>
                <div className="flex gap-2">
                  <div className="relative shrink-0">
                    <select
                      aria-label="Country calling code"
                      className="field service-select h-full w-[158px] appearance-none py-3 pr-9"
                      value={phoneCountry}
                      onChange={(event) => { setPhoneCountry(event.target.value); clearFieldError('phone'); }}
                    >
                      {phoneCountries.map((country) => (
                        <option key={country.code} value={country.code}>
                          {country.name} ({country.dialCode})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-chrome-500" aria-hidden />
                  </div>
                  <input
                    id="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    className={cn('field min-w-0 flex-1', fieldErrors.phone && 'border-red-400/60 focus:border-red-400/70 focus:ring-red-400/20')}
                    value={phone}
                    aria-invalid={Boolean(fieldErrors.phone)}
                    aria-describedby={fieldErrors.phone ? 'phone-error' : 'phone-help'}
                    placeholder={phonePlaceholder(phoneCountry)}
                    onChange={(event) => { setPhone(event.target.value); clearFieldError('phone'); }}
                  />
                </div>
                {fieldErrors.phone ? (
                  <p id="phone-error" className="mt-2 text-xs text-red-300">{fieldErrors.phone}</p>
                ) : (
                  <p id="phone-help" className="mt-2 flex items-center gap-1.5 text-[0.68rem] leading-relaxed text-chrome-500">
                    <ShieldCheck className="h-3.5 w-3.5 text-electric-300/80" aria-hidden />
                    Stored securely in international format. Selected code: {selectedDialCode}.
                  </p>
                )}
              </div>
            )}

            {(mode === 'signin' || mode === 'signup' || mode === 'reset') && (
              <div>
                <label htmlFor="password" className="field-label">{mode === 'reset' ? 'New password' : 'Password'}</label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                    required
                    className={cn('field pr-12', fieldErrors.password && 'border-red-400/60 focus:border-red-400/70 focus:ring-red-400/20')}
                    value={password}
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={fieldErrors.password ? 'password-error' : mode === 'signup' ? 'password-help' : undefined}
                    placeholder={mode === 'signin' ? 'Your password' : 'At least 8 characters'}
                    onChange={(event) => { setPassword(event.target.value); clearFieldError('password'); clearFieldError('confirm_password'); }}
                  />
                  <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-chrome-400 hover:text-white" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {fieldErrors.password ? (
                  <p id="password-error" className="mt-2 text-xs text-red-300">{fieldErrors.password}</p>
                ) : mode === 'signup' ? (
                  <p id="password-help" className="mt-2 text-[0.68rem] text-chrome-500">Use at least 8 characters.</p>
                ) : null}
              </div>
            )}

            {(mode === 'signup' || mode === 'reset') && (
              <div>
                <label htmlFor="confirm-password" className="field-label">Confirm password</label>
                <div className="relative">
                  <input
                    id="confirm-password"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    className={cn('field pr-12', fieldErrors.confirm_password && 'border-red-400/60 focus:border-red-400/70 focus:ring-red-400/20')}
                    value={confirmPassword}
                    aria-invalid={Boolean(fieldErrors.confirm_password)}
                    aria-describedby={fieldErrors.confirm_password ? 'confirm-password-error' : undefined}
                    placeholder="Re-enter your password"
                    onChange={(event) => { setConfirmPassword(event.target.value); clearFieldError('confirm_password'); }}
                  />
                  <button type="button" onClick={() => setShowConfirm((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-chrome-400 hover:text-white" aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}>
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {fieldErrors.confirm_password && <p id="confirm-password-error" className="mt-2 text-xs text-red-300">{fieldErrors.confirm_password}</p>}
              </div>
            )}

            {mode === 'signup' && (
              <div>
                <label className="flex items-start gap-3 text-xs leading-relaxed text-chrome-400">
                  <input
                    type="checkbox"
                    checked={privacyConsent}
                    onChange={(event) => { setPrivacyConsent(event.target.checked); clearFieldError('privacy_consent'); }}
                    className="mt-0.5 h-4 w-4 rounded border-white/20 bg-white/5"
                    required
                    aria-invalid={Boolean(fieldErrors.privacy_consent)}
                  />
                  <span>I agree to the <Link href="/privacy" className="text-white underline decoration-white/30 hover:decoration-white">Privacy Policy</Link>.</span>
                </label>
                {fieldErrors.privacy_consent && <p className="mt-2 text-xs text-red-300">{fieldErrors.privacy_consent}</p>}
              </div>
            )}

            {mode === 'reset' && !recoveryReady && (
              <p className="text-xs leading-relaxed text-amber-200">Open the password reset link from your email to set a new password.</p>
            )}

            {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
            {notice && <p role="status" className="text-sm text-emerald-300">{notice}</p>}

            <button type="submit" className="btn-primary w-full" disabled={busy || !configured || (mode === 'reset' && !recoveryReady)}>
              {busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : mode === 'forgot' ? 'Send reset link' : mode === 'reset' ? 'Update password' : 'Sign in'}
            </button>
          </form>

          {mode === 'signup' && (
            <p className="mt-6 text-center text-sm text-chrome-400">
              Already have an account?{' '}
              <button type="button" onClick={() => switchMode('signin')} className="font-medium text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white">
                Sign in
              </button>
            </p>
          )}
          {mode === 'signin' && (
            <button type="button" onClick={() => switchMode('forgot')} className="mt-4 text-xs text-chrome-400 hover:text-white">Forgot password?</button>
          )}
          {(mode === 'forgot' || mode === 'reset') && (
            <button type="button" onClick={() => switchMode('signin')} className="mt-4 text-xs text-chrome-400 hover:text-white">Back to sign in</button>
          )}

          {googleEnabled && configured && mode !== 'forgot' && mode !== 'reset' && (
            <div className="mt-6">
              <div className="flex items-center gap-3 text-[0.65rem] uppercase tracking-[0.16em] text-chrome-500">
                <span className="h-px flex-1 bg-white/[0.08]" />
                <span>or</span>
                <span className="h-px flex-1 bg-white/[0.08]" />
              </div>
              <button type="button" onClick={() => void signInWithGoogle()} className="btn-secondary mt-4 w-full" disabled={busy}>
                Continue with Google
              </button>
            </div>
          )}

          <p className="mt-8 border-t border-white/[0.07] pt-6 text-xs leading-relaxed text-chrome-500">
            New accounts do not receive admin or client workspace access automatically. Client workspace access is assigned by the studio.
          </p>
        </div>
      </motion.div>
    </main>
  );
}
