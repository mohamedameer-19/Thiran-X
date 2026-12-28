// Live Supabase service for Thiran X:
// - Verified Opportunities Feed (`opportunities` joined with `companies`)
// - Candidate Profile (`profiles` scoped by `id = user.id`)
// - One-Click Applications & Tracker (`applications` scoped by `user_id = user.id`)
// - Google OAuth Sign-In & Local Sign-Out
// Configured strictly via VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in src/lib/supabase.js.
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export const OPPORTUNITY_TYPES = ['All', 'Job', 'Internship'];
export const WORK_MODE_FILTERS = ['All', 'Remote', 'Hybrid', 'On-site'];

export function sanitizeExternalUrl(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeAvatarUrl(raw) {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function isEmbeddedIframe() {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function getDisplayNameFromUser(user) {
  if (!user) return '';
  const meta = user.user_metadata || {};
  const fullName = (meta.full_name || meta.name || '').trim();
  if (fullName) return fullName;
  const email = (user.email || '').trim();
  if (!email) return 'Candidate';
  const localPart = email.split('@')[0] || '';
  return localPart
    .replace(/[._-]+/g, ' ')
    .replace(/\d+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ') || 'Candidate';
}

export function getAvatarFromUser(user) {
  if (!user) return null;
  const meta = user.user_metadata || {};
  return sanitizeAvatarUrl(meta.avatar_url || meta.picture || '');
}

export function normalizeSkillList(skills) {
  if (!Array.isArray(skills)) {
    if (typeof skills === 'string' && skills.trim()) {
      return skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
    return [];
  }
  const seen = new Set();
  const clean = [];
  for (const raw of skills) {
    const val = String(raw || '').trim();
    if (!val) continue;
    const key = val.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      clean.push(val);
    }
  }
  return clean;
}

export function computeSkillMatch(userSkills = [], requiredSkills = []) {
  const normalizedUser = new Set(
    normalizeSkillList(userSkills).map((s) => s.toLowerCase())
  );
  const reqList = normalizeSkillList(requiredSkills);

  if (reqList.length === 0) {
    return { matchPercent: 100, matchedSkills: [], missingSkills: [] };
  }

  const matchedSkills = [];
  const missingSkills = [];

  for (const skill of reqList) {
    const skillLower = skill.toLowerCase();
    const isMatched =
      normalizedUser.has(skillLower) ||
      [...normalizedUser].some(
        (u) =>
          (u.length >= 3 && skillLower.includes(u)) ||
          (skillLower.length >= 3 && u.includes(skillLower))
      );
    if (isMatched) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  }

  const matchPercent = Math.round((matchedSkills.length / reqList.length) * 100);
  return { matchPercent, matchedSkills, missingSkills };
}

export function isDeadlineExpired(deadline) {
  if (!deadline) return false;
  const date = new Date(`${deadline}T23:59:59`);
  if (Number.isNaN(date.getTime())) return false;
  return date.getTime() < Date.now();
}

export function formatDeadline(deadline) {
  if (!deadline) return 'Open';
  const date = new Date(`${deadline}T00:00:00`);
  if (Number.isNaN(date.getTime())) return String(deadline);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

// --- 1. Google Auth Helpers ---

export async function startGoogleSignIn() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
    );
  }

  const redirectTo =
    typeof window !== 'undefined' ? window.location.origin : undefined;

  if (isEmbeddedIframe()) {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        skipBrowserRedirect: true,
        queryParams: { prompt: 'select_account' },
      },
    });
    if (error || !data?.url) {
      throw new Error(error?.message || 'Unable to start Google Sign-In.');
    }
    const safeUrl = sanitizeExternalUrl(data.url);
    if (!safeUrl || !safeUrl.startsWith('https://')) {
      throw new Error('Received an invalid OAuth redirect URL.');
    }
    return { url: safeUrl, blockedInIframe: true };
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
    },
  });
  if (error) {
    throw new Error(error.message || 'Unable to start Google Sign-In.');
  }
  return { url: data?.url || null, blockedInIframe: false };
}

export async function signOutLocal() {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) {
    throw new Error(error.message || 'Unable to sign out.');
  }
}

// --- 2. Verified Opportunities Feed (Public) ---

export async function fetchVerifiedOpportunities() {
  if (!isSupabaseConfigured || !supabase) {
    return { data: [], error: 'Supabase environment variables are not configured.' };
  }

  const { data, error } = await supabase
    .from('opportunities')
    .select('*, companies(*)')
    .order('deadline', { ascending: true });

  if (error) {
    return { data: [], error: error.message || 'Failed to load opportunities.' };
  }

  return { data: Array.isArray(data) ? data : [], error: null };
}

