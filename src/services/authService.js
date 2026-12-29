// Role-based Authentication with Supabase Auth + TOTP Authenticator (2FA/MFA)
// Gracefully falls back to local preview mode when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are unset.
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const AUTH_USERS_KEY = 'thiranx_auth_users_v1';
const AUTH_SESSION_KEY = 'thiranx_auth_session_v1';
const OAUTH_PENDING_ROLE_KEY = 'thiranx_pending_oauth_role_v1';

export const AUTH_INTENT_KEY = 'auth_intent';
export const SELECTED_ROLE_KEY = 'selected_role';
export const PENDING_OTP_EMAIL_KEY = 'pending_otp_email';
export const PENDING_OTP_NAME_KEY = 'pending_otp_name';
export const PENDING_OTP_ROLE_KEY = 'pending_otp_role';
export const PENDING_OTP_META_KEY = 'pending_otp_meta';

export const PROFILE_REMOVED_MESSAGE = 'Your account profile was removed or deactivated.';
export const UNREGISTERED_ACCOUNT_MESSAGE = 'No account found. Please register first.';
export const ACCOUNT_NOT_FOUND_MESSAGE = 'No account found. Please register first.';

function createProfileDeletedError(message = PROFILE_REMOVED_MESSAGE) {
  const err = new Error(message);
  err.code = 'PROFILE_DELETED';
  return err;
}

export function isUserEmailConfirmed(user) {
  if (!user) return false;
  if (user.email_confirmed_at || user.confirmed_at) return true;
  const provider = String(user.app_metadata?.provider || '').toLowerCase();
  if (provider === 'google') return true;
  if (
    Array.isArray(user.identities) &&
    user.identities.some((id) => String(id?.provider || '').toLowerCase() === 'google')
  ) {
    return true;
  }
  return false;
}

async function sha256Hex(input) {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return `fallback_${Math.abs(hash).toString(16)}`;
}

export async function hashPassword(password, salt) {
  return sha256Hex(`${salt}::WINORA_SECURE_V1::${password}`);
}

const DEFAULT_DEMO_ACCOUNTS = [
  {
    user_id: 'usr-stu-001',
    role: 'student',
    profile_id: 'stu-001',
    name: 'Meera Subramanian',
    email: 'meera.subramanian@mitindia.edu',
    salt: 'salt-stu-001',
    plainSeed: 'Student@123',
  },
  {
    user_id: 'usr-rec-001',
    role: 'recruiter',
    profile_id: 'rec-001',
    company_id: 'comp-1',
    name: 'Arjun Rao',
    email: 'arjun.rao@noviqai.com',
    salt: 'salt-rec-001',
    plainSeed: 'Recruiter@123',
  },
  {
    user_id: 'usr-adm-001',
    role: 'admin',
    profile_id: 'adm-001',
    name: 'Thiran X Trust Admin',
    email: 'admin@thiranx.in',
    salt: 'salt-adm-001',
    plainSeed: 'Admin@123',
  },
];

async function ensureSeedUsers() {
  try {
    const raw = localStorage.getItem(AUTH_USERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore parse failures
  }

  const seeded = await Promise.all(
    DEFAULT_DEMO_ACCOUNTS.map(async (acc) => ({
      user_id: acc.user_id,
      role: acc.role,
      profile_id: acc.profile_id,
      company_id: acc.company_id || null,
      name: acc.name,
      email: acc.email.toLowerCase(),
      salt: acc.salt,
      passwordHash: await hashPassword(acc.plainSeed, acc.salt),
      created_at: '2026-12-01T00:00:00Z',
    }))
  );

  try {
    localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(seeded));
  } catch {
    // ignore
  }
  return seeded;
}

function saveUsers(users) {
  try {
    localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
  } catch {
    // ignore
  }
}

