-- WINORA Complete Job & Internship Portal — PostgreSQL Schema (Supabase Ready)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public.user_roles (
  role_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_name VARCHAR(32) NOT NULL UNIQUE CHECK (role_name IN ('student', 'recruiter', 'admin'))
);

CREATE TABLE IF NOT EXISTS public.categories (
  category_id TEXT PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  description TEXT
);

CREATE TABLE IF NOT EXISTS public.companies (
  company_id TEXT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  website VARCHAR(255),
  domain VARCHAR(160) NOT NULL,
  industry VARCHAR(120),
  headquarters VARCHAR(160),
  company_size VARCHAR(64),
  verified_status VARCHAR(24) NOT NULL DEFAULT 'pending' CHECK (verified_status IN ('verified', 'pending', 'flagged')),
  verified_by TEXT,
  verified_at TEXT,
  trust_metrics JSONB NOT NULL DEFAULT '{}'::jsonb,
  logo_initials VARCHAR(8),
  logo_color VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.students (
  student_id TEXT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  degree VARCHAR(160) NOT NULL,
  cgpa NUMERIC(3,2) NOT NULL DEFAULT 7.5,
  batch INT NOT NULL DEFAULT 2026,
  skills TEXT[] NOT NULL DEFAULT '{}',
  city VARCHAR(120) NOT NULL,
  district VARCHAR(120) NOT NULL,
  preferred_work_mode VARCHAR(32) NOT NULL DEFAULT 'All',
  resume_filename TEXT,
  resume_updated TEXT,
  status VARCHAR(24) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.recruiters (
  recruiter_id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES public.companies(company_id) ON DELETE CASCADE,
  name VARCHAR(160) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  title VARCHAR(120),
  status VARCHAR(24) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.jobs (
  job_id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES public.companies(company_id) ON DELETE CASCADE,
  category VARCHAR(120),
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  responsibilities JSONB NOT NULL DEFAULT '[]'::jsonb,
  requirements JSONB NOT NULL DEFAULT '[]'::jsonb,
  experience_level VARCHAR(64),
  eligibility_criteria JSONB NOT NULL DEFAULT '{}'::jsonb,
  skills_required TEXT[] NOT NULL DEFAULT '{}',
  stipend VARCHAR(64) NOT NULL,
  duration VARCHAR(64) NOT NULL,
  is_internship BOOLEAN NOT NULL DEFAULT TRUE,
  is_unpaid BOOLEAN NOT NULL DEFAULT FALSE,
  mentorship JSONB NOT NULL DEFAULT '{"available": false}'::jsonb,
  work_mode VARCHAR(24) NOT NULL CHECK (work_mode IN ('Remote', 'Hybrid', 'On-site')),
  city VARCHAR(120) NOT NULL,
  district VARCHAR(120) NOT NULL,
  expiry_date DATE NOT NULL,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  reported_count INT NOT NULL DEFAULT 0,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  posted_at TEXT NOT NULL DEFAULT 'Just now',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.applications (
  application_id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES public.students(student_id) ON DELETE CASCADE,
  student_name VARCHAR(160) NOT NULL,
  student_cgpa NUMERIC(3,2) NOT NULL,
  student_batch INT NOT NULL,
  student_city VARCHAR(120),
  student_skills TEXT[] NOT NULL DEFAULT '{}',
  job_id TEXT NOT NULL REFERENCES public.jobs(job_id) ON DELETE CASCADE,
  status VARCHAR(24) NOT NULL DEFAULT 'Applied' CHECK (status IN ('Applied', 'Under Review', 'Shortlisted', 'Interview', 'Offer', 'Selected', 'Rejected')),
  applied_date TEXT NOT NULL,
  updated_date TEXT,
  match_percentage INT,
  resume_url TEXT,
  recruiter_note TEXT,
  timeline JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, job_id)
);

CREATE TABLE IF NOT EXISTS public.saved_opportunities (
  student_id TEXT NOT NULL REFERENCES public.students(student_id) ON DELETE CASCADE,
  job_id TEXT NOT NULL REFERENCES public.jobs(job_id) ON DELETE CASCADE,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (student_id, job_id)
);

CREATE TABLE IF NOT EXISTS public.contact_messages (
  message_id TEXT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  email VARCHAR(255) NOT NULL,
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
