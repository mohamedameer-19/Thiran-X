// Reusable Supabase client configured via Vite environment variables.
// Only public anon credentials (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) are read.
import { createClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const SUPABASE_URL = rawUrl.replace(/\/+$/, '');
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

function validateConfig(url, anonKey) {
  if (!url && !anonKey) {
    return { valid: false, error: null };
  }
  if (!url || !anonKey) {
    return {
      valid: false,
      error: 'Both VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be set.',
    };
  }
  if (anonKey.startsWith('sb_secret_')) {
    return {
      valid: false,
      error: 'Refusing to initialize Supabase client with a secret key. Use the public anon key.',
    };
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { valid: false, error: 'VITE_SUPABASE_URL must start with https:// or http://.' };
    }
  } catch {
    return { valid: false, error: 'VITE_SUPABASE_URL is not a valid URL.' };
  }
  return { valid: true, error: null };
}

const configStatus = validateConfig(SUPABASE_URL, SUPABASE_ANON_KEY);

let client = null;
let initError = configStatus.error;

if (configStatus.valid) {
  try {
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  } catch (err) {
    client = null;
    initError = err?.message || 'Failed to initialize Supabase client.';
  }
}

export const supabase = client;
export const isSupabaseConfigured = Boolean(client);
export const supabaseConfigError = initError;

export async function checkSupabaseConnection() {
  if (!client) {
    return {
      ok: false,
      configured: false,
      error:
        initError ||
        'Supabase environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) are not configured.',
    };
  }
  try {
    const { error } = await client.auth.getSession();
    if (error) {
      return { ok: false, configured: true, error: error.message || 'Supabase auth check failed.' };
    }
    return { ok: true, configured: true, error: null };
  } catch (err) {
    return {
      ok: false,
      configured: true,
      error: err?.message || 'Unable to reach Supabase backend.',
    };
  }
}

async function getActiveAccessToken() {
  if (!client) return null;
  try {
    const { data } = await client.auth.getSession();
    return data?.session?.access_token || null;
  } catch {
    return null;
  }
}

async function authHeaders(extra = {}) {
  const token = await getActiveAccessToken();
  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${token || SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

async function safeRequest(action, table, url, options) {
  if (!isSupabaseConfigured) return null;
  let res;
  try {
    res = await fetch(url, options);
  } catch (err) {
    throw new Error(`Supabase ${action} ${table} connection error: ${err?.message || 'Network failure'}`);
  }
  if (!res.ok) {
    throw new Error(`Supabase ${action} ${table} failed (${res.status})`);
  }
  return action === 'DELETE' ? true : res.json();
}

export async function sbSelect(table, query = 'select=*') {
  return safeRequest('SELECT', table, `${SUPABASE_URL}/rest/v1/${table}?${query}`, {
    headers: await authHeaders(),
  });
}

export async function sbInsert(table, payload) {
  return safeRequest('INSERT', table, `${SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: await authHeaders({ Prefer: 'return=representation' }),
    body: JSON.stringify(payload),
  });
}

export async function sbUpdate(table, filterQuery, patch) {
  return safeRequest('UPDATE', table, `${SUPABASE_URL}/rest/v1/${table}?${filterQuery}`, {
    method: 'PATCH',
    headers: await authHeaders({ Prefer: 'return=representation' }),
    body: JSON.stringify(patch),
  });
}

export async function sbDelete(table, filterQuery) {
  return safeRequest('DELETE', table, `${SUPABASE_URL}/rest/v1/${table}?${filterQuery}`, {
    method: 'DELETE',
    headers: await authHeaders(),
  });
}