export function getSavedSession() {
  try {
    const raw = localStorage.getItem(AUTH_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  try {
    if (session) {
      localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(AUTH_SESSION_KEY);
    }
  } catch {
    // ignore
  }
}

const BLOCKED_EMAIL_DOMAINS = new Set([
  'tempmail.com',
  'temp-mail.org',
  'mailinator.com',
  'guerrillamail.com',
  '10minutemail.com',
  'yopmail.com',
  'trashmail.com',
  'sharklasers.com',
  'fake.com',
  'example.com',
  'example.org',
  'test.com',
  'invalid.com',
]);

const EMAIL_TYPO_MAP = {
  'gmial.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.con': 'gmail.com',
  'gamil.com': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahho.com': 'yahoo.com',
  'outlok.com': 'outlook.com',
  'outllok.com': 'outlook.com',
  'hotmial.com': 'hotmail.com',
  'homail.com': 'hotmail.com',
};

export function getEmailTypoSuggestion(email) {
  const parts = String(email || '').trim().toLowerCase().split('@');
  if (parts.length !== 2) return null;
  const suggestion = EMAIL_TYPO_MAP[parts[1]];
  return suggestion ? `${parts[0]}@${suggestion}` : null;
}

function validateSignupEmail(cleanEmail) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  const typo = getEmailTypoSuggestion(cleanEmail);
  if (typo) {
    throw new Error(`Did you mean ${typo}? Please fix your email address before registering.`);
  }
  const domain = cleanEmail.split('@')[1];
  if (BLOCKED_EMAIL_DOMAINS.has(domain)) {
    throw new Error('Please use a real personal, college, or work email address (disposable/fake emails are blocked).');
  }
}

function createEmailNotConfirmedError(email, otpMethod = 'signup') {
  const err = new Error(
    `Please verify ${email} with the 6-digit OTP code sent to your inbox.`
  );
  err.code = 'EMAIL_NOT_CONFIRMED';
  err.email = email;
  err.otpMethod = otpMethod;
  return err;
}

async function sendSignupOtpFallback(cleanEmail, metadata = null) {
  const { error: resendError } = await supabase.auth.resend({
    type: 'signup',
    email: cleanEmail,
  });
  if (!resendError) {
    return { sent: true, method: 'signup' };
  }

  const otpPayload = {
    email: cleanEmail,
    options: {
      shouldCreateUser: false,
      ...(metadata ? { data: metadata } : {}),
    },
  };
  const { error: otpError } = await supabase.auth.signInWithOtp(otpPayload);
  if (!otpError) {
    return { sent: true, method: 'email' };
  }

  throw new Error(
    otpError.message ||
      resendError.message ||
      'Unable to send a 6-digit OTP code. Please try again in a minute.'
  );
}

function isSafeSvgDataUrl(url) {
  return typeof url === 'string' && url.startsWith('data:image/svg+xml');
}

function sanitizeTotpCode(code) {
  return String(code || '').replace(/\D/g, '').slice(0, 6);
}

export function getOAuthUrlParams() {
  if (typeof window === 'undefined') return { intent: null, role: null };
  try {
    const params = new URLSearchParams(window.location.search);
    const rawIntent = (params.get('intent') || '').trim().toLowerCase();
    const rawRole = (params.get('role') || '').trim().toLowerCase();
    return {
      intent: rawIntent === 'register' || rawIntent === 'login' ? rawIntent : null,
      role: rawRole === 'recruiter' || rawRole === 'student' ? rawRole : null,
    };
  } catch {
    return { intent: null, role: null };
  }
}

export function getAuthIntent() {
  const urlIntent = getOAuthUrlParams().intent;
  if (urlIntent) return urlIntent;
  try {
    const val = localStorage.getItem(AUTH_INTENT_KEY);
    if (val === 'register' || val === 'login') return val;
    return null;
  } catch {
    return null;
  }
}

export function getSelectedRole() {
  const urlRole = getOAuthUrlParams().role;
  if (urlRole) return urlRole;
  try {
    const val = localStorage.getItem(SELECTED_ROLE_KEY);
    if (val === 'recruiter' || val === 'student') return val;
    return null;
  } catch {
    return null;
  }
}

export function setAuthIntent(intent, role = 'student') {
  const safeIntent = intent === 'register' ? 'register' : 'login';
  const safeRole = role === 'recruiter' ? 'recruiter' : 'student';
  try {
    localStorage.setItem(AUTH_INTENT_KEY, safeIntent);
    if (safeIntent === 'register') {
      localStorage.setItem(SELECTED_ROLE_KEY, safeRole);
    } else {
      localStorage.setItem(SELECTED_ROLE_KEY, safeRole);
    }
  } catch {
    // ignore storage errors
  }
}

export function clearAuthIntent() {
  try {
    localStorage.removeItem(AUTH_INTENT_KEY);
    localStorage.removeItem(SELECTED_ROLE_KEY);
    sessionStorage.removeItem(OAUTH_PENDING_ROLE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function getPendingOtpEmail() {
  try {
    return (localStorage.getItem(PENDING_OTP_EMAIL_KEY) || '').trim().toLowerCase();
  } catch {
    return '';
  }
}

export function getPendingOtpMeta() {
  try {
    const raw = localStorage.getItem(PENDING_OTP_META_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    const email = (localStorage.getItem(PENDING_OTP_EMAIL_KEY) || parsed?.email || '')
      .trim()
      .toLowerCase();
    const fullName = (localStorage.getItem(PENDING_OTP_NAME_KEY) || parsed?.fullName || '').trim();
    const storedRole = (localStorage.getItem(PENDING_OTP_ROLE_KEY) || parsed?.role || '')
      .trim()
      .toLowerCase();
    if (!email && !parsed) return null;
    return {
      ...(parsed || {}),
      email,
      ...(fullName ? { fullName } : {}),
      ...(storedRole === 'student' || storedRole === 'recruiter' ? { role: storedRole } : {}),
    };
  } catch {
    return null;
  }
}

export function setPendingOtpStorage(email, meta = null) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(meta?.fullName || meta?.name || '').trim();
  const cleanRole =
    meta?.role === 'recruiter' || meta?.role === 'student' ? meta.role : '';
  try {
    if (cleanEmail) {
      localStorage.setItem(PENDING_OTP_EMAIL_KEY, cleanEmail);
    }
    if (cleanName) {
      localStorage.setItem(PENDING_OTP_NAME_KEY, cleanName);
    }
    if (cleanRole) {
      localStorage.setItem(PENDING_OTP_ROLE_KEY, cleanRole);
    }
    if (meta) {
      localStorage.setItem(
        PENDING_OTP_META_KEY,
        JSON.stringify({
          ...meta,
          email: cleanEmail,
          ...(cleanName ? { fullName: cleanName } : {}),
          ...(cleanRole ? { role: cleanRole } : {}),
        })
      );
    }
  } catch {
    // ignore storage errors
  }
}

export function clearPendingOtpStorage() {
  try {
    localStorage.removeItem(PENDING_OTP_EMAIL_KEY);
    localStorage.removeItem(PENDING_OTP_NAME_KEY);
    localStorage.removeItem(PENDING_OTP_ROLE_KEY);
    localStorage.removeItem(PENDING_OTP_META_KEY);
  } catch {
    // ignore storage errors
  }
}

function setPendingOAuthIntent({ role, isSignup = false }) {
  const safeRole = role === 'recruiter' ? 'recruiter' : 'student';
  setAuthIntent(isSignup ? 'register' : 'login', safeRole);
  try {
    sessionStorage.setItem(
      OAUTH_PENDING_ROLE_KEY,
      JSON.stringify({
        role: safeRole,
        isSignup: Boolean(isSignup),
        origin: isSignup ? 'signup' : 'login',
      })
    );
  } catch {
    // ignore storage errors
  }
}

export function peekPendingOAuthIntent() {
  const intent = getAuthIntent();
  const storedRole = getSelectedRole();
  if (intent) {
    return {
      role: storedRole || 'student',
      isSignup: intent === 'register',
      origin: intent === 'register' ? 'signup' : 'login',
    };
  }
  try {
    const raw = sessionStorage.getItem(OAUTH_PENDING_ROLE_KEY);
    if (!raw) return null;
    if (raw === 'recruiter' || raw === 'student') {
      return { role: raw, isSignup: false, origin: 'login' };
    }
    const parsed = JSON.parse(raw);
    if (parsed && (parsed.role === 'recruiter' || parsed.role === 'student')) {
      return {
        role: parsed.role,
        isSignup: Boolean(parsed.isSignup),
        origin: parsed.origin === 'signup' ? 'signup' : 'login',
      };
    }
    return null;
  } catch {
    return null;
  }
}

function clearPendingOAuthIntent() {
  clearAuthIntent();
}

function sanitizeClientSignupRole(rawRole) {
  return rawRole === 'recruiter' ? 'recruiter' : 'student';
}

export async function upsertUserProfileAndRole({
  user,
  role,
  fullName,
}) {
  if (!isSupabaseConfigured || !supabase || !user?.id) return null;
  const safeRole = sanitizeClientSignupRole(role);
  const cleanEmail = (user.email || '').trim().toLowerCase();
  const meta = user.user_metadata || {};
  const cleanName =
    String(fullName || meta.full_name || meta.name || '').trim() ||
    deriveNameFromEmail(cleanEmail);

  const profilePayload = {
    id: user.id,
    email: cleanEmail,
    full_name: cleanName,
    role: safeRole,
    updated_at: new Date().toISOString(),
  };

  let result = await supabase
    .from('profiles')
    .upsert(profilePayload, { onConflict: 'id' })
    .select('id, full_name, email, role')
    .maybeSingle();

  if (
    result.error &&
    (result.error.code === 'PGRST204' || /updated_at/i.test(result.error.message || ''))
  ) {
    const { updated_at: _omit, ...minimalPayload } = profilePayload;
    result = await supabase
      .from('profiles')
      .upsert(minimalPayload, { onConflict: 'id' })
      .select('id, full_name, email, role')
      .maybeSingle();
  }

  if (result.error) {
    throw new Error(result.error.message || 'Unable to save account profile and role.');
  }

  return result.data || profilePayload;
}

// Upsert exact role row in public.students or public.recruiters keyed by user.id
export async function upsertStudentOrRecruiterRow({
  user,
  role,
  fullName,
}) {
  if (!isSupabaseConfigured || !supabase || !user?.id) return;
  const safeRole = sanitizeClientSignupRole(role);
  const cleanEmail = (user.email || '').trim().toLowerCase();
  const cleanName = String(fullName || '').trim() || deriveNameFromEmail(cleanEmail);

  if (safeRole === 'student') {
    const { error } = await supabase.from('students').upsert(
      {
        student_id: user.id,
        name: cleanName,
        email: cleanEmail,
      },
      { onConflict: 'student_id' }
    );
    if (error) {
      console.warn('Unable to upsert public.students row:', error.message);
    }
  } else if (safeRole === 'recruiter') {
    const { error } = await supabase.from('recruiters').upsert(
      {
        recruiter_id: user.id,
        name: cleanName,
        email: cleanEmail,
      },
      { onConflict: 'recruiter_id' }
    );
    if (error) {
      console.warn('Unable to upsert public.recruiters row:', error.message);
    }
  }
}

export async function verifyProfileRowExists(user) {
  if (!isSupabaseConfigured || !supabase || !user?.id) {
    return { exists: true, profile: null, error: null };
  }
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, role')
    .eq('id', user.id)
    .maybeSingle();

  if (error) {
    return { exists: true, profile: null, error: error.message || 'Profile check failed.' };
  }
  return { exists: Boolean(data), profile: data || null, error: null };
}

export function deriveNameFromEmail(email) {
  const localPart = String(email || '').trim().split('@')[0] || '';
  if (!localPart) return 'User';
  const cleaned = localPart
    .replace(/[._-]+/g, ' ')
    .replace(/\d+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const base = cleaned || localPart.replace(/[._-]+/g, ' ').trim();
  return base
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export async function resolveSupabaseProfile(
  user,
  { allowCreateFromSignup = false, isLoginFlow = false, isOAuthReturn = false } = {}
) {
  if (!supabase || !user) return null;

  // Enforce email confirmation before granting access to any portal/session
  if (!isUserEmailConfirmed(user)) {
    saveSession(null);
    const unverifiedEmail = (user.email || '').trim().toLowerCase();
    if (unverifiedEmail) {
      setPendingOtpStorage(unverifiedEmail, {
        ...(getPendingOtpMeta() || {}),
        email: unverifiedEmail,
        method: getPendingOtpMeta()?.method || 'signup',
      });
    }
    throw createEmailNotConfirmedError(unverifiedEmail, getPendingOtpMeta()?.method || 'signup');
  }

  const { data: existingProfile, error: profileError } = await supabase
    .from('profiles')
    .select('id, full_name, email, role')
    .eq('id', user.id)
    .maybeSingle();

  const meta = user.user_metadata || {};
  const intent = getAuthIntent();
  const pendingIntent = peekPendingOAuthIntent();
  const isRegisterIntent = intent === 'register';
  const canCreateProfile = !isLoginFlow && (allowCreateFromSignup || isRegisterIntent);

  let profile = existingProfile || null;

  if (!profileError && !profile) {
    if (canCreateProfile) {
      const selectedRole = sanitizeClientSignupRole(
        getSelectedRole() || pendingIntent?.role || meta.role || 'student'
      );
      const cleanName = (meta.full_name || meta.name || '').trim() || deriveNameFromEmail(user.email);
      profile = await upsertUserProfileAndRole({
        user,
        role: selectedRole,
        fullName: cleanName,
      });
      await upsertStudentOrRecruiterRow({
        user,
        role: selectedRole,
        fullName: cleanName,
      });
      clearPendingOAuthIntent();
      if (meta.signup_pending_profile === true) {
        await supabase.auth
          .updateUser({ data: { signup_pending_profile: false, role: selectedRole, full_name: cleanName } })
          .catch(() => {});
      }
    } else {
      // No row in public.profiles and intent !== 'register': block unregistered Google/email logins.
      const hadActiveSavedSession = Boolean(getSavedSession());
      const cameFromLogin =
        isLoginFlow || isOAuthReturn || intent === 'login' || !hadActiveSavedSession;
      clearPendingOAuthIntent();
      await supabase.auth.signOut().catch(() => {});
      saveSession(null);
      throw createProfileDeletedError(
        cameFromLogin ? UNREGISTERED_ACCOUNT_MESSAGE : PROFILE_REMOVED_MESSAGE
      );
    }
  } else if (profile) {
    clearPendingOAuthIntent();
    if (meta.signup_pending_profile === true) {
      await supabase.auth
        .updateUser({ data: { signup_pending_profile: false } })
        .catch(() => {});
    }
  }

  // Existing profile row always wins; never permit self-assigned admin role from client state.
  const rawRole = profile?.role || meta.role || pendingIntent?.role || 'student';
  const safeRole = ['student', 'recruiter', 'admin'].includes(rawRole) ? rawRole : 'student';
  const resolvedEmail = (profile?.email || user.email || '').toLowerCase();
  // Always read display name from public.profiles FIRST, falling back to user_metadata only if empty.
  const profileName = (profile?.full_name || profile?.name || '').trim();
  const metaName = (meta.full_name || meta.name || '').trim();
  const displayName = profileName || metaName || deriveNameFromEmail(resolvedEmail);

  return {
    user_id: user.id,
    role: safeRole,
    profile_id:
      profile?.profile_id ||
      meta.profile_id ||
      `${safeRole === 'recruiter' ? 'rec' : safeRole === 'admin' ? 'adm' : 'stu'}-${user.id.slice(0, 8)}`,
    company_id: profile?.company_id || meta.company_id || null,
    name: displayName,
    email: resolvedEmail,
    auth_provider: 'supabase',
  };
}

let inFlightRestorePromise = null;
let isCompletingOtpVerification = false;

export async function restoreSupabaseSession({ isOAuthReturn = false } = {}) {
  if (!isSupabaseConfigured || !supabase) return null;
  if (isCompletingOtpVerification) return null;
  if (inFlightRestorePromise) return inFlightRestorePromise;

  inFlightRestorePromise = (async () => {
    const { data } = await supabase.auth.getSession();
    const activeSession = data?.session;
    if (!activeSession?.user) return null;

    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    // Never auto-enter portal if user still owes a 2FA Authenticator verification step
    if (aal?.nextLevel === 'aal2' && aal?.currentLevel !== 'aal2') {
      return null;
    }

    const profile = await resolveSupabaseProfile(activeSession.user, { isOAuthReturn });
    if (!profile) return null;

    const appSession = { ...profile, aal: aal?.currentLevel || 'aal1' };
    saveSession(appSession);
    return appSession;
  })();

  try {
    return await inFlightRestorePromise;
  } finally {
    inFlightRestorePromise = null;
  }
}

export async function signInWithGoogle(preferredRole = 'student', { isSignup = false } = {}) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not connected yet. Add your Supabase environment keys first.');
  }

  const safeRole = sanitizeClientSignupRole(preferredRole);
  setPendingOAuthIntent({ role: safeRole, isSignup });

  const redirectTo =
    typeof window !== 'undefined'
      ? `${window.location.origin}/auth/callback?intent=${isSignup ? 'register' : 'login'}${
          isSignup ? `&role=${safeRole}` : ''
        }`
      : undefined;

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: true,
      queryParams: {
        prompt: 'select_account',
      },
    },
  });

  if (error || !data?.url) {
    clearPendingOAuthIntent();
    throw new Error(
      error?.message ||
        'Google Sign-In could not be started. Make sure Google is enabled in your Supabase Authentication providers.'
    );
  }

  let parsedOAuthUrl;
  try {
    parsedOAuthUrl = new URL(data.url);
    if (parsedOAuthUrl.protocol !== 'https:') {
      throw new Error('Unexpected OAuth URL protocol.');
    }
  } catch {
    throw new Error('Received an invalid Google Sign-In link from Supabase.');
  }

  const isEmbedded =
    typeof window !== 'undefined' &&
    (() => {
      try {
        return window.self !== window.top;
      } catch {
        return true;
      }
    })();

  if (isEmbedded) {
    return { url: parsedOAuthUrl.toString(), blockedInIframe: true };
  }

  window.location.assign(parsedOAuthUrl.toString());
  return { url: parsedOAuthUrl.toString(), blockedInIframe: false };
}

export async function loginWithCredentials({ email, password, expectedRole }) {
  const normalized = (email || '').trim().toLowerCase();
  if (!normalized || !password) {
    throw new Error('Please enter both email and password.');
  }

  // Real Supabase Auth + Authenticator (TOTP 2FA)
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalized,
      password,
    });
    if (error) {
      if (/email not confirmed/i.test(error.message || '')) {
        const otpRes = await sendSignupOtpFallback(normalized).catch(() => ({ method: 'signup' }));
        throw createEmailNotConfirmedError(normalized, otpRes.method);
      }
      if (/invalid login credentials/i.test(error.message || '')) {
        throw new Error(
          'Invalid email or password. If you have not registered yet, please create an account first.'
        );
      }
      throw new Error(error.message || 'Unable to sign in. Check your email and password.');
    }

    const user = data?.user;
    if (!user) {
      throw new Error('Authentication did not return a valid account.');
    }

    // Explicitly block unverified accounts and send a fresh 6-digit OTP
    if (!isUserEmailConfirmed(user)) {
      await supabase.auth.signOut().catch(() => {});
      const otpRes = await sendSignupOtpFallback(normalized).catch(() => ({ method: 'signup' }));
      throw createEmailNotConfirmedError(normalized, otpRes.method);
    }

    // Strict public.profiles gate: blocks unregistered users from logging in
    const profile = await resolveSupabaseProfile(user, { isLoginFlow: true });
    if (expectedRole && profile.role !== expectedRole) {
      await supabase.auth.signOut().catch(() => {});
      throw new Error(`This account belongs to the ${profile.role} portal. Switch role tab to continue.`);
    }

    // Check if an Authenticator App (TOTP) factor is enrolled and needs verification
    const [{ data: aal }, { data: factorsData }] = await Promise.all([
      supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
      supabase.auth.mfa.listFactors(),
    ]);

    const verifiedTotp = (factorsData?.totp || []).filter((f) => f.status === 'verified');
    if (aal?.nextLevel === 'aal2' && aal?.currentLevel !== 'aal2' && verifiedTotp.length > 0) {
      return {
        requiresMfa: true,
        factorId: verifiedTotp[0].id,
        factors: verifiedTotp,
        expectedRole: profile.role,
        email: profile.email,
      };
    }

    const session = { ...profile, aal: aal?.currentLevel || 'aal1' };
    saveSession(session);
    return session;
  }

  // Local Preview Fallback (when Supabase env vars are not set yet)
  const users = await ensureSeedUsers();
  const user = users.find((u) => u.email === normalized);
  if (!user) {
    throw new Error('No account found with that email address.');
  }
  if (expectedRole && user.role !== expectedRole) {
    throw new Error(`This account belongs to the ${user.role} portal. Switch role tab to continue.`);
  }

  const computedHash = await hashPassword(password, user.salt);
  if (computedHash !== user.passwordHash) {
    throw new Error('Incorrect password. Please try again or reset your password.');
  }

  const session = {
    user_id: user.user_id,
    role: user.role,
    profile_id: user.profile_id,
    company_id: user.company_id || null,
    name: user.name,
    email: user.email,
    auth_provider: 'local',
    aal: 'aal1',
  };
  saveSession(session);
  return session;
}

