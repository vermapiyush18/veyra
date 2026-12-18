'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff, LockKeyhole, ShieldAlert, UserPlus } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { LoginChamber } from '@/components/login/LoginChamber';
import { LoginChamberPoster } from '@/components/login/LoginChamberPoster';
import { isGoogleOAuthEnabled } from '@/lib/env';
import { safeWelcomeReturn } from '@/lib/gateway';
import { DEFAULT_PHONE_COUNTRY, getDialCode, getPhoneCountryOptions } from '@/lib/phone';
import { getBrowserSupabase } from '@/lib/supabase/client';
import { authForgotPasswordSchema, authSignInSchema, authSignUpSchema } from '@/lib/validation';
import { safeNextPath, safeSitePath } from '@/lib/utils';
import styles from './LoginPageClient.module.css';

const CONFIG_ERROR_MESSAGE = 'Secure access is not configured in this environment. Please contact the studio.';

const ERRORS: Record<string, string> = {
  unauthorized: 'Please sign in to continue.',
  'not-configured': CONFIG_ERROR_MESSAGE,
  'missing-code': 'The sign-in link is invalid or incomplete. Please try again.',
  'auth-failed': 'Sign-in could not be completed. Please try again.',
  unavailable: 'Sign-in is temporarily unavailable. Please try again.',
  'workspace-pending':
    'Your account is signed in, but client workspace access has not been assigned yet. Please contact the studio.',
};

type Mode = 'signin' | 'signup' | 'forgot' | 'reset';

type AuthFailure = {
  code?: string;
  message?: string;
};

