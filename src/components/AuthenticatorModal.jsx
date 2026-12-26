import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Loader2,
  ShieldCheck,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import {
  enrollTotpAuthenticator,
  getMfaStatus,
  unenrollTotpFactor,
  verifyTotpEnrollment,
} from '../services/authService';

export default function AuthenticatorModal({ open, onClose, userEmail, onNotify }) {
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState({
    connected: false,
    hasSupabaseSession: false,
    currentLevel: 'aal1',
    factors: [],
  });
  const [enrollment, setEnrollment] = useState(null);
  const [deviceLabel, setDeviceLabel] = useState('Phone Authenticator');
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [confirmRemoveId, setConfirmRemoveId] = useState(null);

  const loadStatus = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getMfaStatus();
      setStatus(result);
    } catch (err) {
      setError(err.message || 'Could not load 2FA settings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    setEnrollment(null);
    setCode('');
    setSuccessMsg('');
    setConfirmRemoveId(null);
    loadStatus();
  }, [open]);

  if (!open) return null;

  const handleStartSetup = async () => {
    setError('');
    setSuccessMsg('');
    setBusy(true);
    try {
      const next = await enrollTotpAuthenticator(deviceLabel);
      setEnrollment(next);
      setCode('');
    } catch (err) {
      setError(err.message || 'Unable to generate authenticator QR code.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifySetup = async (e) => {
    e.preventDefault();
    if (!enrollment) return;
    setError('');
    setBusy(true);
    try {
      await verifyTotpEnrollment({ factorId: enrollment.factorId, code });
      setEnrollment(null);
      setCode('');
      setSuccessMsg('Authenticator app enabled. Future sign-ins will ask for your 6-digit code.');
      onNotify?.('Two-factor Authenticator enabled.');
      await loadStatus();
    } catch (err) {
      setError(err.message || 'Invalid 6-digit code.');
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveFactor = async (factorId) => {
    setError('');
    setSuccessMsg('');
    setBusy(true);
    try {
      await unenrollTotpFactor(factorId);
      setConfirmRemoveId(null);
      setSuccessMsg('Authenticator app removed from your account.');
      onNotify?.('Authenticator app removed.');
      await loadStatus();
    } catch (err) {
      setError(err.message || 'Unable to remove authenticator.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopySecret = async () => {
    if (!enrollment?.secret) return;
    try {
      await navigator.clipboard.writeText(enrollment.secret);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const verifiedFactors = status.factors.filter((f) => f.status === 'verified');
  const pendingFactors = status.factors.filter((f) => f.status !== 'verified');

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="authenticator-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-panel max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/60 p-6 shadow-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1677FF] via-[#812BFF] to-[#E02BFF] text-white shadow-lg">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="authenticator-modal-title"
                className="font-display text-lg font-extrabold text-[var(--text-main)]"
              >
                Authenticator App (2FA)
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {userEmail || 'Protect your account with a 6-digit TOTP code'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close security settings"
            className="rounded-xl p-1.5 text-[var(--text-secondary)] transition-colors hover:bg-white/30 hover:text-[var(--text-main)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="status-red mt-4 flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="status-emerald mt-4 flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="mt-5 space-y-4">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-xs font-semibold text-[var(--text-secondary)]">
              <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-text)]" />
              Checking authenticator status...
            </div>
          ) : !status.connected ? (
            <div className="space-y-3 rounded-2xl border border-[var(--border-color)] bg-white/55 p-4 text-xs text-[var(--text-secondary)]">
              <div className="flex items-center gap-2 font-bold text-[var(--text-main)]">
                <Smartphone className="h-4 w-4 text-[var(--accent-text)]" />
                Connect Supabase to Activate Live 2FA
              </div>
              <p className="leading-relaxed">
                This app is ready for Google Authenticator, Authy, or 1Password via Supabase Auth.
                To turn it on, add these environment variables in your project settings or Vercel:
              </p>
              <ul className="space-y-1.5 rounded-xl border border-[var(--border-color)] bg-white/65 p-3 font-mono text-[11px] text-[var(--text-main)]">
                <li>VITE_SUPABASE_URL</li>
                <li>VITE_SUPABASE_ANON_KEY</li>
              </ul>
              <p className="leading-relaxed">
                Then run <span className="font-semibold text-[var(--text-main)]">supabase/schema.sql</span> in
                your Supabase SQL Editor to create the linked profiles table and security rules.
              </p>
            </div>
          ) : !status.hasSupabaseSession ? (
            <div className="rounded-2xl border border-[var(--border-color)] bg-white/55 p-4 text-xs text-[var(--text-secondary)]">
              Please sign out and sign back in with your Supabase account to enroll or manage an
              authenticator app.
            </div>
          ) : (
            <>
              {/* Enrolled Authenticators */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    Linked Authenticators
                  </p>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      verifiedFactors.length > 0 ? 'status-emerald' : 'status-accent'
                    }`}
                  >
                    {verifiedFactors.length > 0 ? '2FA Enabled' : 'Not Enabled'}
                  </span>
                </div>

                {verifiedFactors.length === 0 && pendingFactors.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[var(--border-color)] bg-white/35 px-3.5 py-3 text-xs text-[var(--text-secondary)]">
                    No authenticator app linked yet. Add one below to require a 6-digit code at
                    sign-in.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {[...verifiedFactors, ...pendingFactors].map((factor) => (
                      <div
                        key={factor.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-color)] bg-white/55 px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[var(--text-main)]">
                            {factor.friendlyName}
                          </p>
                          <p className="text-[11px] text-[var(--text-secondary)]">
                            {factor.status === 'verified' ? 'Active TOTP device' : 'Pending verification'}
                          </p>
                        </div>
                        {confirmRemoveId === factor.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleRemoveFactor(factor.id)}
                              className="rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-red-700"
                            >
                              Remove
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmRemoveId(null)}
                              className="rounded-lg border border-[var(--border-color)] bg-white/70 px-2 py-1 text-[11px] font-semibold text-[var(--text-main)]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setConfirmRemoveId(factor.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-300/60 bg-red-50/70 px-2.5 py-1 text-[11px] font-semibold text-red-700 transition-colors hover:bg-red-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Remove
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Enrollment Flow */}
              {!enrollment ? (
                <div className="space-y-3 rounded-2xl border border-[var(--border-color)] bg-white/45 p-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-[var(--text-secondary)]">
                      Device Name
                    </label>
                    <input
                      type="text"
                      value={deviceLabel}
                      onChange={(e) => setDeviceLabel(e.target.value)}
                      placeholder="e.g., Google Authenticator"
                      maxLength={48}
                      className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleStartSetup}
                    className="btn-accent btn-press flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold"
                  >
                    {busy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Smartphone className="h-4 w-4" />
                    )}
                    <span>Set Up Authenticator App</span>
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleVerifySetup}
                  className="space-y-4 rounded-2xl border border-violet-300/60 bg-white/60 p-4"
                >
                  <p className="text-xs font-bold text-[var(--text-main)]">
                    1. Scan this QR code in Google Authenticator, Authy, or 1Password
                  </p>

                  {enrollment.qrCode && (
                    <div className="flex justify-center">
                      <img
                        src={enrollment.qrCode}
                        alt="Authenticator QR code"
                        className="h-44 w-44 rounded-2xl border border-[var(--border-color)] bg-white p-2 shadow-sm"
                      />
                    </div>
                  )}

                  {enrollment.secret && (
                    <div>
                      <p className="text-[11px] font-semibold text-[var(--text-secondary)]">
                        Or enter this setup key manually:
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <code className="min-w-0 flex-1 truncate rounded-xl border border-[var(--border-color)] bg-white/80 px-3 py-2 font-mono text-[11px] text-[var(--text-main)]">
                          {enrollment.secret}
                        </code>
                        <button
                          type="button"
                          onClick={handleCopySecret}
                          className="btn-secondary inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-[11px] font-semibold"
                        >
                          {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                          {copied ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-[var(--text-main)]">
                      2. Enter the 6-digit code
                    </label>
                    <div className="relative mt-1.5">
                      <KeyRound className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        required
                        value={code}
                        onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="000000"
                        className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] py-2.5 pr-3 pl-9 font-mono text-base font-bold tracking-[0.28em] text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEnrollment(null);
                        setCode('');
                      }}
                      className="btn-secondary flex-1 rounded-xl py-2.5 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={busy || code.length !== 6}
                      className="btn-accent btn-press flex flex-[1.5] items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold disabled:opacity-60"
                    >
                      {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      Verify &amp; Enable
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
