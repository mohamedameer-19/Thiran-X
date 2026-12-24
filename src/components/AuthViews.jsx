import React, { useState } from 'react';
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
  loginWithCredentials,
  registerAccount,
  resetPasswordForEmail,
} from '../services/authService';

const ROLE_OPTIONS = [
  { id: 'student', label: 'Student', icon: GraduationCap, demoEmail: 'meera.subramanian@mitindia.edu', demoPass: 'Student@123' },
  { id: 'recruiter', label: 'Recruiter', icon: Briefcase, demoEmail: 'arjun.rao@noviqai.com', demoPass: 'Recruiter@123' },
  { id: 'admin', label: 'Admin', icon: ShieldAlert, demoEmail: 'admin@thiranx.in', demoPass: 'Admin@123' },
];

export default function AuthViews({
  mode, // 'login' | 'signup' | 'forgot-password'
  companies,
  onNavigate,
  onAuthSuccess,
  onNotify,
}) {
  const [role, setRole] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Registration fields
  const [name, setName] = useState('');
  const [degree, setDegree] = useState('B.Tech Computer Science');
  const [cgpa, setCgpa] = useState('8.2');
  const [batch, setBatch] = useState('2026');
  const [city, setCity] = useState('Bengaluru');
  const [companyId, setCompanyId] = useState(companies[0]?.company_id || 'comp-1');
  const [registerNewCompany, setRegisterNewCompany] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newCompanyDomain, setNewCompanyDomain] = useState('');

  // Reset password
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetConfirmPass, setResetConfirmPass] = useState('');

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const fillDemo = (demoRole) => {
    setRole(demoRole.id);
    setEmail(demoRole.demoEmail);
    setPassword(demoRole.demoPass);
    setError('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const session = await loginWithCredentials({ email, password, expectedRole: role });
      onAuthSuccess(session);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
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
    if (resetNewPass !== resetConfirmPass) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await resetPasswordForEmail({ email, newPassword: resetNewPass });
      setSuccessMsg('Password updated securely. You can now sign in with your new password.');
      onNotify?.('Password updated successfully.');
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
                  : 'Enter your registered email address and set a new password (min 8 characters).'}
            </p>
          </div>

          {/* Sample Demo Accounts Panel */}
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
        </div>

        {/* Right Form Surface */}
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 shadow-lg sm:p-7">
          {mode !== 'forgot-password' && (
            <div className="mb-5 grid grid-cols-3 gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-1">
              {(mode === 'signup'
                ? ROLE_OPTIONS.filter((r) => r.id !== 'admin')
                : ROLE_OPTIONS
              ).map((r) => {
                const Icon = r.icon;
                const active = role === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setRole(r.id);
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
          )}

          {error && (
            <div className="status-red mb-4 flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="status-emerald mb-4 flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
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

              <button
                type="submit"
                disabled={loading}
                className="btn-accent btn-press flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold"
              >
                <span>
                  {loading
                    ? 'Signing in...'
                    : role === 'recruiter'
                      ? 'Sign In — For Employers'
                      : `Sign In as ${role.charAt(0).toUpperCase() + role.slice(1)}`}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>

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

          {mode === 'signup' && (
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
                      {companies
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
                disabled={loading}
                className="btn-accent btn-press flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold"
              >
                <span>{loading ? 'Creating Account...' : `Register as ${role === 'student' ? 'Student' : 'Recruiter'}`}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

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
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] py-2.5 pr-3 pl-9 text-sm text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                  New Password (min 8 chars)
                </label>
                <div className="relative mt-1">
                  <KeyRound className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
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

              <button
                type="submit"
                disabled={loading}
                className="btn-accent btn-press w-full rounded-xl py-3 text-sm font-bold"
              >
                {loading ? 'Updating Password...' : 'Update Password'}
              </button>

              <p className="text-center text-xs text-[var(--text-secondary)]">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setSuccessMsg('');
                    onNavigate('login');
                  }}
                  className="font-bold text-[var(--accent-text)] hover:underline"
                >
                  ← Back to Login
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
