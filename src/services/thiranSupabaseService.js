// Live Supabase service for Thiran X (7 PoC features):
// 1. Database Record & Smart Suggestion Feed (`opportunities` joined with `companies`)
// 2. Resume & Skill-Gap Analysis (`profiles.skills`, `profiles.resume_text`)
// 3. Fake Company Verification & Trust Score (`companies.verification_status === 'Verified'`)
// 4. Open Interview Days & Deadline Countdown Tracking
// 5. Automatic Hiding of Expired/Inactive Postings
// 6. Domain-Specific Skill Matching (`opportunities.domain`, `profiles.preferred_domain`)
// 7. Work-Mode Shortlisting & Custom Sorting (`profiles.preferred_work_mode`)
// Configured strictly via VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in src/lib/supabase.js.
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export const OPPORTUNITY_TYPES = ['All', 'Job', 'Internship'];
export const WORK_MODE_FILTERS = ['All', 'Remote', 'Hybrid', 'On-site'];
export const DOMAIN_FILTERS = [
  'All',
  'AI & Machine Learning',
  'Frontend & UI/UX',
  'Full-Stack',
  'Data Science',
  'Software Engineering',
];
export const SORT_OPTIONS = [
  { id: 'best-match', label: 'Best Skill Match' },
  { id: 'highest-trust', label: 'Highest Trust Score' },
  { id: 'closing-soon', label: 'Closing Soon' },
  { id: 'latest', label: 'Latest' },
];

// Comprehensive keyword dictionary for automatic resume text extraction
export const RESUME_SKILL_KEYWORDS = [
  'React',
  'React.js',
  'Next.js',
  'TypeScript',
  'JavaScript',
  'HTML',
  'CSS',
  'Tailwind CSS',
  'Redux',
  'Vue',
  'Angular',
  'Node.js',
  'Express',
  'Python',
  'Machine Learning',
  'Deep Learning',
  'NLP',
  'TensorFlow',
  'PyTorch',
  'Scikit-learn',
  'Pandas',
  'NumPy',
  'Data Science',
  'Data Analysis',
  'SQL',
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'Supabase',
  'Firebase',
  'REST API',
  'GraphQL',
  'Java',
  'Spring Boot',
  'C++',
  'C#',
  'Go',
  'Git',
  'Docker',
  'Kubernetes',
  'AWS',
  'GCP',
  'Azure',
  'Linux',
  'CI/CD',
  'Figma',
  'UI/UX',
  'Power BI',
  'Tableau',
  'Excel',
  'Data Structures',
  'Algorithms',
  'System Design',
  'Testing',
  'Jest',
];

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