function signInFailureMessage(error: AuthFailure): string {
  const message = error.message?.toLowerCase() ?? '';
  if (/email.*not.*confirmed|confirm.*email/.test(message)) {
    return 'Please confirm your email address before signing in. Check your inbox for the confirmation link.';
  }
  if (/rate limit|too many|over_request/.test(message) || /rate_limit/.test(error.code ?? '')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  return 'Sign-in failed. Check your email and password.';
}

function signUpFailureMessage(error: AuthFailure): string {
  const message = error.message?.toLowerCase() ?? '';
  if (/disabled|not allowed|signups? not/.test(message)) {
    return 'New account registration is currently closed. Please contact the studio.';
  }
  if (error.code === 'user_already_exists' || /already registered|already exists/.test(message)) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (/rate limit|too many/.test(message)) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  return 'Account could not be created. Please check your details and try again.';
}

function revealStyle(index: number): CSSProperties {
  return { animationDelay: `${index * 55}ms` };
}

export function LoginPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reduced = useReducedMotion();
  const requestedMode = searchParams.get('mode');
  const initialMode: Mode =
    requestedMode === 'reset' ? 'reset' : requestedMode === 'signup' ? 'signup' : 'signin';
  const [mode, setMode] = useState<Mode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneCountry, setPhoneCountry] = useState<string>(DEFAULT_PHONE_COUNTRY);
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [recoveryReady, setRecoveryReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(ERRORS[searchParams.get('error') ?? ''] ?? '');
  const [notice, setNotice] = useState('');
  const [compact, setCompact] = useState<boolean | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const modeSettled = useRef(false);
  const supabase = getBrowserSupabase();
  const googleEnabled = isGoogleOAuthEnabled();
  const nextParam = searchParams.get('next');
  const welcomeReturnPath = safeWelcomeReturn(nextParam);
  const siteNextPath = safeSitePath(nextParam);
  const nextPath =
    welcomeReturnPath ??
    safeNextPath(nextParam, '/admin') ??
    safeNextPath(nextParam, '/client') ??
    siteNextPath ??
    '/';
  const configured = Boolean(supabase);
  const missingConfigKeys = [
    !process.env.NEXT_PUBLIC_SUPABASE_URL && 'NEXT_PUBLIC_SUPABASE_URL',
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && 'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  ].filter((key): key is string => Boolean(key));
  const countryOptions = getPhoneCountryOptions();
  const dialCode = getDialCode(phoneCountry) ?? '';
  const passwordLabel = mode === 'reset' ? 'New password' : 'Password';
  const backHref = welcomeReturnPath ?? '/welcome';
  const visibleError = !configured && error === CONFIG_ERROR_MESSAGE ? '' : error;

  useEffect(() => {
    const err = searchParams.get('error');
    if (err && ERRORS[err]) setError(ERRORS[err]);
  }, [searchParams]);

  // Only one Logo may be mounted at a time: the locked sigil uses fixed SVG
  // gradient IDs, and a second, hidden copy would capture those paint servers.
  useEffect(() => {
    const query = window.matchMedia('(max-width: 1023px)');
    const update = () => setCompact(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  // Moving between sign in, sign up and recovery replaces the action that
  // opened the mode; park focus on the new heading so keyboard and screen
  // reader users continue from the top of the changed panel.
  useEffect(() => {
    if (!modeSettled.current) {
      modeSettled.current = true;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
  }, [mode]);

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
      setError(signInFailureMessage(authError ?? {}));
      return;
    }
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).maybeSingle();
    const role = profile?.role ?? 'viewer';
    setBusy(false);
    if (welcomeReturnPath) {
      router.push(welcomeReturnPath);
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
    router.push(
      siteNextPath && !siteNextPath.startsWith('/admin') && !siteNextPath.startsWith('/client')
        ? siteNextPath
        : '/',
    );
    router.refresh();
  }

  async function signUp(event: React.FormEvent) {
    event.preventDefault();
    if (!supabase) return;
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
      setError(parsed.error.issues[0]?.message ?? 'Check your details and try again.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    const returnTo = welcomeReturnPath ?? '/welcome';
    const { data, error: authError } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: {
          full_name: parsed.data.full_name,
          phone: parsed.data.phone,
          phone_country: parsed.data.phone_country,
        },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(returnTo)}`,
      },
    });
    setBusy(false);
    if (authError) {
      setError(signUpFailureMessage(authError));
      return;
    }
    if (data.session) {
      router.push(returnTo);
      router.refresh();
      return;
    }
    setNotice(
      'Account created. Check your email for a confirmation link to finish creating your account, then return to the Welcome.',
    );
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

  const heading =
    mode === 'signup' ? 'Create account' : mode === 'forgot' || mode === 'reset' ? 'Reset password' : 'Sign in';
  const description =
    mode === 'forgot'
      ? 'Enter your email and we’ll send a secure password reset link.'
      : mode === 'reset'
        ? 'Set a new password for your account.'
        : mode === 'signup'
          ? 'Create your VEYRA STUDIO account to open the gateway.'
          : 'Sign in to your VEYRA STUDIO account.';
  const submitLabel = busy
    ? 'Please wait…'
    : mode === 'forgot'
      ? 'Send reset link'
      : mode === 'reset'
        ? 'Update password'
        : mode === 'signup'
          ? 'Create account'
          : 'Sign in';

  return (
    <main className={styles.page} aria-labelledby="login-heading">
      <div className={styles.atmosphere} aria-hidden="true">
        {compact === true && <LoginChamberPoster className={styles.mobilePoster} />}
      </div>

      <div className={styles.layout}>
        <section className={styles.cinematic} aria-label="The Intelligence Chamber">
          <div className={styles.chamberMount} aria-hidden="true">
            <LoginChamber />
          </div>

          <header className={styles.cinematicTop}>
            <Link href="/welcome" aria-label="VEYRA STUDIO welcome" className={styles.brandLink}>
              {compact !== true && <Logo />}
            </Link>
            <span className={styles.chamberCode}>Chamber 01 / Secure</span>
          </header>

          <div className={styles.copy}>
            <p className={styles.eyebrow}>Access / Private studio</p>
            <h2 className={styles.headline}>
              Built quietly.
              <span className={styles.headlineSerif}>Engineered beyond ordinary.</span>
            </h2>
            <p className={styles.support}>
              Secure access to VEYRA STUDIO projects, intelligent systems and private collaboration.
            </p>
          </div>

          <footer className={styles.cinematicFoot}>
            <span>Veyra Studio / Intelligence Chamber</span>
            <span className={styles.status}>
              <i className={styles.statusDot} aria-hidden="true" />
              System online
            </span>
          </footer>
        </section>

        <section className={styles.access} aria-labelledby="login-heading">
          <div className={styles.mobileTop}>
            <Link href="/welcome" aria-label="VEYRA STUDIO welcome" className={styles.mobileBrand}>
              {compact === true && <Logo showWordmark={false} />}
              <span className={styles.mobileBrandMeta}>Veyra Studio / Secure access</span>
            </Link>
            <Link href={backHref} className={styles.mobileBack}>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Welcome
            </Link>
          </div>

          <div className={styles.mobileIntro}>
            <p className={styles.mobileEyebrow}>Access / Private studio</p>
            <p className={styles.mobileHeadline}>
              Built quietly. <em>Engineered beyond ordinary.</em>
            </p>
          </div>

          <motion.div
            className={styles.panel}
            initial={reduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduced ? 0 : 0.68, ease: [0.16, 1, 0.3, 1] as const }}
          >
            <div className={styles.panelFrame}>
              <div className={styles.panelMeta}>
                <p className={styles.panelEyebrow}>Secure access / 02</p>
                <Link href={backHref} className={styles.backLink}>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Welcome
                </Link>
              </div>

              <div className={styles.accessMark} aria-hidden="true">
                {mode === 'signup' ? <UserPlus className="h-4 w-4" /> : <LockKeyhole className="h-4 w-4" />}
              </div>

              <h1 id="login-heading" ref={headingRef} tabIndex={-1} className={styles.title}>
                {heading}
              </h1>
              <p className={styles.description}>{description}</p>

              {!configured && (
                <div className={styles.configNotice} role="alert">
                  <ShieldAlert className={`${styles.configIcon} h-4 w-4`} aria-hidden="true" />
                  <div>
                    <span className={styles.configTitle}>Secure access unavailable</span>
                    <p className={styles.configBody}>
                      This environment is not connected to Supabase. Authentication is disabled until the deployment
                      credentials are configured.
                    </p>
                    {missingConfigKeys.length > 0 && (
                      <span className={styles.configHint}>Missing: {missingConfigKeys.join(' · ')}</span>
                    )}
                  </div>
                </div>
              )}

              <form
                className={styles.form}
                noValidate
                aria-busy={busy}
                onSubmit={(event) => {
                  if (mode === 'signin') void signIn(event);
                  else if (mode === 'signup') void signUp(event);
                  else if (mode === 'forgot') void forgotPassword(event);
                  else void resetPassword(event);
                }}
              >
                {mode === 'signup' && (
                  <div className={`${styles.field} ${styles.reveal}`} style={revealStyle(0)}>
                    <label htmlFor="full-name" className={styles.fieldLabel}>
                      Full name
                    </label>
                    <input
                      id="full-name"
                      type="text"
                      autoComplete="name"
                      required
                      aria-describedby={visibleError ? 'auth-error' : undefined}
                      className={styles.input}
                      value={fullName}
                      placeholder="Your full name"
                      onChange={(event) => setFullName(event.target.value)}
                    />
                  </div>
                )}

                {mode !== 'reset' && (
                  <div className={`${styles.field} ${styles.reveal}`} style={revealStyle(mode === 'signup' ? 1 : 0)}>
                    <label htmlFor="email" className={styles.fieldLabel}>
                      Email address
                    </label>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      required
                      aria-describedby={visibleError ? 'auth-error' : undefined}
                      className={styles.input}
                      value={email}
                      placeholder="you@example.com"
                      onChange={(event) => setEmail(event.target.value)}
                    />
                  </div>
                )}

                {mode === 'signup' && (
                  <>
                    <div className={`${styles.field} ${styles.reveal}`} style={revealStyle(2)}>
                      <label htmlFor="phone-country" className={styles.fieldLabel}>
                        Phone country
                      </label>
                      <select
                        id="phone-country"
                        className={styles.select}
                        value={phoneCountry}
                        onChange={(event) => setPhoneCountry(event.target.value)}
                      >
                        {countryOptions.map((option) => (
                          <option key={option.code} value={option.code}>
                            {option.name} ({option.dialCode})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className={`${styles.field} ${styles.reveal}`} style={revealStyle(3)}>
                      <label htmlFor="phone" className={styles.fieldLabel}>
                        Phone number{dialCode ? ` (${dialCode})` : ''}
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        required
                        aria-describedby={visibleError ? 'auth-error' : undefined}
                        className={styles.input}
                        value={phone}
                        placeholder="Your phone number"
                        onChange={(event) => setPhone(event.target.value)}
                      />
                    </div>
                  </>
                )}

                {mode !== 'forgot' && (
                  <div className={`${styles.field} ${styles.reveal}`} style={revealStyle(mode === 'signup' ? 4 : 1)}>
                    <label htmlFor="password" className={styles.fieldLabel}>
                      {passwordLabel}
                    </label>
                    <div className={styles.inputShell}>
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                        required
                        aria-describedby={visibleError ? 'auth-error' : undefined}
                        className={`${styles.input} ${styles.inputWithAction}`}
                        value={password}
                        placeholder={mode === 'signin' ? 'Your password' : 'At least 8 characters'}
                        onChange={(event) => setPassword(event.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((value) => !value)}
                        className={styles.passwordToggle}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        aria-pressed={showPassword}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                )}

                {(mode === 'reset' || mode === 'signup') && (
                  <div className={`${styles.field} ${styles.reveal}`} style={revealStyle(mode === 'signup' ? 5 : 1)}>
                    <label htmlFor="confirm-password" className={styles.fieldLabel}>
                      Confirm password
                    </label>
                    <div className={styles.inputShell}>
                      <input
                        id="confirm-password"
                        type={showConfirm ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        aria-describedby={visibleError ? 'auth-error' : undefined}
                        className={`${styles.input} ${styles.inputWithAction}`}
                        value={confirmPassword}
                        placeholder="Re-enter your password"
                        onChange={(event) => setConfirmPassword(event.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((value) => !value)}
                        className={styles.passwordToggle}
                        aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                        aria-pressed={showConfirm}
                      >
                        {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                )}

                {mode === 'signup' && (
                  <label className={`${styles.checkboxRow} ${styles.reveal}`} style={revealStyle(6)}>
                    <input
                      type="checkbox"
                      required
                      checked={privacyConsent}
                      onChange={(event) => setPrivacyConsent(event.target.checked)}
                      className={styles.checkbox}
                    />
                    <span>
                      I agree to the{' '}
                      <Link
                        href="/privacy"
                        onClick={(event) => event.stopPropagation()}
                        className={styles.inlineLink}
                      >
                        Privacy Policy
                      </Link>{' '}
                      and consent to VEYRA STUDIO storing my details to manage my account.
                    </span>
                  </label>
                )}

                {mode === 'reset' && !recoveryReady && (
                  <p className={styles.resetHint}>Open the password reset link from your email to set a new password.</p>
                )}

                {visibleError && (
                  <motion.p
                    key={visibleError}
                    id="auth-error"
                    role="alert"
                    className={styles.error}
                    initial={reduced ? false : { opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] as const }}
                  >
                    {visibleError}
                  </motion.p>
                )}

                {notice && (
                  <motion.p
                    key={notice}
                    role="status"
                    className={styles.notice}
                    initial={reduced ? false : { opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] as const }}
                  >
                    {notice}
                  </motion.p>
                )}

                <button
                  type="submit"
                  className={styles.submit}
                  disabled={busy || !configured || (mode === 'reset' && !recoveryReady)}
                  aria-busy={busy}
                >
                  {busy && <span className={styles.spinner} aria-hidden="true" />}
                  {submitLabel}
                </button>
              </form>

              {mode === 'signin' && (
                <div className={styles.linkRow}>
                  <button type="button" onClick={() => switchMode('forgot')} className={styles.textButton}>
                    Forgot password?
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className={`${styles.textButton} ${styles.textButtonStrong}`}
                  >
                    Create account
                  </button>
                </div>
              )}
              {mode === 'signup' && (
                <button type="button" onClick={() => switchMode('signin')} className={`${styles.textButton} ${styles.linkRow}`}>
                  Already have an account? Sign in
                </button>
              )}
              {(mode === 'forgot' || mode === 'reset') && (
                <button type="button" onClick={() => switchMode('signin')} className={`${styles.textButton} ${styles.linkRow}`}>
                  Back to sign in
                </button>
              )}

              {googleEnabled && configured && (mode === 'signin' || mode === 'signup') && (
                <>
                  <div className={styles.divider}>or continue with</div>
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className={styles.googleButton}
                    disabled={busy}
                  >
                    Continue with Google
                  </button>
                </>
              )}

              <p className={styles.finePrint}>
                New accounts start with standard access. Studio and client workspace permissions are assigned by the
                studio after review. Protected by Supabase authentication.
              </p>
            </div>
          </motion.div>
        </section>
      </div>
    </main>
  );
}