// --- 3. Candidate Profile (Protected, scoped by id = user.id) ---

export async function fetchCandidateProfile(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return { data: null, error: null };
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    return { data: null, error: error.message || 'Unable to load your profile.' };
  }

  if (!data) {
    return { data: null, error: null };
  }

  return {
    data: {
      ...data,
      skills: normalizeSkillList(data.skills),
      preferred_work_mode: data.preferred_work_mode || 'All',
    },
    error: null,
  };
}

export async function updateCandidateProfile(user, { skills, preferred_work_mode }) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  if (!user?.id) {
    throw new Error('Please sign in with Google to save your profile.');
  }

  const cleanSkills = normalizeSkillList(skills);
  const validModes = ['All', 'Remote', 'Hybrid', 'On-site'];
  const safeMode = validModes.includes(preferred_work_mode) ? preferred_work_mode : 'All';

  // Try updating the existing profile row first (only allowed non-role fields).
  const { data: updated, error: updateError } = await supabase
    .from('profiles')
    .update({
      skills: cleanSkills,
      preferred_work_mode: safeMode,
    })
    .eq('id', user.id)
    .select('*')
    .maybeSingle();

  if (updateError) {
    throw new Error(updateError.message || 'Failed to update profile.');
  }

  if (updated) {
    return {
      ...updated,
      skills: normalizeSkillList(updated.skills),
      preferred_work_mode: updated.preferred_work_mode || 'All',
    };
  }

  // If the profile row doesn't exist yet for this OAuth user, create it safely (never assigning admin).
  const displayName = getDisplayNameFromUser(user);
  const avatarUrl = getAvatarFromUser(user);
  const insertPayload = {
    id: user.id,
    email: (user.email || '').toLowerCase(),
    name: displayName,
    profile_id: `stu-${user.id.slice(0, 8)}`,
    skills: cleanSkills,
    preferred_work_mode: safeMode,
  };
  if (avatarUrl) {
    insertPayload.avatar_url = avatarUrl;
  }

  const { data: inserted, error: insertError } = await supabase
    .from('profiles')
    .upsert(insertPayload, { onConflict: 'id' })
    .select('*')
    .single();

  if (insertError) {
    // Retry with minimal columns in case the table uses a leaner schema
    const { data: minimal, error: minimalError } = await supabase
      .from('profiles')
      .upsert(
        {
          id: user.id,
          skills: cleanSkills,
          preferred_work_mode: safeMode,
        },
        { onConflict: 'id' }
      )
      .select('*')
      .single();

    if (minimalError) {
      throw new Error(
        minimalError.message || insertError.message || 'Unable to save profile.'
      );
    }
    return {
      ...minimal,
      skills: normalizeSkillList(minimal.skills),
      preferred_work_mode: minimal.preferred_work_mode || 'All',
    };
  }

  return {
    ...inserted,
    skills: normalizeSkillList(inserted.skills),
    preferred_work_mode: inserted.preferred_work_mode || 'All',
  };
}

// --- 4. One-Click Apply & Tracker (Protected, scoped by user_id = user.id) ---

export async function fetchUserApplications(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return { data: [], error: null };
  }

  const joined = await supabase
    .from('applications')
    .select('*, opportunities(*, companies(*))')
    .eq('user_id', userId);

  if (!joined.error && Array.isArray(joined.data)) {
    return { data: joined.data, error: null };
  }

  // Fallback without FK join in case foreign keys are configured differently
  const plain = await supabase
    .from('applications')
    .select('*')
    .eq('user_id', userId);

  if (plain.error) {
    return { data: [], error: plain.error.message || 'Unable to load applications.' };
  }

  return { data: Array.isArray(plain.data) ? plain.data : [], error: null };
}

export async function submitOneClickApplication({ userId, opportunityId }) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  if (!userId) {
    throw new Error('Please sign in with Google to apply.');
  }
  if (!opportunityId) {
    throw new Error('Invalid opportunity selected.');
  }

  const { data, error } = await supabase
    .from('applications')
    .insert({
      user_id: userId,
      opportunity_id: opportunityId,
    })
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505' || /duplicate/i.test(error.message || '')) {
      const err = new Error('You have already applied to this opportunity.');
      err.code = 'ALREADY_APPLIED';
      throw err;
    }
    throw new Error(error.message || 'Unable to submit application.');
  }

  return data;
}
