// Role-based Authentication & Secure Salted Password Handling (WebCrypto SHA-256 + Session Store)

const AUTH_USERS_KEY = 'thiranx_auth_users_v1';
const AUTH_SESSION_KEY = 'thiranx_auth_session_v1';

async function sha256Hex(input) {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic digest if WebCrypto unavailable in constrained contexts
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

export async function loginWithCredentials({ email, password, expectedRole }) {
  const normalized = (email || '').trim().toLowerCase();
  if (!normalized || !password) {
    throw new Error('Please enter both email and password.');
  }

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
    token: `wn_tok_${Date.now().toString(36)}`,
  };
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
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!password || password.length < 8) {
    throw new Error('Password must be at least 8 characters long.');
  }
  if (!['student', 'recruiter'].includes(role)) {
    throw new Error('Public registration is available for Student and Recruiter accounts.');
  }

  const users = await ensureSeedUsers();
  if (users.some((u) => u.email === cleanEmail)) {
    throw new Error('An account with this email already exists.');
  }

  const salt = `salt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const passwordHash = await hashPassword(password, salt);
  const profileId =
    role === 'student' ? `stu-${Date.now().toString().slice(-4)}` : `rec-${Date.now().toString().slice(-4)}`;

  const newUser = {
    user_id: `usr-${Date.now().toString(36)}`,
    role,
    profile_id: profileId,
    company_id: role === 'recruiter' ? companyId || `comp-${Date.now().toString().slice(-4)}` : null,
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
    token: `wn_tok_${Date.now().toString(36)}`,
  };
  saveSession(session);

  return {
    session,
    extra: {
      degree: degree || 'B.Tech Computer Science',
      cgpa: parseFloat(cgpa) || 8.0,
      batch: parseInt(batch, 10) || 2026,
      city: city || 'Bengaluru',
      newCompanyName: newCompanyName?.trim() || '',
      newCompanyDomain: newCompanyDomain?.trim() || '',
    },
  };
}

export async function resetPasswordForEmail({ email, newPassword }) {
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!cleanEmail) throw new Error('Enter your registered email address.');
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
  return true;
}
