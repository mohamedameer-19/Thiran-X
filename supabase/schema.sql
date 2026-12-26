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

-- Linked Auth Profile table for Supabase Auth + TOTP Authenticator (2FA)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role VARCHAR(32) NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'recruiter', 'admin')),
  profile_id TEXT NOT NULL,
  company_id TEXT REFERENCES public.companies(company_id) ON DELETE SET NULL,
  name VARCHAR(160) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-create profile on Supabase Auth signup (never permits self-signup as 'admin')
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  requested_role TEXT;
  safe_role TEXT;
  generated_profile_id TEXT;
BEGIN
  requested_role := COALESCE(NEW.raw_user_meta_data->>'role', 'student');
  IF requested_role IN ('student', 'recruiter') THEN
    safe_role := requested_role;
  ELSE
    safe_role := 'student';
  END IF;

  generated_profile_id := COALESCE(
    NULLIF(NEW.raw_user_meta_data->>'profile_id', ''),
    CASE WHEN safe_role = 'recruiter' THEN 'rec-' ELSE 'stu-' END || LEFT(REPLACE(NEW.id::TEXT, '-', ''), 8)
  );

  INSERT INTO public.profiles (id, role, profile_id, company_id, name, email)
  VALUES (
    NEW.id,
    safe_role,
    generated_profile_id,
    NULLIF(NEW.raw_user_meta_data->>'company_id', ''),
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'name', ''), SPLIT_PART(NEW.email, '@', 1)),
    LOWER(NEW.email)
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Role helper for RLS policies
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.current_user_profile_id()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT profile_id FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.current_user_company_id()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT company_id FROM public.profiles WHERE id = auth.uid();
$$;

-- Enable Row-Level Security (RLS) on all tables
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recruiters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Public read-only catalog policies
DROP POLICY IF EXISTS "Public read categories" ON public.categories;
CREATE POLICY "Public read categories" ON public.categories
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Admins manage categories" ON public.categories;
CREATE POLICY "Admins manage categories" ON public.categories
  FOR ALL USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

DROP POLICY IF EXISTS "Public read companies" ON public.companies;
CREATE POLICY "Public read companies" ON public.companies
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Recruiters insert own company" ON public.companies;
CREATE POLICY "Recruiters insert own company" ON public.companies
  FOR INSERT TO authenticated
  WITH CHECK (public.current_user_role() IN ('recruiter', 'admin'));

DROP POLICY IF EXISTS "Recruiters update own company or admin" ON public.companies;
CREATE POLICY "Recruiters update own company or admin" ON public.companies
  FOR UPDATE TO authenticated
  USING (
    public.current_user_role() = 'admin'
    OR (public.current_user_role() = 'recruiter' AND company_id = public.current_user_company_id())
  )
  WITH CHECK (
    public.current_user_role() = 'admin'
    OR (public.current_user_role() = 'recruiter' AND company_id = public.current_user_company_id())
  );

DROP POLICY IF EXISTS "Public read active jobs" ON public.jobs;
CREATE POLICY "Public read active jobs" ON public.jobs
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Recruiters insert own company jobs" ON public.jobs;
CREATE POLICY "Recruiters insert own company jobs" ON public.jobs
  FOR INSERT TO authenticated
  WITH CHECK (
    public.current_user_role() = 'admin'
    OR (public.current_user_role() = 'recruiter' AND company_id = public.current_user_company_id())
  );

DROP POLICY IF EXISTS "Recruiters update own company jobs or admin" ON public.jobs;
CREATE POLICY "Recruiters update own company jobs or admin" ON public.jobs
  FOR UPDATE TO authenticated
  USING (
    public.current_user_role() = 'admin'
    OR (public.current_user_role() = 'recruiter' AND company_id = public.current_user_company_id())
  )
  WITH CHECK (
    public.current_user_role() = 'admin'
    OR (public.current_user_role() = 'recruiter' AND company_id = public.current_user_company_id())
  );

-- Profiles: users can view and update only their own non-role fields
DROP POLICY IF EXISTS "Users read own profile" ON public.profiles;
CREATE POLICY "Users read own profile" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.current_user_role() = 'admin');