export function getDisplayNameFromUser(user, profile = null) {
  const profileName = (profile?.full_name || profile?.name || '').trim();
  if (profileName) return profileName;
  if (!user) return '';
  const meta = user.user_metadata || {};
  const fullName = (meta.full_name || meta.name || '').trim();
  if (fullName) return fullName;
  const email = (user.email || '').trim();
  if (!email) return 'Candidate';
  const localPart = email.split('@')[0] || '';
  return (
    localPart
      .replace(/[._-]+/g, ' ')
      .replace(/\d+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ') || 'Candidate'
  );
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

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Extract matching technical & domain keywords from pasted resume text
export function extractSkillsFromResumeText(resumeText, extraKeywords = []) {
  const text = String(resumeText || '').trim();
  if (!text) return [];
  const lowerText = text.toLowerCase();

  const candidatePool = normalizeSkillList([
    ...RESUME_SKILL_KEYWORDS,
    ...normalizeSkillList(extraKeywords),
  ]);

  const found = [];
  for (const keyword of candidatePool) {
    const kwLower = keyword.toLowerCase();
    // Handle short/symbol keywords like "Go", "HTML", "C++", "C#", "SQL" safely
    if (kwLower.length <= 2 || /[+#.]/.test(kwLower)) {
      const pattern = new RegExp(`(?:^|[^a-z0-9])${escapeRegex(kwLower)}(?:$|[^a-z0-9])`, 'i');
      if (pattern.test(text)) {
        found.push(keyword);
      }
    } else if (lowerText.includes(kwLower)) {
      found.push(keyword);
    }
  }
  return normalizeSkillList(found);
}

// Suggest preferred domain from extracted skills / resume text
export function inferDomainFromSkills(skills = []) {
  const lower = new Set(normalizeSkillList(skills).map((s) => s.toLowerCase()));
  const countMatches = (arr) => arr.filter((k) => lower.has(k.toLowerCase())).length;

  const scores = [
    { domain: 'AI & Machine Learning', score: countMatches(['Machine Learning', 'Deep Learning', 'NLP', 'TensorFlow', 'PyTorch', 'Scikit-learn']) },
    { domain: 'Data Science', score: countMatches(['Data Science', 'Data Analysis', 'Pandas', 'NumPy', 'Power BI', 'Tableau', 'SQL']) },
    { domain: 'Frontend & UI/UX', score: countMatches(['React', 'React.js', 'Tailwind CSS', 'TypeScript', 'Figma', 'UI/UX', 'HTML', 'CSS']) },
    { domain: 'Full-Stack', score: countMatches(['Node.js', 'Express', 'React', 'MongoDB', 'PostgreSQL', 'Next.js', 'REST API']) },
    { domain: 'Software Engineering', score: countMatches(['Java', 'C++', 'Data Structures', 'Algorithms', 'System Design', 'Spring Boot', 'Go']) },
  ];
  scores.sort((a, b) => b.score - a.score);
  return scores[0].score > 0 ? scores[0].domain : null;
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

// Local calendar-day helpers (YYYY-MM-DD safe)
export function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDaysFromToday(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const clean = dateStr.slice(0, 10);
  const target = new Date(`${clean}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const todayStr = getTodayDateString();
  const today = new Date(`${todayStr}T00:00:00`);
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / 86400000);
}

export function isDatePast(dateStr) {
  if (!dateStr) return false;
  const days = getDaysFromToday(dateStr);
  return days !== null && days < 0;
}

export function isDeadlineExpired(deadline) {
  return isDatePast(deadline);
}

export function formatDeadline(dateStr) {
  if (!dateStr) return 'Open';
  const clean = String(dateStr).slice(0, 10);
  const date = new Date(`${clean}T00:00:00`);
  if (Number.isNaN(date.getTime())) return String(dateStr);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getCountdownLabel(dateStr, prefix) {
  const days = getDaysFromToday(dateStr);
  if (days === null) return null;
  if (days < 0) return `${prefix} closed`;
  if (days === 0) return `${prefix} today`;
  if (days === 1) return `${prefix} in 1 day`;
  return `${prefix} in ${days} days`;
}

// Strict PoC visibility check:
// - Exclude opportunities if is_active === false
// - Exclude if deadline < today
// - Exclude if open_interview_date < today
// - Only display opportunities where companies.verification_status === 'Verified'
export function isOpportunityEligibleForDisplay(opp) {
  if (!opp) return { visible: false, reason: 'missing' };
  const company = opp.companies;
  const verificationStatus = String(company?.verification_status || '').trim();
  if (verificationStatus !== 'Verified') {
    return { visible: false, reason: 'unverified' };
  }
  if (opp.is_active === false) {
    return { visible: false, reason: 'inactive' };
  }
  if (opp.deadline && isDatePast(opp.deadline)) {
    return { visible: false, reason: 'expired' };
  }
  if (opp.open_interview_date && isDatePast(opp.open_interview_date)) {
    return { visible: false, reason: 'expired' };
  }
  return { visible: true, reason: null };
}

export function getCompanyRating(company) {
  const raw = company?.rating ?? company?.review_rating;
  if (raw === null || raw === undefined || Number.isNaN(Number(raw))) return null;
  return Number(raw).toFixed(1);
}

export function getCompanyTrustScore(company) {
  const raw = company?.trust_score;
  if (raw === null || raw === undefined || Number.isNaN(Number(raw))) {
    return company?.verification_status === 'Verified' ? 85 : 0;
  }
  return Math.max(0, Math.min(100, Math.round(Number(raw))));
}

export function isTopRecommendedOpportunity({ opp, matchPercent, userSkills, preferredDomain }) {
  if (!opp) return false;
  const domainMatches =
    Boolean(preferredDomain) &&
    preferredDomain !== 'All' &&
    String(opp.domain || '').toLowerCase() === String(preferredDomain).toLowerCase();

  if (userSkills.length > 0 && matchPercent >= 60) return true;
  if (domainMatches && userSkills.length > 0 && matchPercent >= 33) return true;
  if (domainMatches && userSkills.length === 0) return true;
  return false;
}

// --- 1. Google Auth Helpers ---

export async function startGoogleSignIn() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
    );
  }

  try {
    localStorage.setItem('auth_intent', 'login');
    localStorage.removeItem('selected_role');
  } catch {
    // ignore storage restrictions
  }

  const redirectTo =
    typeof window !== 'undefined'
      ? `${window.location.origin}/auth/callback?intent=login`
      : undefined;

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

// --- 2. Verified Opportunities Feed & Direct Portal Queries (Public) ---

export const COMPANY_JOIN_SELECT =
  'id, name, linkedin_url, iso_certified, startuptn_registered, govt_registered, verification_status, trust_score, rating, is_verified, review_rating';

const COMPANY_LOGO_PALETTES = [
  'bg-indigo-600 text-white',
  'bg-violet-600 text-white',
  'bg-sky-600 text-white',
  'bg-emerald-600 text-white',
  'bg-fuchsia-600 text-white',
  'bg-blue-600 text-white',
  'bg-teal-600 text-white',
  'bg-purple-600 text-white',
];

function getCompanyInitials(name = '') {
  const words = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'TX';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function getCompanyLogoColor(name = '') {
  let hash = 0;
  const str = String(name || '');
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) % 100000;
  }
  return COMPANY_LOGO_PALETTES[Math.abs(hash) % COMPANY_LOGO_PALETTES.length];
}

function extractDomainLabel(rawUrl) {
  const safe = sanitizeExternalUrl(rawUrl);
  if (!safe) return '';
  try {
    const parsed = new URL(safe);
    return parsed.hostname.replace(/^www\./, '') + (parsed.pathname === '/' ? '' : parsed.pathname);
  } catch {
    return String(rawUrl || '').replace(/^https?:\/\//, '');
  }
}

export function shouldExcludeOpportunity(opp) {
  if (!opp) return true;
  const titleLower = String(opp.title || '').toLowerCase();
  if (titleLower.includes('expired') || titleLower.includes('scam')) {
    return true;
  }
  if (opp.deadline && isDatePast(opp.deadline)) {
    return true;
  }
  return false;
}

export function isActiveOpportunityRow(opp) {
  return !shouldExcludeOpportunity(opp);
}

export function mapSupabaseCompanyToUi(row, linkedOpportunities = null) {
  if (!row) return null;
  const opps = Array.isArray(linkedOpportunities)
    ? linkedOpportunities
    : Array.isArray(row.opportunities)
      ? row.opportunities
      : [];
  const activeOpps = opps.filter(isActiveOpportunityRow);
  const activeJobsCount = activeOpps.filter((o) => o.opportunity_type === 'Job').length;
  const activeInternshipsCount = activeOpps.filter((o) => o.opportunity_type === 'Internship').length;
  const safeLinkedin = sanitizeExternalUrl(row.linkedin_url);
  const verificationRaw = String(row.verification_status || '').trim().toLowerCase();
  const verifiedStatus =
    verificationRaw === 'verified'
      ? 'verified'
      : verificationRaw === 'flagged'
        ? 'flagged'
        : verificationRaw === 'pending'
          ? 'pending'
          : row.is_verified
            ? 'verified'
            : 'pending';

  const domains = [...new Set(activeOpps.map((o) => o.domain).filter(Boolean))];
  const trustScore = getCompanyTrustScore(row);
  const ratingVal = getCompanyRating(row);
  const industryLabel =
    row.industry ||
    (domains.length > 0 ? domains.join(' · ') : 'Verified Employer');
  const trustBits = [];
  if (row.iso_certified) trustBits.push('ISO Certified');
  if (row.startuptn_registered) trustBits.push('StartupTN Registered');
  if (row.govt_registered) trustBits.push('Govt Registered');

  return {
    company_id: row.id,
    id: row.id,
    name: row.name || 'Company',
    logo_initials: getCompanyInitials(row.name),
    logo_color: getCompanyLogoColor(row.name),
    linkedin_url: safeLinkedin,
    website: safeLinkedin || sanitizeExternalUrl(row.website) || '',
    domain: extractDomainLabel(safeLinkedin || row.website || ''),
    industry: industryLabel,
    headquarters: row.headquarters || 'Tamil Nadu, India',
    company_size: row.company_size || '',
    verified_status: verifiedStatus,
    verification_status: row.verification_status || (verifiedStatus === 'verified' ? 'Verified' : 'Pending'),
    iso_certified: Boolean(row.iso_certified),
    startuptn_registered: Boolean(row.startuptn_registered),
    govt_registered: Boolean(row.govt_registered),
    trust_score: trustScore,
    rating: ratingVal ? Number(ratingVal) : null,
    review_rating: row.review_rating ?? null,
    description:
      row.description ||
      `${row.name || 'This employer'} is listed on Thiran X${
        trustBits.length > 0 ? ` with ${trustBits.join(', ')} verification` : ''
      }.`,
    active_jobs_count: activeJobsCount,
    active_internships_count: activeInternshipsCount,
    active_opportunity_count: activeOpps.length,
    trust_metrics: {
      response_rate: trustScore ? `${trustScore}%` : 'Verified',
      avg_review_days: ratingVal ? `${ratingVal} ★` : 'Active',
      hires_this_quarter: activeOpps.length,
      domain_dns_match: verifiedStatus === 'verified',
    },
    source: 'supabase',
  };
}

export function mapSupabaseOpportunityToUi(row) {
  if (!row) return null;
  const typeRaw = String(row.opportunity_type || row.type || 'Job').trim().toLowerCase();
  const isInternship = typeRaw === 'internship';
  const stipendOrSalary = row.stipend_or_salary || (isInternship ? 'Disclosed on apply' : 'Competitive');
  const isUnpaid = /unpaid/i.test(String(stipendOrSalary));
  const skills = normalizeSkillList(row.required_skills);
  const compUi = row.companies ? mapSupabaseCompanyToUi(row.companies) : null;
  const locationText = row.location || '';
  const openInterviewText = row.open_interview_date
    ? `Open interview scheduled on ${formatDeadline(row.open_interview_date)}.`
    : '';
  const categoryText = row.domain || row.category || '';
  const experienceText = row.experience_level || row.experience || '';
  const deadlineClean = row.deadline ? String(row.deadline).slice(0, 10) : '';

  return {
    job_id: row.id,
    id: row.id,
    company_id: row.company_id,
    title: row.title || 'Untitled Opportunity',
    opportunity_type: isInternship ? 'Internship' : 'Job',
    type: isInternship ? 'Internship' : 'Job',
    is_internship: isInternship,
    category: categoryText,
    domain: categoryText,
    work_mode: row.work_mode || '',
    city: locationText,
    district: '',
    location: locationText,
    stipend: stipendOrSalary,
    stipend_or_salary: stipendOrSalary,
    salary_range: stipendOrSalary,
    is_unpaid: isUnpaid,
    duration: isInternship ? 'Flexible' : 'Full-Time',
    experience_level: experienceText,
    skills_required: skills,
    required_skills: skills,
    expiry_date: deadlineClean,
    deadline: deadlineClean,
    open_interview_date: row.open_interview_date || null,
    is_active: row.is_active !== false,
    is_archived: false,
    featured: Boolean(row.companies && getCompanyTrustScore(row.companies) >= 90),
    reported_count: 0,
    description: [
      `${row.title || 'This role'} at ${row.companies?.name || 'a verified employer'}${
        row.work_mode || locationText ? ` (${[row.work_mode, locationText].filter(Boolean).join(' · ')})` : ''
      }.`,
      skills.length > 0 ? `Required skills: ${skills.join(', ')}.` : '',
      openInterviewText,
    ]
      .filter(Boolean)
      .join(' '),
    responsibilities: [],
    requirements: skills.map((s) => `Hands-on experience with ${s}`),
    eligibility_criteria: {
      min_cgpa: 0,
      eligible_batches: [2025, 2026, 2027],
      degree: 'Open to eligible students & job seekers',
    },
    mentorship: {
      available: isInternship,
      mentor_role: isInternship ? 'Team Mentor' : 'Standard Onboarding',
      details: openInterviewText || `Compensation: ${stipendOrSalary}`,
    },
    companies: row.companies || null,
    company_ui: compUi,
    raw_opportunity: row,
    source: 'supabase',
  };
}

async function queryOpportunitiesWithCompanyJoin(extraFilter = null) {
  if (!isSupabaseConfigured || !supabase) {
    return { data: [], error: 'Supabase environment variables are not configured.' };
  }

  const run = async (companyFields) => {
    let req = supabase
      .from('opportunities')
      .select(`*, companies(${companyFields})`)
      .order('deadline', { ascending: true, nullsFirst: false });
    if (extraFilter?.column && extraFilter?.value !== undefined) {
      req = req.eq(extraFilter.column, extraFilter.value);
    }
    return req;
  };

  let res = await run(COMPANY_JOIN_SELECT);
  if (res.error) {
    // Graceful fallback if optional company columns differ across environments
    res = await run('name, linkedin_url, iso_certified, startuptn_registered');
  }
  if (res.error) {
    res = await run('*');
  }
  if (res.error) {
    return { data: [], error: res.error.message || 'Failed to load opportunities.' };
  }

  return { data: Array.isArray(res.data) ? res.data : [], error: null };
}

export async function fetchVerifiedOpportunities() {
  return queryOpportunitiesWithCompanyJoin();
}

export async function fetchAllOpportunitiesFromSupabase() {
  const { data, error } = await queryOpportunitiesWithCompanyJoin();
  if (error) {
    return { data: [], error };
  }
  return {
    data: data.filter((opp) => !shouldExcludeOpportunity(opp)),
    error: null,
  };
}

export async function fetchJobsFromSupabase() {
  const { data, error } = await queryOpportunitiesWithCompanyJoin();
  if (error) {
    return { data: [], error };
  }

  const jobs = data.filter((opp) => {
    if (shouldExcludeOpportunity(opp)) return false;
    const typeRaw = String(opp.opportunity_type || opp.type || 'Job').trim().toLowerCase();
    return typeRaw !== 'internship';
  });

  return { data: jobs, error: null };
}

export async function fetchInternshipsFromSupabase() {
  const { data, error } = await queryOpportunitiesWithCompanyJoin();
  if (error) {
    return { data: [], error };
  }

  const internships = data.filter((opp) => {
    if (shouldExcludeOpportunity(opp)) return false;
    const typeRaw = String(opp.opportunity_type || opp.type || '').trim().toLowerCase();
    return typeRaw === 'internship';
  });

  return { data: internships, error: null };
}

export async function fetchCompaniesWithCountsFromSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    return { data: [], error: 'Supabase environment variables are not configured.' };
  }

  const { data, error } = await supabase
    .from('companies')
    .select(
      `${COMPANY_JOIN_SELECT}, opportunities(id, title, opportunity_type, is_active, deadline, open_interview_date, domain, work_mode, location)`
    )
    .order('name', { ascending: true });

  if (error) {
    const fallback = await supabase
      .from('companies')
      .select('id, name, verification_status, trust_score, opportunities(id, title, opportunity_type, deadline)')
      .order('name', { ascending: true });
    if (!fallback.error) {
      return { data: Array.isArray(fallback.data) ? fallback.data : [], error: null };
    }
    return fetchVerifiedCompanies();
  }

  return { data: Array.isArray(data) ? data : [], error: null };
}

export async function fetchVerifiedCompanies() {
  if (!isSupabaseConfigured || !supabase) {
    return { data: [], error: 'Supabase environment variables are not configured.' };
  }

  const { data, error } = await supabase
    .from('companies')
    .select('*')
    .eq('verification_status', 'Verified')
    .order('name', { ascending: true });

  if (error) {
    return { data: [], error: error.message || 'Unable to load verified companies.' };
  }

  const verifiedOnly = (Array.isArray(data) ? data : []).filter(
    (c) => String(c?.verification_status || '').trim() === 'Verified'
  );
  return { data: verifiedOnly, error: null };
}

export function subscribeToThiranXRealtime(onChange) {
  if (!isSupabaseConfigured || !supabase || typeof onChange !== 'function') {
    return () => {};
  }

  const channel = supabase
    .channel('thiranx-realtime')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'opportunities' },
      (payload) => onChange('opportunities', payload)
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'companies' },
      (payload) => onChange('companies', payload)
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

export async function createVerifiedOpportunity(input, verifiedCompanies = []) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData?.session?.user) {
    throw new Error('Please sign in to post an opportunity.');
  }

  const companyId = String(input?.company_id || '').trim();
  const matchedCompany = verifiedCompanies.find(
    (c) => c.id === companyId && String(c.verification_status || '').trim() === 'Verified'
  );
  if (!companyId || (verifiedCompanies.length > 0 && !matchedCompany)) {
    throw new Error('Please select a verified company from the list.');
  }

  const title = String(input?.title || '').trim();
  if (title.length < 3) {
    throw new Error('Opportunity title must be at least 3 characters.');
  }

  const opportunityType = input?.opportunity_type === 'Job' ? 'Job' : 'Internship';
  const workMode = ['Remote', 'Hybrid', 'On-site'].includes(input?.work_mode)
    ? input.work_mode
    : 'Hybrid';
  const domain = DOMAIN_FILTERS.filter((d) => d !== 'All').includes(input?.domain)
    ? input.domain
    : 'Frontend & UI/UX';

  const location = String(input?.location || '').trim();
  if (!location) {
    throw new Error('Please enter a location.');
  }

  const stipendOrSalary = String(input?.stipend_or_salary || '').trim();
  if (!stipendOrSalary) {
    throw new Error('Please enter a stipend or salary.');
  }

  const requiredSkills = normalizeSkillList(input?.required_skills);
  if (requiredSkills.length === 0) {
    throw new Error('Please add at least one required skill.');
  }

  const deadline = String(input?.deadline || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
    throw new Error('Please choose a valid application deadline date.');
  }
  if (isDatePast(deadline)) {
    throw new Error('Application deadline cannot be in the past.');
  }

  const openInterviewRaw = String(input?.open_interview_date || '').trim();
  let openInterviewDate = null;
  if (openInterviewRaw) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(openInterviewRaw)) {
      throw new Error('Please choose a valid open interview date.');
    }
    if (isDatePast(openInterviewRaw)) {
      throw new Error('Open interview date cannot be in the past.');
    }
    openInterviewDate = openInterviewRaw;
  }

  const payload = {
    company_id: companyId,
    title,
    opportunity_type: opportunityType,
    type: opportunityType,
    work_mode: workMode,
    domain,
    location,
    stipend_or_salary: stipendOrSalary,
    required_skills: requiredSkills,
    deadline,
    open_interview_date: openInterviewDate,
    is_active: true,
  };

  const { data, error } = await supabase
    .from('opportunities')
    .insert(payload)
    .select('*, companies(*)')
    .single();

  if (error) {
    throw new Error(error.message || 'Unable to publish opportunity.');
  }

  return data;
}

// --- 3. Candidate Profile (Protected, scoped by id = user.id) ---

export async function fetchCandidateProfile(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return { data: null, error: null };
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, role')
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
      resume_text: data.resume_text || '',
      preferred_domain: data.preferred_domain || 'All',
      preferred_work_mode: data.preferred_work_mode || 'All',
    },
    error: null,
  };
}

function normalizeLoadedProfile(row) {
  if (!row) return null;
  const resolvedName = (row.full_name || row.name || '').trim();
  return {
    ...row,
    full_name: resolvedName,
    name: resolvedName,
    skills: normalizeSkillList(row.skills),
    resume_text: row.resume_text || '',
    preferred_domain: row.preferred_domain || 'All',
    preferred_work_mode: row.preferred_work_mode || 'All',
  };
}

export async function updateProfileDisplayName(user, newName) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  if (!user?.id) {
    throw new Error('Please sign in to update your name.');
  }
  const cleanName = String(newName || '').trim();
  if (cleanName.length < 2) {
    throw new Error('Full name must be at least 2 characters.');
  }

  let updateResult = await supabase
    .from('profiles')
    .update({ full_name: cleanName, updated_at: new Date().toISOString() })
    .eq('id', user.id)
    .select('id, full_name, email, role')
    .maybeSingle();

  if (
    updateResult.error &&
    (updateResult.error.code === 'PGRST204' || /updated_at/i.test(updateResult.error.message || ''))
  ) {
    updateResult = await supabase
      .from('profiles')
      .update({ full_name: cleanName })
      .eq('id', user.id)
      .select('id, full_name, email, role')
      .maybeSingle();
  }

  const { data: updatedRow, error: profileErr } = updateResult;

  if (profileErr) {
    throw new Error(`Profile update failed: ${profileErr.message || 'Unable to update your profile name.'}`);
  }
  if (!updatedRow) {
    const err = new Error('Your account profile was removed or deactivated.');
    err.code = 'PROFILE_DELETED';
    throw err;
  }

  const { data: authUpdateData, error: authUpdateErr } = await supabase.auth.updateUser({
    data: {
      full_name: cleanName,
    },
  });
  if (authUpdateErr) {
    throw new Error(`Auth name update failed: ${authUpdateErr.message || 'Failed to update account name.'}`);
  }

  return {
    profile: normalizeLoadedProfile({ ...updatedRow, full_name: cleanName }),
    authUser: authUpdateData?.user || {
      ...user,
      user_metadata: { ...(user.user_metadata || {}), full_name: cleanName },
    },
  };
}

export async function updateCandidateProfile(
  user,
  { full_name, name, skills, resume_text, preferred_domain, preferred_work_mode }
) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  if (!user?.id) {
    throw new Error('Please sign in with Google to save your profile.');
  }

  const cleanSkills = normalizeSkillList(skills);
  const safeMode = WORK_MODE_FILTERS.includes(preferred_work_mode)
    ? preferred_work_mode
    : 'All';
  const safeDomain = DOMAIN_FILTERS.includes(preferred_domain)
    ? preferred_domain
    : 'All';
  const cleanResume = String(resume_text || '').trim().slice(0, 20000);
  const cleanName = String(full_name ?? name ?? '').trim();

  if (cleanName && cleanName.length < 2) {
    throw new Error('Full name must be at least 2 characters.');
  }

  let updated = null;
  if (cleanName) {
    let updateResult = await supabase
      .from('profiles')
      .update({ full_name: cleanName, updated_at: new Date().toISOString() })
      .eq('id', user.id)
      .select('id, full_name, email, role')
      .maybeSingle();

    if (
      updateResult.error &&
      (updateResult.error.code === 'PGRST204' || /updated_at/i.test(updateResult.error.message || ''))
    ) {
      updateResult = await supabase
        .from('profiles')
        .update({ full_name: cleanName })
        .eq('id', user.id)
        .select('id, full_name, email, role')
        .maybeSingle();
    }

    if (updateResult.error) {
      throw new Error(`Profile update failed: ${updateResult.error.message || 'Failed to update profile.'}`);
    }
    updated = updateResult.data;
  } else {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, email, role')
      .eq('id', user.id)
      .maybeSingle();

    if (error) {
      throw new Error(`Profile lookup failed: ${error.message || 'Failed to load profile.'}`);
    }
    updated = data;
  }

  if (!updated) {
    const err = new Error('Your account profile was removed or deactivated.');
    err.code = 'PROFILE_DELETED';
    throw err;
  }

  const resolvedRole = String(updated.role || user.user_metadata?.role || 'student').toLowerCase();
  const resolvedName = cleanName || updated.full_name || '';
  const resolvedEmail = (updated.email || user.email || '').trim().toLowerCase();

  // Sync student skills & name to public.students (best-effort)
  if (resolvedRole === 'student') {
    try {
      await supabase.from('students').upsert(
        {
          student_id: user.id,
          name: resolvedName,
          email: resolvedEmail,
          skills: cleanSkills,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'student_id' }
      );
    } catch {
      // ignore if optional student row update is blocked by RLS
    }
  } else if (resolvedRole === 'recruiter' && cleanName) {
    try {
      await supabase.from('recruiters').upsert(
        {
          recruiter_id: user.id,
          name: resolvedName,
          email: resolvedEmail,
        },
        { onConflict: 'recruiter_id' }
      );
    } catch {
      // ignore if optional recruiter row update is blocked by RLS
    }
  }

  let updatedAuthUser = user;
  if (cleanName) {
    const { data: authUpdateData, error: authUpdateErr } = await supabase.auth.updateUser({
      data: {
        full_name: cleanName,
      },
    });
    if (authUpdateErr) {
      throw new Error(`Auth name update failed: ${authUpdateErr.message || 'Failed to update auth display name.'}`);
    }
    updatedAuthUser = authUpdateData?.user || {
      ...user,
      user_metadata: { ...(user.user_metadata || {}), full_name: cleanName },
    };
  }

  return {
    profile: normalizeLoadedProfile({
      ...updated,
      full_name: resolvedName,
      skills: cleanSkills,
      resume_text: cleanResume,
      preferred_domain: safeDomain,
      preferred_work_mode: safeMode,
    }),
    authUser: updatedAuthUser,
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