export async function sendLoginOtp({ email }) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not connected yet. Add your Supabase environment keys first.');
  }
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
    throw new Error('Please enter a valid registered email address.');
  }

  const { error } = await supabase.auth.signInWithOtp({
    email: cleanEmail,
    options: {
      shouldCreateUser: false,
    },
  });

  if (error) {
    if (
      /signups not allowed|user not found|not registered|no account|email.*not found|invalid/i.test(
        error.message || ''
      )
    ) {
      const err = new Error(ACCOUNT_NOT_FOUND_MESSAGE);
      err.code = 'ACCOUNT_NOT_FOUND';
      throw err;
    }
    throw new Error(error.message || 'Unable to send login OTP. Please try again.');
  }

  return { sent: true, email: cleanEmail, method: 'email' };
}

export async function verifyMfaChallenge({ factorId, code, expectedRole }) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not connected yet. Add your Supabase environment keys to verify 2FA.');
  }
  const cleanCode = sanitizeTotpCode(code);
  if (cleanCode.length !== 6) {
    throw new Error('Enter the 6-digit code from your authenticator app.');
  }
  if (!factorId) {
    throw new Error('No authenticator factor selected. Please sign in again.');
  }

  const { error } = await supabase.auth.mfa.challengeAndVerify({
    factorId,
    code: cleanCode,
  });
  if (error) {
    throw new Error(error.message || 'Invalid or expired 6-digit code. Try again.');
  }

  const { data: userData } = await supabase.auth.getUser();
  const profile = await resolveSupabaseProfile(userData?.user, { isLoginFlow: true });
  if (!profile) {
    throw new Error('Unable to load verified account profile.');
  }
  if (expectedRole && profile.role !== expectedRole) {
    await supabase.auth.signOut().catch(() => {});
    throw new Error(`This account belongs to the ${profile.role} portal.`);
  }

  const session = { ...profile, aal: 'aal2' };
  saveSession(session);
  return session;
}