DROP POLICY IF EXISTS "Users update own profile" ON public.profiles;
CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid() AND role = public.current_user_role());

-- Students: self or admin
DROP POLICY IF EXISTS "Students read own record" ON public.students;
CREATE POLICY "Students read own record" ON public.students
  FOR SELECT TO authenticated
  USING (
    student_id = public.current_user_profile_id()
    OR public.current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS "Students insert own record" ON public.students;
CREATE POLICY "Students insert own record" ON public.students
  FOR INSERT TO authenticated
  WITH CHECK (
    student_id = public.current_user_profile_id()
    AND public.current_user_role() = 'student'
  );

DROP POLICY IF EXISTS "Students update own record or admin" ON public.students;
CREATE POLICY "Students update own record or admin" ON public.students
  FOR UPDATE TO authenticated
  USING (
    student_id = public.current_user_profile_id()
    OR public.current_user_role() = 'admin'
  );

-- Recruiters: self or admin
DROP POLICY IF EXISTS "Recruiters read own record" ON public.recruiters;
CREATE POLICY "Recruiters read own record" ON public.recruiters
  FOR SELECT TO authenticated
  USING (
    recruiter_id = public.current_user_profile_id()
    OR public.current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS "Recruiters insert own record" ON public.recruiters;
CREATE POLICY "Recruiters insert own record" ON public.recruiters
  FOR INSERT TO authenticated
  WITH CHECK (
    recruiter_id = public.current_user_profile_id()
    AND public.current_user_role() = 'recruiter'
  );

-- Applications: student owner, hiring recruiter for the job's company, or admin
DROP POLICY IF EXISTS "Read scoped applications" ON public.applications;
CREATE POLICY "Read scoped applications" ON public.applications
  FOR SELECT TO authenticated
  USING (
    public.current_user_role() = 'admin'
    OR student_id = public.current_user_profile_id()
    OR (
      public.current_user_role() = 'recruiter'
      AND EXISTS (
        SELECT 1 FROM public.jobs j
        WHERE j.job_id = applications.job_id
          AND j.company_id = public.current_user_company_id()
      )
    )
  );

DROP POLICY IF EXISTS "Students submit own applications" ON public.applications;
CREATE POLICY "Students submit own applications" ON public.applications
  FOR INSERT TO authenticated
  WITH CHECK (
    public.current_user_role() = 'student'
    AND student_id = public.current_user_profile_id()
  );

DROP POLICY IF EXISTS "Recruiters update company applications or admin" ON public.applications;
CREATE POLICY "Recruiters update company applications or admin" ON public.applications
  FOR UPDATE TO authenticated
  USING (
    public.current_user_role() = 'admin'
    OR (
      public.current_user_role() = 'recruiter'
      AND EXISTS (
        SELECT 1 FROM public.jobs j
        WHERE j.job_id = applications.job_id
          AND j.company_id = public.current_user_company_id()
      )
    )
  );

-- Saved opportunities: student owner only
DROP POLICY IF EXISTS "Students manage saved opportunities" ON public.saved_opportunities;
CREATE POLICY "Students manage saved opportunities" ON public.saved_opportunities
  FOR ALL TO authenticated
  USING (student_id = public.current_user_profile_id())
  WITH CHECK (student_id = public.current_user_profile_id());

-- Contact messages: anyone can submit, only admins can read
DROP POLICY IF EXISTS "Anyone can submit contact inquiry" ON public.contact_messages;
CREATE POLICY "Anyone can submit contact inquiry" ON public.contact_messages
  FOR INSERT WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Admins read contact inquiries" ON public.contact_messages;
CREATE POLICY "Admins read contact inquiries" ON public.contact_messages
  FOR SELECT TO authenticated
  USING (public.current_user_role() = 'admin');

-- User roles lookup: read-only
DROP POLICY IF EXISTS "Read user roles" ON public.user_roles;
CREATE POLICY "Read user roles" ON public.user_roles
  FOR SELECT USING (TRUE);

