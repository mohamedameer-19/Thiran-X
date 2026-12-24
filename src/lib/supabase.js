// Lightweight Supabase PostgREST & GoTrue Auth REST client
const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

function headers(token, extra = {}) {
  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${token || SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

export async function sbSelect(table, query = 'select=*') {
  if (!isSupabaseConfigured) return null;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, {
    headers: headers(),
  });
  if (!res.ok) throw new Error(`Supabase SELECT ${table} failed (${res.status})`);
  return res.json();
}

export async function sbInsert(table, payload) {
  if (!isSupabaseConfigured) return null;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: headers(null, { Prefer: 'return=representation' }),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Supabase INSERT ${table} failed (${res.status})`);
  return res.json();
}

export async function sbUpdate(table, filterQuery, patch) {
  if (!isSupabaseConfigured) return null;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${filterQuery}`, {
    method: 'PATCH',
    headers: headers(null, { Prefer: 'return=representation' }),
    body: JSON.stringify(patch),
  });
  if (!res.ok) throw new Error(`Supabase UPDATE ${table} failed (${res.status})`);
  return res.json();
}

export async function sbDelete(table, filterQuery) {
  if (!isSupabaseConfigured) return null;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${filterQuery}`, {
    method: 'DELETE',
    headers: headers(),
  });
  if (!res.ok) throw new Error(`Supabase DELETE ${table} failed (${res.status})`);
  return true;
}