export async function registerAccount({
  role,
  name,
  email,
  password,
  degree,
  cgpa,
  batch,
  city,
  companyId,
  newCompanyName,
  newCompanyDomain,
}) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanName = (name || '').trim();
  if (!cleanName || cleanName.length < 2) {
    throw new Error('Full name must be at least 2 characters.');
  }
  validateSignupEmail(cleanEmail);
  if (!password || password.length < 8) {
    throw new Error('Password must be at least 8 characters long.');
  }
  if (!['student', 'recruiter'].includes(role)) {
    throw new Error('Public registration is available for Student and Recruiter accounts.');
  }

  const profileId =
    role === 'student' ? `stu-${Date.now().toString().slice(-4)}` : `rec-${Date.now().toString().slice(-4)}`;
  const targetCompanyId =
    role === 'recruiter' ? companyId || `comp-${Date.now().toString().slice(-4)}` : null;

  const extra = {
    degree: degree || 'B.Tech Computer Science',
    cgpa: parseFloat(cgpa) || 8.0,
    batch: parseInt(batch, 10) || 2026,
    city: city || 'Bengaluru',
    newCompanyName: newCompanyName?.trim() || '',
    newCompanyDomain: newCompanyDomain?.trim() || '',
  };

  // Real Supabase Signup (6-digit OTP only — no confirmation links)
  if (isSupabaseConfigured && supabase) {
    const safeRole = sanitizeClientSignupRole(role);
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          role: safeRole,
          full_name: cleanName,
          name: cleanName,
          profile_id: profileId,
          company_id: targetCompanyId,
          signup_pending_profile: true,
        },
      },
    });

    const isAlreadyRegistered =
      Boolean(error && /already registered|already exists|user already/i.test(error.message || '')) ||
      (!error && Array.isArray(data?.user?.identities) && data.user.identities.length === 0);

    if (isAlreadyRegistered) {
      let otpMethod = 'signup';
      let message = `We sent a 6-digit code to ${cleanEmail}. Enter it below to verify your account.`;
      try {
        const otpRes = await sendSignupOtpFallback(cleanEmail);
        otpMethod = otpRes.method;
        message = `A fresh 6-digit code has been sent to ${cleanEmail}. Enter it below to continue.`;
      } catch (resendErr) {
        message = `Enter the 6-digit code sent to ${cleanEmail}. (${resendErr?.message || 'You can resend after the cooldown.'})`;
      }
      const pendingMeta = {
        email: cleanEmail,
        method: otpMethod,
        isNewSignup: false,
        isExistingAccount: true,
        isLoginFlow: false,
        role: safeRole,
        fullName: cleanName,
        profileId,
        companyId: targetCompanyId,
        extra,
      };
      setPendingOtpStorage(cleanEmail, pendingMeta);
      setAuthIntent('register', safeRole);
      return {
        requiresEmailConfirmation: true,
        email: cleanEmail,
        otpMethod,
        isExistingAccount: true,
        isNewSignup: false,
        pendingName: cleanName,
        pendingRole: safeRole,
        pendingProfileId: profileId,
        pendingCompanyId: targetCompanyId,
        extra,
        message,
      };
    }

    if (error) {
      throw new Error(error.message || 'Unable to create account.');
    }

    // Never treat an unverified account as logged in — always show the 6-digit OTP box.
    if (!data?.session || !isUserEmailConfirmed(data?.user)) {
      if (data?.session) {
        await supabase.auth.signOut().catch(() => {});
      }
      saveSession(null);
      const pendingMeta = {
        email: cleanEmail,
        method: 'signup',
        isNewSignup: true,
        isExistingAccount: false,
        isLoginFlow: false,
        role: safeRole,
        fullName: cleanName,
        profileId,
        companyId: targetCompanyId,
        extra,
      };
      setPendingOtpStorage(cleanEmail, pendingMeta);
      setAuthIntent('register', safeRole);
      return {
        requiresEmailConfirmation: true,
        email: cleanEmail,
        otpMethod: 'signup',
        isExistingAccount: false,
        isNewSignup: true,
        pendingName: cleanName,
        pendingRole: safeRole,
        pendingProfileId: profileId,
        pendingCompanyId: targetCompanyId,
        extra,
        message: `We sent a 6-digit code to ${cleanEmail}. Enter it below to verify your account.`,
      };
    }

    await upsertUserProfileAndRole({
      user: data.user,
      role: safeRole,
      fullName: cleanName,
      profileId,
      companyId: targetCompanyId,
    });
    await upsertStudentOrRecruiterRow({
      user: data.user,
      role: safeRole,
      fullName: cleanName,
      profileId,
      companyId: targetCompanyId,
      extra,
    });
    clearPendingOtpStorage();
    clearAuthIntent();
    const profile = await resolveSupabaseProfile(data.user, { allowCreateFromSignup: true });
    const session = { ...profile, aal: 'aal1' };
    saveSession(session);
    return { session, extra };
  }

  // Local Preview Fallback
  const users = await ensureSeedUsers();
  if (users.some((u) => u.email === cleanEmail)) {
    throw new Error('An account with this email already exists.');
  }

  const salt = `salt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const passwordHash = await hashPassword(password, salt);

  const newUser = {
    user_id: `usr-${Date.now().toString(36)}`,
    role,
    profile_id: profileId,
    company_id: targetCompanyId,
    name: cleanName,
    email: cleanEmail,
    salt,
    passwordHash,
    created_at: new Date().toISOString(),
  };

  saveUsers([...users, newUser]);

  const session = {
    user_id: newUser.user_id,
    role: newUser.role,
    profile_id: newUser.profile_id,
    company_id: newUser.company_id,
    name: newUser.name,
    email: newUser.email,
    auth_provider: 'local',
    aal: 'aal1',
  };
  saveSession(session);

  return { session, extra };
}

export async function resetPasswordForEmail({ email, newPassword }) {
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!cleanEmail) throw new Error('Enter your registered email address.');

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail);
    if (error) {
      throw new Error(error.message || 'Unable to send reset OTP email.');
    }
    return { sentResetOtp: true, email: cleanEmail };
  }

  if (!newPassword || newPassword.length < 8) {
    throw new Error('New password must be at least 8 characters long.');
  }

  const users = await ensureSeedUsers();
  const idx = users.findIndex((u) => u.email === cleanEmail);
  if (idx === -1) {
    throw new Error('No account matches that email address.');
  }

  const newSalt = `salt-${Date.now().toString(36)}`;
  const nextHash = await hashPassword(newPassword, newSalt);
  users[idx] = { ...users[idx], salt: newSalt, passwordHash: nextHash };
  saveUsers(users);
  return { sentResetOtp: false };
}

export async function verifyResetOtpAndUpdatePassword({ email, code, newPassword }) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not connected yet.');
  }
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanCode = sanitizeTotpCode(code);
  if (!cleanEmail) {
    throw new Error('Enter your registered email address.');
  }
  if (cleanCode.length !== 6) {
    throw new Error('Enter the 6-digit OTP code from your email.');
  }
  if (!newPassword || newPassword.length < 8) {
    throw new Error('New password must be at least 8 characters long.');
  }

  const { error: otpError } = await supabase.auth.verifyOtp({
    email: cleanEmail,
    token: cleanCode,
    type: 'recovery',
  });
  if (otpError) {
    throw new Error(otpError.message || 'Invalid or expired 6-digit OTP code.');
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: newPassword,
  });
  if (updateError) {
    throw new Error(updateError.message || 'Unable to update password.');
  }

  // Sign out cleanly so the user logs in fresh with their new password
  await supabase.auth.signOut().catch(() => {});
  saveSession(null);
  return true;
}

export async function resendVerificationEmail(email) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not connected yet.');
  }
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!cleanEmail) {
    throw new Error('Missing email address to resend OTP.');
  }
  return sendSignupOtpFallback(cleanEmail);
}

export async function verifyEmailOtpCode({
  email,
  code,
  expectedRole,
  otpMethod = 'signup',
  pendingProfile = null,
  isLoginFlow = false,
}) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not connected yet.');
  }
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanCode = sanitizeTotpCode(code);
  if (!cleanEmail) {
    throw new Error('Missing email address for OTP verification.');
  }
  if (cleanCode.length !== 6) {
    throw new Error('Enter the 6-digit OTP code sent to your email.');
  }

  const primaryType = otpMethod === 'email' ? 'email' : 'signup';
  const secondaryType = primaryType === 'signup' ? 'email' : 'signup';

  isCompletingOtpVerification = true;
  try {
    let verifyResult = await supabase.auth.verifyOtp({
      email: cleanEmail,
      token: cleanCode,
      type: primaryType,
    });

    if (verifyResult.error || !verifyResult.data?.user) {
      const fallbackResult = await supabase.auth.verifyOtp({
        email: cleanEmail,
        token: cleanCode,
        type: secondaryType,
      });
      if (!fallbackResult.error && fallbackResult.data?.user) {
        verifyResult = fallbackResult;
      }
    }

    if (verifyResult.error) {
      throw new Error(verifyResult.error.message || 'Invalid or expired 6-digit OTP code.');
    }

    const user = verifyResult.data?.user;
    if (!user) {
      throw new Error('Verification succeeded, but please sign in to continue.');
    }

    const cameFromLogin = Boolean(isLoginFlow || pendingProfile?.isLoginFlow);
    const storedOtpMeta = getPendingOtpMeta();
    const allowCreate =
      !cameFromLogin &&
      (user.user_metadata?.signup_pending_profile === true ||
        Boolean(pendingProfile?.isNewSignup) ||
        Boolean(storedOtpMeta?.isNewSignup) ||
        getAuthIntent() === 'register');

    if (allowCreate) {
      const selectedRole = sanitizeClientSignupRole(
        pendingProfile?.role ||
          storedOtpMeta?.role ||
          user.user_metadata?.role ||
          expectedRole ||
          'student'
      );
      const fullName =
        String(
          pendingProfile?.fullName ||
            storedOtpMeta?.fullName ||
            user.user_metadata?.full_name ||
            user.user_metadata?.name ||
            ''
        ).trim() || deriveNameFromEmail(cleanEmail);

      await upsertUserProfileAndRole({
        user,
        role: selectedRole,
        fullName,
      });
      await upsertStudentOrRecruiterRow({
        user,
        role: selectedRole,
        fullName,
      });
    }

    const profile = await resolveSupabaseProfile(user, {
      allowCreateFromSignup: allowCreate,
      isLoginFlow: cameFromLogin,
    });

    if (!pendingProfile?.isExistingAccount && expectedRole && profile.role !== expectedRole) {
      await supabase.auth.signOut().catch(() => {});
      throw new Error(`This account belongs to the ${profile.role} portal.`);
    }
    clearPendingOtpStorage();
    clearAuthIntent();
    const session = { ...profile, aal: 'aal1' };
    saveSession(session);
    return session;
  } finally {
    isCompletingOtpVerification = false;
  }
}

export async function logoutSession() {
  clearAuthIntent();
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.auth.signOut();
    } catch {
      // ignore sign-out transport errors
    }
  }
  saveSession(null);
}

// --- Supabase TOTP Authenticator App (2FA / MFA) Helpers ---

export async function getMfaStatus() {
  if (!isSupabaseConfigured || !supabase) {
    return {
      connected: false,
      currentLevel: 'aal1',
      nextLevel: 'aal1',
      factors: [],
    };
  }

  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData?.session) {
    return {
      connected: true,
      hasSupabaseSession: false,
      currentLevel: 'aal1',
      nextLevel: 'aal1',
      factors: [],
    };
  }

  const [{ data: aal, error: aalError }, { data: factorsData, error: factorsError }] =
    await Promise.all([
      supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
      supabase.auth.mfa.listFactors(),
    ]);

  if (aalError) throw new Error(aalError.message);
  if (factorsError) throw new Error(factorsError.message);

  const totpFactors = (factorsData?.totp || []).map((f) => ({
    id: f.id,
    friendlyName: f.friendly_name || 'Authenticator App',
    status: f.status,
    createdAt: f.created_at,
  }));

  return {
    connected: true,
    hasSupabaseSession: true,
    currentLevel: aal?.currentLevel || 'aal1',
    nextLevel: aal?.nextLevel || 'aal1',
    factors: totpFactors,
  };
}

export async function enrollTotpAuthenticator(friendlyName = 'THIRANX Authenticator') {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Connect Supabase first to set up an Authenticator App.');
  }

  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: 'totp',
    issuer: 'THIRAN X',
    friendlyName: String(friendlyName || 'THIRANX Authenticator').trim().slice(0, 48),
  });
  if (error) {
    throw new Error(error.message || 'Unable to start authenticator setup.');
  }

  const rawQr = data?.totp?.qr_code || '';
  return {
    factorId: data.id,
    qrCode: isSafeSvgDataUrl(rawQr) ? rawQr : '',
    secret: data?.totp?.secret || '',
    uri: data?.totp?.uri || '',
  };
}

export async function verifyTotpEnrollment({ factorId, code }) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Connect Supabase first to verify your Authenticator App.');
  }
  const cleanCode = sanitizeTotpCode(code);
  if (cleanCode.length !== 6) {
    throw new Error('Enter the 6-digit code shown in your authenticator app.');
  }

  const { error } = await supabase.auth.mfa.challengeAndVerify({
    factorId,
    code: cleanCode,
  });
  if (error) {
    throw new Error(error.message || 'Verification code did not match. Try the latest 6-digit code.');
  }

  const current = getSavedSession();
  if (current) {
    saveSession({ ...current, aal: 'aal2' });
  }
  return true;
}

export async function unenrollTotpFactor(factorId) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Connect Supabase first to manage 2FA factors.');
  }
  const { error } = await supabase.auth.mfa.unenroll({ factorId });
  if (error) {
    throw new Error(error.message || 'Unable to remove authenticator factor.');
  }
  return true;
}
