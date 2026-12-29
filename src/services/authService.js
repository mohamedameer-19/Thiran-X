// Role-based Authentication with Supabase Auth + TOTP Authenticator (2FA/MFA)
// Gracefully falls back to local preview mode when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are unset.
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const AUTH_USERS_KEY = 'thiranx_auth_users_v1';
const AUTH_SESSION_KEY = 'thiranx_auth_session_v1';
const OAUTH_PENDING_ROLE_KEY = 'thiranx_pending_oauth_role_v1';

export const PROFILE_REMOVED_MESSAGE = 'Your account profile was removed or deactivated.';

function createProfileDeletedError() {
  const err = new Error(PROFILE_REMOVED_MESSAGE);
  err.code = 'PROFILE_DELETED';
  return err;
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

function createEmailNotConfirmedError(email) {
  const err = new Error(
    `Please verify ${email} before signing in. Open the confirmation link or enter the verification code sent to that inbox.`
  );
  err.code = 'EMAIL_NOT_CONFIRMED';
  err.email = email;
  return err;
}

function isSafeSvgDataUrl(url) {
  return typeof url === 'string' && url.startsWith('data:image/svg+xml');
}

function sanitizeTotpCode(code) {
  return String(code || '').replace(/\D/g, '').slice(0, 6);
}

function setPendingOAuthIntent({ role, isSignup = false }) {
  const safeRole = role === 'recruiter' ? 'recruiter' : 'student';
  try {
    sessionStorage.setItem(
      OAUTH_PENDING_ROLE_KEY,
      JSON.stringify({ role: safeRole, isSignup: Boolean(isSignup) })
    );
  } catch {
    // ignore storage errors
  }
}

export function peekPendingOAuthIntent() {
  try {
    const raw = sessionStorage.getItem(OAUTH_PENDING_ROLE_KEY);
    if (!raw) return null;
    if (raw === 'recruiter' || raw === 'student') {
      return { role: raw, isSignup: false };
    }
    const parsed = JSON.parse(raw);
    if (parsed && (parsed.role === 'recruiter' || parsed.role === 'student')) {
      return { role: parsed.role, isSignup: Boolean(parsed.isSignup) };
    }
    return null;
  } catch {
    return null;
  }
}

function clearPendingOAuthIntent() {
  try {
    sessionStorage.removeItem(OAUTH_PENDING_ROLE_KEY);
  } catch {
    // ignore
  }
}

function sanitizeClientSignupRole(rawRole) {
  return rawRole === 'recruiter' ? 'recruiter' : 'student';
}

export async function upsertUserProfileAndRole({
  user,
  role,
  fullName,
  profileId = null,
  companyId = null,
}) {
  if (!isSupabaseConfigured || !supabase || !user?.id) return null;
  const safeRole = sanitizeClientSignupRole(role);
  const cleanEmail = (user.email || '').trim().toLowerCase();
  const meta = user.user_metadata || {};
  const cleanName =
    String(fullName || meta.full_name || meta.name || '').trim() ||
    deriveNameFromEmail(cleanEmail);

  const base = {
    id: user.id,
    email: cleanEmail,
    role: safeRole,
  };
  const optionalIds = {
    ...(profileId ? { profile_id: profileId } : {}),
    ...(companyId ? { company_id: companyId } : {}),
  };

  const attempts = [
    { ...base, ...optionalIds, full_name: cleanName, name: cleanName },
    { ...base, full_name: cleanName, name: cleanName },
    { ...base, full_name: cleanName },
    { ...base, name: cleanName },
    { ...base },
  ];

  let upserted = null;
  let lastError = null;
  for (const payload of attempts) {
    const { data, error } = await supabase
      .from('profiles')
      .upsert(payload, { onConflict: 'id' })
      .select('*')
      .maybeSingle();
    if (!error) {
      upserted = data || payload;
      lastError = null;
      break;
    }
    lastError = error;
    if (!/column .* does not exist/i.test(error.message || '')) {
      break;
    }
  }

  if (lastError) {
    throw new Error(lastError.message || 'Unable to save account profile and role.');
  }

  // Best-effort sync to optional user_roles table if present in the database
  try {
    await supabase
      .from('user_roles')
      .upsert({ user_id: user.id, role: safeRole }, { onConflict: 'user_id' });
  } catch {
    // Ignore if user_roles table does not exist or is restricted
  }

  return upserted;
}

export async function verifyProfileRowExists(user) {
  if (!isSupabaseConfigured || !supabase || !user?.id) {
    return { exists: true, profile: null, error: null };
  }
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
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

export async function resolveSupabaseProfile(user, { allowCreateFromSignup = false } = {}) {
  if (!supabase || !user) return null;

  const { data: existingProfile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  const meta = user.user_metadata || {};
  const pendingIntent = peekPendingOAuthIntent();
  const canCreateProfile =
    allowCreateFromSignup ||
    Boolean(pendingIntent?.isSignup) ||
    meta.signup_pending_profile === true;

  let profile = existingProfile || null;

  if (!profileError && !profile) {
    if (canCreateProfile) {
      const selectedRole = sanitizeClientSignupRole(
        pendingIntent?.role || meta.role || 'student'
      );
      const cleanName = (meta.full_name || meta.name || '').trim() || deriveNameFromEmail(user.email);
      profile = await upsertUserProfileAndRole({
        user,
        role: selectedRole,
        fullName: cleanName,
        profileId: meta.profile_id || null,
        companyId: meta.company_id || null,
      });
      clearPendingOAuthIntent();
      if (meta.signup_pending_profile === true) {
        await supabase.auth
          .updateUser({ data: { signup_pending_profile: false, role: selectedRole, full_name: cleanName } })
          .catch(() => {});
      }
    } else {
      // User exists in auth.users, but their row in public.profiles was deleted/removed.
      clearPendingOAuthIntent();
      await supabase.auth.signOut().catch(() => {});
      saveSession(null);
      throw createProfileDeletedError();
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

export async function restoreSupabaseSession() {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data } = await supabase.auth.getSession();
  const activeSession = data?.session;
  if (!activeSession?.user) return null;

  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  // Never auto-enter portal if user still owes a 2FA Authenticator verification step
  if (aal?.nextLevel === 'aal2' && aal?.currentLevel !== 'aal2') {
    return null;
  }

  const profile = await resolveSupabaseProfile(activeSession.user);
  if (!profile) return null;

  const appSession = { ...profile, aal: aal?.currentLevel || 'aal1' };
  saveSession(appSession);
  return appSession;
}

export async function signInWithGoogle(preferredRole = 'student', { isSignup = false } = {}) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not connected yet. Add your Supabase environment keys first.');
  }

  const safeRole = sanitizeClientSignupRole(preferredRole);
  setPendingOAuthIntent({ role: safeRole, isSignup });

  const redirectTo =
    typeof window !== 'undefined' ? window.location.origin : undefined;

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
        throw createEmailNotConfirmedError(normalized);
      }
      throw new Error(error.message || 'Unable to sign in. Check your email and password.');
    }

    const user = data?.user;
    if (!user) {
      throw new Error('Authentication did not return a valid account.');
    }

    // Explicitly block unverified accounts even if provider settings ever relax
    if (!user.email_confirmed_at && !user.confirmed_at) {
      await supabase.auth.signOut().catch(() => {});
      throw createEmailNotConfirmedError(normalized);
    }

    // Check role match before MFA prompt or session entry
    const profile = await resolveSupabaseProfile(user);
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
  const profile = await resolveSupabaseProfile(userData?.user);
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

  // Real Supabase Signup
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        emailRedirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
        data: {
          role,
          full_name: cleanName,
          name: cleanName,
          profile_id: profileId,
          company_id: targetCompanyId,
          signup_pending_profile: true,
        },
      },
    });
    if (error) {
      throw new Error(error.message || 'Unable to create account.');
    }

    if (!data?.session) {
      return {
        requiresEmailConfirmation: true,
        email: cleanEmail,
        message: 'Check your email inbox to confirm your account, then sign in.',
      };
    }

    await upsertUserProfileAndRole({
      user: data.user,
      role,
      fullName: cleanName,
      profileId,
      companyId: targetCompanyId,
    });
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
    throw new Error('Missing email address to resend verification.');
  }
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: cleanEmail,
    options: {
      emailRedirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
    },
  });
  if (error) {
    throw new Error(error.message || 'Unable to resend verification email. Try again in a minute.');
  }
  return true;
}

export async function verifyEmailOtpCode({ email, code, expectedRole }) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not connected yet.');
  }
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanCode = sanitizeTotpCode(code);
  if (cleanCode.length !== 6) {
    throw new Error('Enter the 6-digit verification code from your email.');
  }
  const { data, error } = await supabase.auth.verifyOtp({
    email: cleanEmail,
    token: cleanCode,
    type: 'signup',
  });
  if (error) {
    throw new Error(error.message || 'Invalid or expired verification code.');
  }
  const user = data?.user;
  if (!user) {
    throw new Error('Verification succeeded, but please sign in to continue.');
  }
  const profile = await resolveSupabaseProfile(user, {
    allowCreateFromSignup: user.user_metadata?.signup_pending_profile === true,
  });
  if (expectedRole && profile.role !== expectedRole) {
    await supabase.auth.signOut().catch(() => {});
    throw new Error(`This account belongs to the ${profile.role} portal.`);
  }
  const session = { ...profile, aal: 'aal1' };
  saveSession(session);
  return session;
}

export async function logoutSession() {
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
