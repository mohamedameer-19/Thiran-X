import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Lock,
  Mail,
  ShieldAlert,
  ShieldCheck,
  User,
} from 'lucide-react';
import {
  clearPendingOtpStorage,
  getEmailTypoSuggestion,
  getPendingOtpEmail,
  getPendingOtpMeta,
  loginWithCredentials,
  logoutSession,
  registerAccount,
  resendVerificationEmail,
  resetPasswordForEmail,
  sendLoginOtp,
  setAuthIntent,
  setPendingOtpStorage,
  signInWithGoogle,
  verifyEmailOtpCode,
  verifyMfaChallenge,
  verifyResetOtpAndUpdatePassword,
} from '../services/authService';
import { isSupabaseConfigured } from '../lib/supabase';

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

const ROLE_OPTIONS = [
  { id: 'student', label: 'Student', icon: GraduationCap, demoEmail: 'meera.subramanian@mitindia.edu', demoPass: 'Student@123' },
  { id: 'recruiter', label: 'Recruiter', icon: Briefcase, demoEmail: 'arjun.rao@noviqai.com', demoPass: 'Recruiter@123' },
  { id: 'admin', label: 'Admin', icon: ShieldAlert, demoEmail: 'admin@thiranx.in', demoPass: 'Admin@123' },
];

