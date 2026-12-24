import {
  INITIAL_APPLICATIONS,
  INITIAL_CATEGORIES,
  INITIAL_COMPANIES,
  INITIAL_JOBS,
  INITIAL_RECRUITERS,
  INITIAL_STUDENTS,
} from '../data/mockData';
import { isSupabaseConfigured, sbInsert, sbSelect, sbUpdate } from '../lib/supabase';

const DB_KEYS = {
  students: 'winora_db_students_v3',
  recruiters: 'winora_db_recruiters_v3',
  companies: 'winora_db_companies_v3',
  categories: 'winora_db_categories_v3',
  jobs: 'winora_db_jobs_v3',
  applications: 'winora_db_applications_v3',
  savedMap: 'winora_db_saved_v3',
  recentMap: 'winora_db_recent_v3',
  messages: 'winora_db_messages_v3',
};

function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function mergeMissing(stored, defaults, idField) {
  if (!Array.isArray(stored) || stored.length === 0) return defaults;
  const existingIds = new Set(stored.map((item) => item?.[idField]));
  const missing = defaults.filter((item) => !existingIds.has(item?.[idField]));
  return missing.length ? [...stored, ...missing] : stored;
}

export function loadInitialDatabase() {
  return {
    students: readStore(DB_KEYS.students, INITIAL_STUDENTS),
    recruiters: readStore(DB_KEYS.recruiters, INITIAL_RECRUITERS),
    companies: mergeMissing(readStore(DB_KEYS.companies, INITIAL_COMPANIES), INITIAL_COMPANIES, 'company_id'),
    categories: readStore(DB_KEYS.categories, INITIAL_CATEGORIES),
    jobs: mergeMissing(readStore(DB_KEYS.jobs, INITIAL_JOBS), INITIAL_JOBS, 'job_id'),
    applications: readStore(DB_KEYS.applications, INITIAL_APPLICATIONS),
    savedByStudent: readStore(DB_KEYS.savedMap, { 'stu-001': ['job-205'] }),
    recentByStudent: readStore(DB_KEYS.recentMap, { 'stu-001': ['job-201', 'job-202'] }),
    contactMessages: readStore(DB_KEYS.messages, []),
  };
}

export async function hydrateFromRemoteSupabase() {
  if (!isSupabaseConfigured) return null;
  const [companies, jobs, applications, categories] = await Promise.all([
    sbSelect('companies', 'select=*&order=created_at.asc'),
    sbSelect('jobs', 'select=*&order=created_at.desc'),
    sbSelect('applications', 'select=*&order=created_at.desc'),
    sbSelect('categories', 'select=*'),
  ]);
  return {
    companies: companies?.length ? companies : null,
    jobs: jobs?.length ? jobs : null,
    applications: applications?.length ? applications : null,
    categories: categories?.length ? categories : null,
  };
}

export function saveStudents(students, updatedStudent) {
  writeStore(DB_KEYS.students, students);
  if (isSupabaseConfigured && updatedStudent) {
    sbUpdate('students', `student_id=eq.${encodeURIComponent(updatedStudent.student_id)}`, {
      name: updatedStudent.name,
      degree: updatedStudent.degree,
      cgpa: updatedStudent.cgpa,
      batch: updatedStudent.batch,
      city: updatedStudent.city,
      district: updatedStudent.district,
      skills: updatedStudent.skills,
      resume_filename: updatedStudent.resume_filename,
      status: updatedStudent.status,
    }).catch(() => {});
  }
}

export function saveRecruiters(recruiters) {
  writeStore(DB_KEYS.recruiters, recruiters);
}

export function saveCompanies(companies, updatedCompany) {
  writeStore(DB_KEYS.companies, companies);
  if (isSupabaseConfigured && updatedCompany) {
    sbUpdate('companies', `company_id=eq.${encodeURIComponent(updatedCompany.company_id)}`, {
      name: updatedCompany.name,
      description: updatedCompany.description,
      industry: updatedCompany.industry,
      headquarters: updatedCompany.headquarters,
      website: updatedCompany.website,
      verified_status: updatedCompany.verified_status,
      verified_at: updatedCompany.verified_at,
      verified_by: updatedCompany.verified_by,
    }).catch(() => {});
  }
}

export function saveCategories(categories) {
  writeStore(DB_KEYS.categories, categories);
}

export function saveJobs(jobs, createdJob = null, patchedJobId = null, patch = null) {
  writeStore(DB_KEYS.jobs, jobs);
  if (isSupabaseConfigured && createdJob) {
    sbInsert('jobs', createdJob).catch(() => {});
  }
  if (isSupabaseConfigured && patchedJobId && patch) {
    sbUpdate('jobs', `job_id=eq.${encodeURIComponent(patchedJobId)}`, patch).catch(() => {});
  }
}

export function saveApplications(applications, newApp = null, patchedAppId = null, patch = null) {
  writeStore(DB_KEYS.applications, applications);
  if (isSupabaseConfigured && newApp) {
    sbInsert('applications', newApp).catch(() => {});
  }
  if (isSupabaseConfigured && patchedAppId && patch) {
    sbUpdate(
      'applications',
      `application_id=eq.${encodeURIComponent(patchedAppId)}`,
      patch
    ).catch(() => {});
  }
}

export function saveSavedOpportunities(savedMap) {
  writeStore(DB_KEYS.savedMap, savedMap);
}

export function saveRecentlyViewed(recentMap) {
  writeStore(DB_KEYS.recentMap, recentMap);
}

export function saveContactMessage(messages, newMessage) {
  writeStore(DB_KEYS.messages, messages);
  if (isSupabaseConfigured && newMessage) {
    sbInsert('contact_messages', newMessage).catch(() => {});
  }
}
