import { timingSafeEqual } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const REMOTIVE_API_URL = 'https://remotive.com/api/remote-jobs?category=software-dev&limit=20';
const FETCH_TIMEOUT_MS = 15000;
const DEADLINE_DAYS_AHEAD = 30;
const MAX_SKILLS = 6;

function isAuthorized(authHeader, cronSecret) {
  if (typeof authHeader !== 'string' || !cronSecret) return false;
  const expected = `Bearer ${cronSecret}`;
  const authBuf = Buffer.from(authHeader, 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');
  if (authBuf.length !== expectedBuf.length) return false;
  return timingSafeEqual(authBuf, expectedBuf);
}

function escapeLikePattern(value) {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

function formatDateUTC(date) {
  return date.toISOString().slice(0, 10);
}

function normalizeSkills(tags) {
  if (!Array.isArray(tags)) return [];
  const unique = [];
  const seen = new Set();
  for (const tag of tags) {
    if (typeof tag !== 'string') continue;
    const cleaned = tag.trim().slice(0, 64);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(cleaned);
    if (unique.length >= MAX_SKILLS) break;
  }
  return unique;
}

function classifyOpportunity(title, jobType) {
  const combined = `${title || ''} ${jobType || ''}`.toLowerCase();
  return combined.includes('intern') ? 'Internship' : 'Job';
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && !isAuthorized(req.headers?.authorization, cronSecret)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    return res.status(500).json({
      error: 'Missing required server environment variables (VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY).',
    });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  try {
    const now = new Date();
    const today = formatDateUTC(now);
    const deadline = formatDateUTC(
      new Date(now.getTime() + DEADLINE_DAYS_AHEAD * 24 * 60 * 60 * 1000)
    );

    // Step A: Deactivate expired opportunities
    const { error: deactivateError } = await supabase
      .from('opportunities')
      .update({ is_active: false })
      .lt('deadline', today)
      .eq('is_active', true);

    if (deactivateError) {
      throw new Error(`Failed to deactivate expired opportunities: ${deactivateError.message}`);
    }

    // Step B: Fetch up to 20 software engineering listings from Remotive
    const response = await fetch(REMOTIVE_API_URL, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (!response.ok) {
      throw new Error(`Remotive API returned HTTP ${response.status}`);
    }

    const payload = await response.json();
    const jobs = Array.isArray(payload?.jobs) ? payload.jobs.slice(0, 20) : [];
    const fetched = jobs.length;
    let added = 0;

    // Step C: Upsert companies and insert non-duplicate opportunities
    const companyCache = new Map();

    for (const item of jobs) {
      const title = typeof item?.title === 'string' ? item.title.trim() : '';
      const companyName = typeof item?.company_name === 'string' ? item.company_name.trim() : '';

      if (!title || !companyName) continue;

      const cacheKey = companyName.toLowerCase();
      let companyId = companyCache.get(cacheKey);

      if (!companyId) {
        const { data: existingCompany, error: findCompanyError } = await supabase
          .from('companies')
          .select('id')
          .ilike('name', escapeLikePattern(companyName))
          .limit(1)
          .maybeSingle();

        if (findCompanyError) {
          throw new Error(`Failed to lookup company "${companyName}": ${findCompanyError.message}`);
        }

        if (existingCompany?.id) {
          companyId = existingCompany.id;
        } else {
          const { data: newCompany, error: insertCompanyError } = await supabase
            .from('companies')
            .insert({
              name: companyName,
              is_verified: false,
              verification_status: 'Pending',
              trust_score: 65,
            })
            .select('id')
            .single();

          if (insertCompanyError) {
            throw new Error(`Failed to insert company "${companyName}": ${insertCompanyError.message}`);
          }

          companyId = newCompany.id;
        }

        companyCache.set(cacheKey, companyId);
      }

      const { data: existingOpportunity, error: findOppError } = await supabase
        .from('opportunities')
        .select('id')
        .eq('company_id', companyId)
        .eq('title', title)
        .limit(1)
        .maybeSingle();

      if (findOppError) {
        throw new Error(`Failed to check existing opportunity "${title}": ${findOppError.message}`);
      }

      if (existingOpportunity) continue;

      const opportunityType = classifyOpportunity(title, item?.job_type);
      const location =
        typeof item?.candidate_required_location === 'string' &&
        item.candidate_required_location.trim()
          ? item.candidate_required_location.trim()
          : 'Remote';
      const stipendOrSalary =
        typeof item?.salary === 'string' && item.salary.trim()
          ? item.salary.trim()
          : 'Not disclosed';
      const requiredSkills = normalizeSkills(item?.tags);

      const { error: insertOppError } = await supabase.from('opportunities').insert({
        company_id: companyId,
        title,
        opportunity_type: opportunityType,
        type: opportunityType,
        work_mode: 'Remote',
        location,
        stipend_or_salary: stipendOrSalary,
        required_skills: requiredSkills,
        deadline,
        domain: 'Software Engineering',
        is_active: true,
      });

      if (insertOppError) {
        throw new Error(`Failed to insert opportunity "${title}": ${insertOppError.message}`);
      }

      added += 1;
    }

    return res.status(200).json({ success: true, fetched, added });
  } catch (error) {
    return res.status(500).json({ error: error?.message || 'Failed to sync jobs.' });
  }
}