export default function AuthViews({
  mode, // 'login' | 'signup' | 'forgot-password'
  companies = [],
  onNavigate,
  onAuthSuccess,
  onNotify,
  externalError = '',
  onClearExternalError,
  initialOtpEmail = '',
  onClearInitialOtpEmail,
}) {
  const [role, setRole] = useState('student');
  const [signupRoleSelected, setSignupRoleSelected] = useState(false);
  const [loginMethod, setLoginMethod] = useState('password'); // 'password' | 'otp'
  const [suggestSignup, setSuggestSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Registration fields
  const [name, setName] = useState('');
  const [degree, setDegree] = useState('B.Tech Computer Science');
  const [cgpa, setCgpa] = useState('8.2');
  const [batch, setBatch] = useState('2026');
  const [city, setCity] = useState('Bengaluru');
  const [companyId, setCompanyId] = useState(companies?.[0]?.company_id || 'comp-1');
  const [registerNewCompany, setRegisterNewCompany] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newCompanyDomain, setNewCompanyDomain] = useState('');

  // Reset password (OTP flow)
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetConfirmPass, setResetConfirmPass] = useState('');
  const [resetOtpSent, setResetOtpSent] = useState(false);
  const [resetOtpCode, setResetOtpCode] = useState('');

  const [error, setError] = useState(externalError || '');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (externalError) {
      setError(externalError);
      if (/no registered account|account not found/i.test(externalError)) {
        setSuggestSignup(true);
      }
    }
  }, [externalError]);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleOAuthUrl, setGoogleOAuthUrl] = useState('');

  // Two-factor Authenticator challenge state
  const [mfaChallenge, setMfaChallenge] = useState(null);
  const [mfaCode, setMfaCode] = useState('');

  // Email OTP verification challenge state (6-digit OTP only, persisted across remounts)
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState(
    () => (initialOtpEmail || '').trim().toLowerCase() || getPendingOtpEmail()
  );
  const [pendingOtpMeta, setPendingOtpMeta] = useState(() => getPendingOtpMeta());
  const [verifyOtpCode, setVerifyOtpCode] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendingOtp, setResendingOtp] = useState(false);

  const showOtpBox = Boolean(pendingVerifyEmail || getPendingOtpEmail());

  useEffect(() => {
    if (initialOtpEmail) {
      const clean = initialOtpEmail.trim().toLowerCase();
      const storedMeta = getPendingOtpMeta();
      const nextMeta =
        storedMeta && storedMeta.email === clean
          ? storedMeta
          : {
              email: clean,
              method: 'signup',
              isNewSignup: mode === 'signup',
              isExistingAccount: mode !== 'signup',
              isLoginFlow: mode !== 'signup',
              role,
              extra: null,
            };
      setPendingOtpStorage(clean, nextMeta);
      setPendingVerifyEmail(clean);
      setPendingOtpMeta(nextMeta);
      setSuccessMsg(`We sent a 6-digit code to ${clean}. Enter it below to verify your email.`);
      onClearInitialOtpEmail?.();
    }
  }, [initialOtpEmail, onClearInitialOtpEmail, role, mode]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = window.setTimeout(() => setResendCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [resendCooldown]);

  const emailTypo = mode === 'signup' ? getEmailTypoSuggestion(email) : null;

  // Reset OAuth button state on focus/back navigation without clearing an active 6-digit OTP step
  useEffect(() => {
    setGoogleLoading(false);
    setGoogleOAuthUrl('');
    if (mode === 'forgot-password') {
      setResetOtpSent(false);
      setResetOtpCode('');
    }
    const storedOtpEmail = getPendingOtpEmail();
    if (storedOtpEmail && !pendingVerifyEmail) {
      setPendingVerifyEmail(storedOtpEmail);
      const storedMeta = getPendingOtpMeta();
      if (storedMeta) setPendingOtpMeta(storedMeta);
    }
    const resetGoogleState = () => setGoogleLoading(false);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') setGoogleLoading(false);
    };
    window.addEventListener('pageshow', resetGoogleState);
    window.addEventListener('focus', resetGoogleState);
    window.addEventListener('popstate', resetGoogleState);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('pageshow', resetGoogleState);
      window.removeEventListener('focus', resetGoogleState);
      window.removeEventListener('popstate', resetGoogleState);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.clearTimeout(window.__thiranxGoogleResetTimer);
    };
  }, [mode]);

  const handleGoogleSignIn = async () => {
    setError('');
    setSuccessMsg('');
    setGoogleOAuthUrl('');
    const isRegister = mode === 'signup';
    if (isRegister && !signupRoleSelected) {
      setError('Please select a role (Student or Recruiter) above before clicking "Sign up with Google".');
      return;
    }
    setGoogleLoading(true);
    window.clearTimeout(window.__thiranxGoogleResetTimer);
    window.__thiranxGoogleResetTimer = window.setTimeout(() => setGoogleLoading(false), 2500);
    try {
      onClearExternalError?.();
      const selectedRole = role === 'recruiter' ? 'recruiter' : 'student';
      setAuthIntent(isRegister ? 'register' : 'login', selectedRole);
      const result = await signInWithGoogle(selectedRole, { isSignup: isRegister });
      if (result?.blockedInIframe && result?.url) {
        window.clearTimeout(window.__thiranxGoogleResetTimer);
        setGoogleLoading(false);
        setGoogleOAuthUrl(result.url);
      }
    } catch (err) {
      window.clearTimeout(window.__thiranxGoogleResetTimer);
      setError(err.message || 'Unable to start Google Sign-In.');
      setGoogleLoading(false);
    }
  };

  const fillDemo = (demoRole) => {
    setRole(demoRole.id);
    setEmail(demoRole.demoEmail);
    setPassword(demoRole.demoPass);
    setMfaChallenge(null);
    setMfaCode('');
    setError('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuggestSignup(false);
    setSuccessMsg('');
    setLoading(true);
    try {
      if (loginMethod === 'otp') {
        const res = await sendLoginOtp({ email });
        const loginOtpMeta = {
          email: res.email,
          method: 'email',
          isNewSignup: false,
          isExistingAccount: true,
          isLoginFlow: true,
          role,
          extra: null,
        };
        setPendingOtpStorage(res.email, loginOtpMeta);
        setPendingVerifyEmail(res.email);
        setPendingOtpMeta(loginOtpMeta);
        setVerifyOtpCode('');
        setResendCooldown(30);
        setSuccessMsg(`We sent a 6-digit code to ${res.email}.`);
        onNotify?.('6-digit login OTP sent to your email.');
        return;
      }
      const result = await loginWithCredentials({ email, password, expectedRole: role });
      if (result?.requiresMfa) {
        setMfaChallenge(result);
        setMfaCode('');
        return;
      }
      onAuthSuccess(result);
    } catch (err) {
      if (err?.code === 'EMAIL_NOT_CONFIRMED') {
        const targetEmail = err.email || email.trim().toLowerCase();
        const unconfirmedMeta = {
          email: targetEmail,
          method: err.otpMethod || 'signup',
          isNewSignup: false,
          isExistingAccount: true,
          isLoginFlow: true,
          role,
          extra: null,
        };
        setPendingOtpStorage(targetEmail, unconfirmedMeta);
        setPendingVerifyEmail(targetEmail);
        setPendingOtpMeta(unconfirmedMeta);
        setVerifyOtpCode('');
        setResendCooldown(30);
        setError('');
        setSuccessMsg(`We sent a 6-digit code to ${targetEmail}.`);
        return;
      }
      if (
        err?.code === 'ACCOUNT_NOT_FOUND' ||
        err?.code === 'PROFILE_DELETED' ||
        /account not found|no registered account/i.test(err?.message || '')
      ) {
        setSuggestSignup(true);
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmailOtp = async (e) => {
    e.preventDefault();
    const targetEmail = pendingVerifyEmail || getPendingOtpEmail();
    if (!targetEmail) return;
    const meta = pendingOtpMeta || getPendingOtpMeta();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const session = await verifyEmailOtpCode({
        email: targetEmail,
        code: verifyOtpCode,
        expectedRole: meta?.role || role,
        otpMethod: meta?.method || 'signup',
        pendingProfile: meta,
        isLoginFlow: Boolean(meta?.isLoginFlow),
      });
      const signupExtra = meta?.extra || null;
      clearPendingOtpStorage();
      setPendingVerifyEmail('');
      setPendingOtpMeta(null);
      setVerifyOtpCode('');
      setSuggestSignup(false);
      onAuthSuccess(session, signupExtra);
    } catch (err) {
      if (err?.code === 'PROFILE_DELETED') {
        clearPendingOtpStorage();
        setPendingVerifyEmail('');
        setPendingOtpMeta(null);
        setVerifyOtpCode('');
        setSuggestSignup(true);
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!pendingVerifyEmail || resendCooldown > 0 || resendingOtp) return;
    setError('');
    setSuccessMsg('');
    setResendingOtp(true);
    try {
      const res = await resendVerificationEmail(pendingVerifyEmail);
      if (res?.method) {
        setPendingOtpMeta((prev) => (prev ? { ...prev, method: res.method } : prev));
      }
      setResendCooldown(30);
      setSuccessMsg(`A new 6-digit OTP code has been sent to ${pendingVerifyEmail}.`);
      onNotify?.('6-digit OTP resent to your email.');
    } catch (err) {
      setError(err.message || 'Unable to resend OTP. Please try again in a minute.');
    } finally {
      setResendingOtp(false);
    }
  };

  const handleVerifyMfa = async (e) => {
    e.preventDefault();
    if (!mfaChallenge) return;
    setError('');
    setLoading(true);
    try {
      const session = await verifyMfaChallenge({
        factorId: mfaChallenge.factorId,
        code: mfaCode,
        expectedRole: mfaChallenge.expectedRole,
      });
      setMfaChallenge(null);
      setMfaCode('');
      onAuthSuccess(session);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelMfa = async () => {
    setMfaChallenge(null);
    setMfaCode('');
    setError('');
    await logoutSession();
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (role === 'recruiter' && registerNewCompany && (!newCompanyName.trim() || !newCompanyDomain.trim())) {
      setError('Please enter your company name and official corporate domain.');
      return;
    }
    setLoading(true);
    try {
      const result = await registerAccount({
        role,
        name,
        email,
        password,
        degree,
        cgpa,
        batch,
        city,
        companyId: registerNewCompany ? null : companyId,
        newCompanyName: registerNewCompany ? newCompanyName : '',
        newCompanyDomain: registerNewCompany ? newCompanyDomain : '',
      });
      if (result?.requiresEmailConfirmation) {
        const targetEmail = (result.email || email).trim().toLowerCase();
        const nextMeta = {
          email: targetEmail,
          method: result.otpMethod || 'signup',
          isNewSignup: Boolean(result.isNewSignup),
          isExistingAccount: Boolean(result.isExistingAccount),
          isLoginFlow: false,
          role: result.pendingRole || role,
          fullName: result.pendingName || name.trim(),
          profileId: result.pendingProfileId || null,
          companyId: result.pendingCompanyId || null,
          extra: result.extra || null,
        };
        setPendingOtpStorage(targetEmail, nextMeta);
        setPendingVerifyEmail(targetEmail);
        setPendingOtpMeta(nextMeta);
        setVerifyOtpCode('');
        setResendCooldown(30);
        setSuccessMsg(
          result.message || `We sent a 6-digit code to ${targetEmail}.`
        );
        onNotify?.('6-digit OTP sent to your email.');
        return;
      }
      onAuthSuccess(result.session, result.extra);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    // Step 2: Verify 6-digit OTP and set new password (Supabase connected)
    if (isSupabaseConfigured && resetOtpSent) {
      if (resetNewPass !== resetConfirmPass) {
        setError('Passwords do not match.');
        return;
      }
      setLoading(true);
      try {
        await verifyResetOtpAndUpdatePassword({
          email,
          code: resetOtpCode,
          newPassword: resetNewPass,
        });
        setResetOtpSent(false);
        setResetOtpCode('');
        setResetNewPass('');
        setResetConfirmPass('');
        setSuccessMsg('Password updated! You can now sign in with your new password.');
        onNotify?.('Password updated successfully.');
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
      return;
    }

    // Step 1 (or local fallback)
    if (!isSupabaseConfigured && resetNewPass !== resetConfirmPass) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const result = await resetPasswordForEmail({ email, newPassword: resetNewPass });
      if (result?.sentResetOtp) {
        setResetOtpSent(true);
        setResetOtpCode('');
        setResendCooldown(30);
        setSuccessMsg(`A 6-digit reset OTP has been sent to ${result.email}.`);
        onNotify?.('Check your inbox for the 6-digit reset OTP.');
      } else {
        setSuccessMsg('Password updated securely. You can now sign in with your new password.');
        onNotify?.('Password updated successfully.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendResetOtp = async () => {
    if (!email || resendCooldown > 0) return;
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const result = await resetPasswordForEmail({ email });
      if (result?.sentResetOtp) {
        setResendCooldown(30);
        setSuccessMsg(`A new 6-digit reset OTP has been sent to ${result.email}.`);
        onNotify?.('Reset OTP resent.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl py-6">
      <div className="glass-panel grid grid-cols-1 gap-8 rounded-3xl p-6 sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
        {/* Left Brand Context */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/Logo_35f6bb7e.png"
              alt="THIRAN X logo"
              className="h-10 w-10 shrink-0 rounded-full object-cover shadow-[0_6px_18px_-4px_rgba(124,58,237,0.38)]"
            />
            <span className="font-display text-xl font-extrabold tracking-tight text-[#0F172A]">
              THIRAN{' '}
              <span className="bg-gradient-to-br from-[#812BFF] via-[#4F46E5] to-[#06B6D4] bg-clip-text text-transparent">
                X
              </span>
            </span>
          </div>
          <div className="status-accent inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider">
            <ShieldCheck className="h-3.5 w-3.5" /> Role-Based Portal Access
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-[var(--text-main)] sm:text-4xl">
              {mode === 'login' ? (
                <>
                  Welcome Back to <span className="text-gradient-brand">Thiran X</span>
                </>
              ) : mode === 'signup' ? (
                <>
                  Join <span className="text-gradient-brand">Thiran X</span>
                </>
              ) : (
                <>
                  Reset <span className="text-gradient-brand">Password</span>
                </>
              )}
            </h1>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {mode === 'login'
                ? 'Sign in to access your dedicated Student, Recruiter, or Admin dashboard.'
                : mode === 'signup'
                  ? 'Join as a Student or Recruiter with verified trust controls and smart matching.'
                  : 'Enter your registered email to receive a 6-digit OTP, then set a new password (min 8 characters).'}
            </p>
          </div>

          {/* Sample Demo Accounts Panel (hidden once live Supabase Auth is connected) */}
          {!isSupabaseConfigured ? (
            <div className="space-y-2.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Sample Demo Accounts (Local Preview)
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {ROLE_OPTIONS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      if (mode !== 'login') onNavigate('login');
                      fillDemo(r);
                    }}
                    className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-2 text-left text-xs transition-colors hover:border-[var(--accent)]"
                  >
                    <p className="font-bold text-[var(--accent-text)]">
                      {r.id === 'recruiter' ? 'For Employers' : r.label}
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-[var(--text-secondary)]">
                      {r.demoEmail}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-1.5 rounded-2xl border border-emerald-400/35 bg-white/45 p-4 text-xs text-[var(--text-secondary)]">
              <p className="flex items-center gap-1.5 font-bold text-emerald-700">
                <ShieldCheck className="h-4 w-4" /> Protected with Supabase Auth &amp; 2FA
              </p>
              <p className="leading-relaxed">
                After signing in, open <strong className="text-[var(--text-main)]">2FA Security</strong> inside
                your portal to link Google Authenticator, Authy, or 1Password.
              </p>
            </div>
          )}
        </div>

        {/* Right Form Surface */}
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 shadow-lg sm:p-7">
          {mode !== 'forgot-password' && !mfaChallenge && !showOtpBox && (
            <div className="mb-5 space-y-1.5">
              {mode === 'signup' && (
                <p className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  Select your role{' '}
                  <span className={signupRoleSelected ? 'text-emerald-700' : 'text-[var(--accent-text)]'}>
                    ({signupRoleSelected ? `${role === 'recruiter' ? 'Recruiter' : 'Student'} selected` : 'required for Google sign-up'})
                  </span>
                </p>
              )}
              <div
                className={`grid gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-1 ${
                  mode === 'signup' ? 'grid-cols-2' : 'grid-cols-3'
                }`}
              >
                {(mode === 'signup'
                  ? ROLE_OPTIONS.filter((r) => r.id !== 'admin')
                  : ROLE_OPTIONS
                ).map((r) => {
                  const Icon = r.icon;
                  const active = mode === 'signup' ? signupRoleSelected && role === r.id : role === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        setRole(r.id);
                        if (mode === 'signup') setSignupRoleSelected(true);
                        setError('');
                      }}
                      className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {r.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {error && (
            <div className="status-red mb-4 flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="flex flex-1 flex-wrap items-center justify-between gap-2">
                <span>{error}</span>
                {suggestSignup && mode !== 'signup' && (
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setSuggestSignup(false);
                      onClearExternalError?.();
                      onNavigate('signup');
                    }}
                    className="font-bold underline hover:opacity-80"
                  >
                    Register now →
                  </button>
                )}
              </div>
            </div>
          )}

          {successMsg && (
            <div className="status-emerald mb-4 flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {mode === 'login' && mfaChallenge && (
            <form onSubmit={handleVerifyMfa} className="space-y-4">
              <div className="flex items-center gap-3 rounded-xl border border-violet-300/60 bg-violet-50/50 p-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#1677FF] via-[#812BFF] to-[#E02BFF] text-white">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[var(--text-main)]">
                    Authenticator Verification
                  </p>
                  <p className="truncate text-[11px] text-[var(--text-secondary)]">
                    Enter the 6-digit code for {mfaChallenge.email}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                  6-Digit Authenticator Code
                </label>
                <div className="relative mt-1">
                  <KeyRound className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    autoFocus
                    maxLength={6}
                    required
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] py-3 pr-3 pl-9 font-mono text-lg font-bold tracking-[0.3em] text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || mfaCode.length !== 6}
                className="btn-accent btn-press flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold disabled:opacity-60"
              >
                <span>{loading ? 'Verifying...' : 'Verify & Enter Portal'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="text-center text-xs text-[var(--text-secondary)]">
                <button
                  type="button"
                  onClick={handleCancelMfa}
                  className="font-bold text-[var(--accent-text)] hover:underline"
                >
                  ← Cancel &amp; Use Another Account
                </button>
              </p>
            </form>
          )}

          {showOtpBox && !mfaChallenge && (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-xl border border-indigo-200/80 bg-indigo-50/75 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#2563EB] text-white">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="min-w-0 text-xs">
                  <p className="font-bold text-slate-900">Enter 6-Digit OTP Code</p>
                  <p className="mt-1 break-all text-slate-700">
                    We sent a 6-digit code to{' '}
                    <strong className="text-slate-900">
                      {pendingVerifyEmail || getPendingOtpEmail()}
                    </strong>
                    . Enter it below to verify your account.
                  </p>
                </div>
              </div>

              <form onSubmit={handleVerifyEmailOtp} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                    6-Digit OTP Code
                  </label>
                  <div className="relative mt-1">
                    <KeyRound className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      autoFocus
                      maxLength={6}
                      value={verifyOtpCode}
                      onChange={(e) => setVerifyOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="000000"
                      className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] py-3 pr-3 pl-9 text-center font-mono text-xl font-bold tracking-[0.35em] text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading || resendingOtp || verifyOtpCode.length !== 6}
                  className="btn-accent btn-press flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold disabled:opacity-60"
                >
                  <span>{loading ? 'Verifying OTP...' : 'Verify OTP'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={loading || resendingOtp || resendCooldown > 0}
                  onClick={handleResendVerification}
                  className="btn-secondary rounded-xl px-3 py-2 text-xs font-semibold disabled:opacity-60"
                >
                  {resendingOtp
                    ? 'Sending OTP...'
                    : resendCooldown > 0
                      ? `Resend OTP in ${resendCooldown}s`
                      : 'Resend OTP'}
                </button>
                <button
                  type="button"
                  disabled={loading || resendingOtp}
                  onClick={() => {
                    clearPendingOtpStorage();
                    setPendingVerifyEmail('');
                    setPendingOtpMeta(null);
                    setVerifyOtpCode('');
                    setEmail('');
                    setError('');
                    setSuccessMsg('');
                    if (mode !== 'signup' && mode !== 'login') {
                      onNavigate('signup');
                    }
                  }}
                  className="btn-secondary rounded-xl px-3 py-2 text-xs font-semibold disabled:opacity-60"
                >
                  Use a different email
                </button>
              </div>
            </div>
          )}

          {mode === 'login' && !mfaChallenge && !showOtpBox && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod('password');
                    setError('');
                    setSuggestSignup(false);
                  }}
                  className={`rounded-lg py-1.5 font-semibold transition-colors ${
                    loginMethod === 'password'
                      ? 'bg-white text-[var(--text-main)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                  }`}
                >
                  Password Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod('otp');
                    setError('');
                    setSuggestSignup(false);
                  }}
                  className={`rounded-lg py-1.5 font-semibold transition-colors ${
                    loginMethod === 'otp'
                      ? 'bg-white text-[var(--text-main)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                  }`}
                >
                  Email OTP Login
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Email Address
                </label>
                <div className="relative mt-1">
                  <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] py-2.5 pr-3 pl-9 text-sm text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              {loginMethod === 'password' ? (
                <div>
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        onNavigate('forgot-password');
                      }}
                      className="text-xs font-semibold text-[var(--accent-text)] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative mt-1">
                    <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] py-2.5 pr-10 pl-9 text-sm text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((p) => !p)}
                      aria-label="Toggle password visibility"
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-main)]"
                    >
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              ) : (
                <p className="rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-700">
                  We will send a <strong>6-digit OTP code</strong> only if this email is already
                  registered on Thiran X.
                </p>
              )}

              <button
                type="submit"
                disabled={loading || googleLoading}
                className="btn-accent btn-press flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold disabled:opacity-60"
              >
                <span>
                  {loading
                    ? loginMethod === 'otp'
                      ? 'Sending OTP...'
                      : 'Signing in...'
                    : loginMethod === 'otp'
                      ? 'Send 6-Digit Login OTP'
                      : role === 'recruiter'
                        ? 'Sign In — For Employers'
                        : `Sign In as ${role.charAt(0).toUpperCase() + role.slice(1)}`}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>

              {role !== 'admin' && (
                <>
                  <div className="flex items-center gap-3 py-0.5">
                    <span className="h-px flex-1 bg-[var(--border-color)]" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                      or
                    </span>
                    <span className="h-px flex-1 bg-[var(--border-color)]" />
                  </div>

                  <button
                    type="button"
                    disabled={loading || googleLoading}
                    onClick={handleGoogleSignIn}
                    className="btn-press flex w-full items-center justify-center gap-2.5 rounded-xl border border-[var(--border-color)] bg-white/85 px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-xs transition-colors hover:border-violet-400/70 hover:bg-white disabled:opacity-60"
                  >
                    <GoogleMark />
                    <span>Sign in with Google</span>
                  </button>

                  {googleOAuthUrl && (
                    <div className="rounded-xl border border-violet-300/60 bg-violet-50/70 px-3.5 py-2.5 text-center text-xs text-slate-700">
                      <p>Google Sign-In cannot open inside this preview frame.</p>
                      <a
                        href={googleOAuthUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 font-bold text-violet-700 hover:underline"
                      >
                        Open Google Sign-In in new tab <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  )}
                </>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-violet-500/30 bg-[var(--bg-secondary)] px-3.5 py-2.5 text-xs">
                <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                  <Briefcase className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                  <span>Hiring talent or posting roles?</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setRole('recruiter');
                    setError('');
                    onNotify?.('Switched to Employer / Recruiter login.');
                  }}
                  className="font-bold text-[var(--accent-text)] hover:underline"
                >
                  For Employers →
                </button>
              </div>

              <p className="pt-1 text-center text-xs text-[var(--text-secondary)]">
                New to Thiran X?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    onNavigate('signup');
                  }}
                  className="font-bold text-[var(--accent-text)] hover:underline"
                >
                  Create an account
                </button>
              </p>
            </form>
          )}

          {mode === 'signup' && !showOtpBox && (
            <form onSubmit={handleSignup} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Full Name
                </label>
                <div className="relative mt-1">
                  <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] py-2 pr-3 pl-9 text-sm text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  {emailTypo && (
                    <button
                      type="button"
                      onClick={() => setEmail(emailTypo)}
                      className="mt-1 text-left text-[11px] font-semibold text-amber-700 hover:underline"
                    >
                      Did you mean {emailTypo}?
                    </button>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                    Password (min 8 chars)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              {role === 'student' ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                      Degree
                    </label>
                    <input
                      type="text"
                      value={degree}
                      onChange={(e) => setDegree(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                      Graduating Batch
                    </label>
                    <select
                      value={batch}
                      onChange={(e) => setBatch(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                    >
                      <option value="2025">2025</option>
                      <option value="2026">2026</option>
                      <option value="2027">2027</option>
                      <option value="2028">2028</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                      CGPA
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="4"
                      max="10"
                      value={cgpa}
                      onChange={(e) => setCgpa(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                      City
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5">
                  <label className="flex cursor-pointer items-center justify-between text-xs font-semibold text-[var(--text-main)]">
                    <span>Register a new company profile</span>
                    <input
                      type="checkbox"
                      checked={registerNewCompany}
                      onChange={(e) => setRegisterNewCompany(e.target.checked)}
                      className="accent-[var(--accent)]"
                    />
                  </label>
                  {registerNewCompany ? (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={newCompanyName}
                        onChange={(e) => setNewCompanyName(e.target.value)}
                        placeholder="Company Name"
                        className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={newCompanyDomain}
                        onChange={(e) => setNewCompanyDomain(e.target.value)}
                        placeholder="company.com"
                        className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>
                  ) : (
                    <select
                      value={companyId}
                      onChange={(e) => setCompanyId(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                    >
                      {(companies || [])
                        .filter((c) => c.verified_status !== 'flagged')
                        .map((c) => (
                          <option key={c.company_id} value={c.company_id}>
                            {c.name} ({c.domain})
                          </option>
                        ))}
                    </select>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || googleLoading}
                className="btn-accent btn-press flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold disabled:opacity-60"
              >
                <span>{loading ? 'Creating Account...' : `Register as ${role === 'student' ? 'Student' : 'Recruiter'}`}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-3 py-0.5">
                <span className="h-px flex-1 bg-[var(--border-color)]" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  or
                </span>
                <span className="h-px flex-1 bg-[var(--border-color)]" />
              </div>

              <button
                type="button"
                disabled={loading || googleLoading}
                onClick={handleGoogleSignIn}
                className="btn-press flex w-full items-center justify-center gap-2.5 rounded-xl border border-[var(--border-color)] bg-white/85 px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-xs transition-colors hover:border-violet-400/70 hover:bg-white disabled:opacity-60"
              >
                <GoogleMark />
                <span>Sign up with Google</span>
              </button>

              {googleOAuthUrl && (
                <div className="rounded-xl border border-violet-300/60 bg-violet-50/70 px-3.5 py-2.5 text-center text-xs text-slate-700">
                  <p>Google Sign-In cannot open inside this preview frame.</p>
                  <a
                    href={googleOAuthUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 font-bold text-violet-700 hover:underline"
                  >
                    Open Google Sign-In in new tab <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}

              <p className="pt-1 text-center text-xs text-[var(--text-secondary)]">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    onNavigate('login');
                  }}
                  className="font-bold text-[var(--accent-text)] hover:underline"
                >
                  Sign In
                </button>
              </p>
            </form>
          )}

          {mode === 'forgot-password' && (
            <form onSubmit={handleForgot} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Registered Email
                </label>
                <div className="relative mt-1">
                  <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <input
                    type="email"
                    required
                    disabled={isSupabaseConfigured && resetOtpSent}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] py-2.5 pr-3 pl-9 text-sm text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none disabled:opacity-70"
                  />
                </div>
              </div>

              {isSupabaseConfigured && resetOtpSent && (
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                    6-Digit OTP Code
                  </label>
                  <div className="relative mt-1">
                    <KeyRound className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      autoFocus
                      required
                      maxLength={6}
                      value={resetOtpCode}
                      onChange={(e) => setResetOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="000000"
                      className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] py-2.5 pr-3 pl-9 font-mono text-base font-bold tracking-[0.28em] text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {(!isSupabaseConfigured || resetOtpSent) && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                      New Password (min 8 chars)
                    </label>
                    <div className="relative mt-1">
                      <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={resetNewPass}
                        onChange={(e) => setResetNewPass(e.target.value)}
                        placeholder="New password"
                        className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] py-2.5 pr-3 pl-9 text-sm text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={resetConfirmPass}
                      onChange={(e) => setResetConfirmPass(e.target.value)}
                      placeholder="Confirm new password"
                      className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2.5 text-sm text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={loading || (isSupabaseConfigured && resetOtpSent && resetOtpCode.length !== 6)}
                className="btn-accent btn-press w-full rounded-xl py-3 text-sm font-bold disabled:opacity-60"
              >
                {loading
                  ? isSupabaseConfigured
                    ? resetOtpSent
                      ? 'Verifying OTP...'
                      : 'Sending OTP...'
                    : 'Updating Password...'
                  : isSupabaseConfigured
                    ? resetOtpSent
                      ? 'Verify OTP & Update Password'
                      : 'Send Reset OTP'
                    : 'Update Password'}
              </button>

              {isSupabaseConfigured && resetOtpSent && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={loading || resendCooldown > 0}
                    onClick={handleResendResetOtp}
                    className="btn-secondary rounded-xl px-3 py-2 text-xs font-semibold disabled:opacity-60"
                  >
                    {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : 'Resend OTP'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setResetOtpSent(false);
                      setResetOtpCode('');
                      setError('');
                      setSuccessMsg('');
                    }}
                    className="btn-secondary rounded-xl px-3 py-2 text-xs font-semibold"
                  >
                    Change email
                  </button>
                </div>
              )}

              <p className="text-center text-xs text-[var(--text-secondary)]">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setSuccessMsg('');
                    setResetOtpSent(false);
                    setResetOtpCode('');
                    onNavigate('login');
                  }}
                  className="font-bold text-[var(--accent-text)] hover:underline"
                >
                  ← Back to Login
                </button>
              </p>
            </form>
          )}

          <p className="mt-5 border-t border-[var(--border-color)] pt-3.5 text-center text-[11px] leading-relaxed text-[var(--text-secondary)]">
            Thiran X uses Google Sign-In strictly for secure user authentication and profile
            identification. Thiran X complies with the Google APIs Terms of Service and Google API
            Services User Data Policy, and does not generate, process, or facilitate non-consensual
            intimate imagery (NCII) or harmful AI content.
          </p>

          <div className="mt-2.5 flex items-center justify-center gap-3 text-[11px] text-[var(--text-secondary)]">
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('privacy');
              }}
              className="font-semibold text-[var(--accent-text)] hover:underline"
            >
              Privacy Policy
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('terms');
              }}
              className="font-semibold hover:text-[var(--text-main)] hover:underline"
            >
              Terms of Service
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
