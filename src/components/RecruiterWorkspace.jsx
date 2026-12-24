import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  Edit3,
  FilePlus2,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
} from 'lucide-react';
import PortalShell from './PortalShell';
import { APPLICATION_STAGES } from '../data/mockData';
import { evaluateJobMatch, isJobExpired } from '../utils/matching';
import { ApplicationStatusPill, CompanyVerificationBadge, MatchRing, WorkModeBadge } from './Badges';

export default function RecruiterWorkspace({
  session,
  recruiterStatus = 'Active',
  companies,
  categories,
  jobs,
  applications,
  onUpdateApplicationStatus,
  onCreateJob,
  onUpdateJob,
  onArchiveJob,
  onUpdateCompany,
  onGoPublicHome,
  onLogout,
  onNotify,
}) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedJobFilter, setSelectedJobFilter] = useState('All');
  const [noteDrafts, setNoteDrafts] = useState({});
  const [editingJobId, setEditingJobId] = useState(null);
  const [opportunityTypeFilter, setOpportunityTypeFilter] = useState('all');
  const [inspectedApplicant, setInspectedApplicant] = useState(null);

  const recruiterCompany =
    companies.find((c) => c.company_id === session?.company_id) || companies[0];
  const isSuspended = recruiterStatus === 'Suspended';
  const isCompanyFlagged = recruiterCompany?.verified_status === 'flagged';
  const isBlockedPosting = isSuspended || isCompanyFlagged;

  // Opportunity Form State (shared by Post Job, Post Internship, and Edit Opportunity)
  const [formState, setFormState] = useState({
    company_id: recruiterCompany?.company_id || '',
    category: categories[0]?.name || 'Full-Stack Engineering',
    title: '',
    description: '',
    responsibilitiesText: 'Collaborate on core product sprints\nShip tested modules cleanly',
    requirementsText: 'Strong fundamentals in required stack\nClear communication',
    experience_level: 'Fresher (0–1 yr)',
    stipend: '₹8.0 LPA',
    duration: 'Full-Time',
    is_unpaid: false,
    mentorshipAvailable: true,
    mentorRole: 'Senior Software Engineer',
    mentorCadence: 'Weekly 1:1 reviews',
    minCgpa: '7.5',
    batchesText: '2026, 2027',
    skillsText: 'React.js, TypeScript, Python, SQL',
    workMode: 'Hybrid',
    city: 'Bengaluru',
    district: 'Bengaluru Urban',
    expiryDate: '2027-01-15',
  });

  // Company Profile Edit State
  const [companyForm, setCompanyForm] = useState({
    name: recruiterCompany?.name || '',
    industry: recruiterCompany?.industry || '',
    headquarters: recruiterCompany?.headquarters || '',
    website: recruiterCompany?.website || '',
    company_size: recruiterCompany?.company_size || '',
    description: recruiterCompany?.description || '',
  });

  useEffect(() => {
    if (!recruiterCompany) return;
    setCompanyForm({
      name: recruiterCompany.name || '',
      industry: recruiterCompany.industry || '',
      headquarters: recruiterCompany.headquarters || '',
      website: recruiterCompany.website || '',
      company_size: recruiterCompany.company_size || '',
      description: recruiterCompany.description || '',
    });
    setFormState((prev) => ({ ...prev, company_id: recruiterCompany.company_id }));
  }, [recruiterCompany]);

  const recruiterJobs = useMemo(
    () => jobs.filter((j) => j.company_id === recruiterCompany?.company_id),
    [jobs, recruiterCompany]
  );

  const recruiterJobIds = useMemo(
    () => new Set(recruiterJobs.map((j) => j.job_id)),
    [recruiterJobs]
  );

  const recruiterApps = useMemo(
    () => applications.filter((a) => recruiterJobIds.has(a.job_id)),
    [applications, recruiterJobIds]
  );

  const jobMap = useMemo(
    () => Object.fromEntries(recruiterJobs.map((j) => [j.job_id, j])),
    [recruiterJobs]
  );
  const companyMap = useMemo(
    () => Object.fromEntries(companies.map((c) => [c.company_id, c])),
    [companies]
  );

  const enrichedApps = useMemo(() => {
    return recruiterApps
      .map((app) => {
        const job = jobMap[app.job_id];
        const company = job ? companyMap[job.company_id] : null;
        const synthetic = {
          cgpa: app.student_cgpa,
          batch: app.student_batch,
          skills: app.student_skills || [],
          city: app.student_city || '',
          district: app.student_district || app.student_city || '',
        };
        const match = job
          ? evaluateJobMatch(synthetic, job)
          : { matchPercentage: 0, isEligible: true };
        return { ...app, job, company, match };
      })
      .filter((a) => selectedJobFilter === 'All' || a.job_id === selectedJobFilter);
  }, [recruiterApps, jobMap, companyMap, selectedJobFilter]);

  const startPostForm = (isIntern) => {
    setEditingJobId(null);
    setFormState((prev) => ({
      ...prev,
      title: '',
      description: '',
      is_unpaid: false,
      stipend: isIntern ? '₹25,000 / mo' : '₹8.5 LPA',
      duration: isIntern ? '6 Months' : 'Full-Time',
      experience_level: isIntern ? 'Student / Entry' : 'Fresher (0–1 yr)',
    }));
    setActiveTab(isIntern ? 'post-internship' : 'post-job');
  };

  const startEditJob = (job) => {
    setEditingJobId(job.job_id);
    setFormState({
      company_id: job.company_id,
      category: job.category || categories[0]?.name || 'Full-Stack Engineering',
      title: job.title,
      description: job.description,
      responsibilitiesText: (job.responsibilities || []).join('\n'),
      requirementsText: (job.requirements || []).join('\n'),
      experience_level: job.experience_level || 'Entry',
      stipend: job.stipend,
      duration: job.duration,
      is_unpaid: Boolean(job.is_unpaid),
      mentorshipAvailable: Boolean(job.mentorship?.available),
      mentorRole: job.mentorship?.mentor_role || 'Team Lead',
      mentorCadence: job.mentorship?.cadence || 'Weekly check-ins',
      minCgpa: String(job.eligibility_criteria?.min_cgpa || 7.0),
      batchesText: (job.eligibility_criteria?.eligible_batches || [2026]).join(', '),
      skillsText: (job.skills_required || []).join(', '),
      workMode: job.work_mode || 'Hybrid',
      city: job.city,
      district: job.district,
      expiryDate: job.expiry_date,
    });
    setActiveTab(job.is_internship ? 'post-internship' : 'post-job');
  };

  const handleSaveOpportunity = (e, isInternship) => {
    e.preventDefault();
    if (isSuspended) {
      onNotify('Your recruiter account is suspended. Contact Admin support.');
      return;
    }
    if (isCompanyFlagged) {
      onNotify('Publishing is disabled while your company is flagged for review.');
      return;
    }
    if (!formState.title.trim() || !formState.description.trim()) {
      onNotify('Please provide a role title and description.');
      return;
    }

    const parsedBatches = formState.batchesText
      .split(',')
      .map((b) => parseInt(b.trim(), 10))
      .filter((n) => !Number.isNaN(n));
    const parsedSkills = formState.skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      company_id: recruiterCompany?.company_id || formState.company_id,
      category: formState.category,
      title: formState.title.trim(),
      description: formState.description.trim(),
      responsibilities: formState.responsibilitiesText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      requirements: formState.requirementsText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      experience_level: formState.experience_level,
      is_internship: isInternship,
      is_unpaid: isInternship ? formState.is_unpaid : false,
      eligibility_criteria: {
        min_cgpa: parseFloat(formState.minCgpa) || 7.0,
        eligible_batches: parsedBatches.length ? parsedBatches : [2026],
        degree: 'B.E. / B.Tech / MCA',
      },
      skills_required: parsedSkills.length ? parsedSkills : ['React.js'],
      stipend: isInternship && formState.is_unpaid ? 'Unpaid (Academic Credit)' : formState.stipend.trim(),
      duration: isInternship ? formState.duration.trim() || '6 Months' : 'Full-Time',
      mentorship: {
        available: formState.mentorshipAvailable,
        mentor_role: formState.mentorshipAvailable ? formState.mentorRole : 'None',
        cadence: formState.mentorshipAvailable ? formState.mentorCadence : 'Standard',
        details: formState.mentorshipAvailable
          ? 'Structured mentorship & periodic reviews included.'
          : 'Standard team onboarding.',
      },
      work_mode: formState.workMode,
      city: formState.city.trim() || 'Bengaluru',
      district: formState.district.trim() || formState.city.trim() || 'Bengaluru Urban',
      expiry_date: formState.expiryDate,
    };

    if (editingJobId) {
      onUpdateJob(editingJobId, payload);
      setEditingJobId(null);
    } else {
      onCreateJob({
        ...payload,
        job_id: `job-${Date.now().toString().slice(-4)}`,
        is_archived: false,
        reported_count: 0,
        featured: true,
        posted_at: 'Just now',
      });
    }
    setActiveTab('my-opportunities');
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'post-job', label: 'Post a Job', icon: FilePlus2 },
    { id: 'post-internship', label: 'Post an Internship', icon: GraduationCap },
    { id: 'my-opportunities', label: 'My Opportunities', icon: Briefcase, badge: recruiterJobs.length },
    { id: 'manage-applications', label: 'Manage Applications', icon: Users, badge: recruiterApps.length },
    { id: 'company-profile', label: 'Company Profile', icon: Building2 },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'logout', label: 'Logout', icon: LogOut },
  ];

  return (
    <PortalShell
      portalTitle="Recruiter Portal"
      portalBadge="Recruiter ATS"
      userName={session?.name || 'Arjun Rao'}
      userSubtitle={recruiterCompany?.name || 'Hiring Partner'}
      navItems={navItems}
      activeItem={activeTab}
      onSelectItem={(id) => {
        if (id === 'post-job') startPostForm(false);
        else if (id === 'post-internship') startPostForm(true);
        else setActiveTab(id);
      }}
      onGoPublicHome={onGoPublicHome}
      onLogout={onLogout}
    >
      {/* 1. DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="glass-panel flex flex-col justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-[var(--text-main)] sm:text-3xl">
                Recruiter <span className="text-[var(--accent-text)]">Dashboard</span>
              </h1>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Publish verified roles, screen skill-matched applicants, and track conversion performance.
              </p>
            </div>
            {recruiterCompany && (
              <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    Company Verification Status
                  </p>
                  <p className="font-display text-sm font-bold text-[var(--text-main)]">
                    {recruiterCompany.name} · {recruiterCompany.domain}
                  </p>
                </div>
                <CompanyVerificationBadge status={recruiterCompany.verified_status} />
              </div>
            )}
          </div>

          {isBlockedPosting && (
            <div className="status-red rounded-2xl px-4 py-3 text-xs font-semibold">
              {isSuspended
                ? 'Account suspended: posting and editing opportunities are disabled until Admin reactivates your account.'
                : 'Company flagged: new opportunity publishing is disabled until trust verification is cleared.'}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Active Opportunities', val: recruiterJobs.filter((j) => !j.is_archived && !isJobExpired(j.expiry_date)).length, accent: true },
              { label: 'Total Applicants', val: recruiterApps.length },
              {
                label: 'Shortlisted / Interview',
                val: recruiterApps.filter((a) => ['Shortlisted', 'Interview'].includes(a.status)).length,
              },
              {
                label: 'Offers Extended',
                val: recruiterApps.filter((a) => ['Offer', 'Selected'].includes(a.status)).length,
              },
            ].map((k) => (
              <div key={k.label} className="neon-card card-interactive h-full rounded-2xl p-5">
                <p className="text-xs font-medium text-[var(--text-secondary)]">{k.label}</p>
                <p
                  className={`font-mono-num mt-1 font-display text-2xl font-extrabold ${
                    k.accent ? 'text-[var(--accent-text)]' : 'text-[var(--text-main)]'
                  }`}
                >
                  {k.val}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => startPostForm(false)}
              className="btn-accent rounded-xl px-5 py-2.5 text-xs font-bold"
            >
              + Post a New Job
            </button>
            <button
              type="button"
              onClick={() => startPostForm(true)}
              className="btn-secondary rounded-xl px-5 py-2.5 text-xs font-semibold"
            >
              + Post an Internship
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('manage-applications')}
              className="btn-secondary rounded-xl px-5 py-2.5 text-xs font-semibold"
            >
              Review Applicants ({recruiterApps.length})
            </button>
          </div>
        </div>
      )}

      {/* 2 & 3. POST JOB / POST INTERNSHIP (Also handles Edit!) */}
      {(activeTab === 'post-job' || activeTab === 'post-internship') && (
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6">
            <h1 className="font-display text-2xl font-extrabold text-[var(--text-main)]">
              {editingJobId
                ? 'Edit Opportunity'
                : activeTab === 'post-internship'
                  ? 'Post a New Internship'
                  : 'Post a New Job'}
            </h1>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {activeTab === 'post-internship'
                ? 'Disclose stipend or unpaid status, duration, and mentorship clearly before publishing.'
                : 'Specify compensation, eligibility criteria, required skills, and application deadline.'}
            </p>
          </div>

          <form
            onSubmit={(e) => handleSaveOpportunity(e, activeTab === 'post-internship')}
            className="space-y-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">Company</label>
                <input
                  type="text"
                  readOnly
                  value={`${recruiterCompany?.name || 'Your Organization'} (${recruiterCompany?.verified_status || 'pending'})`}
                  className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-main)] opacity-85"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">Category</label>
                <select
                  value={formState.category}
                  onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)]"
                >
                  {categories.map((cat) => (
                    <option key={cat.category_id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">Role Title *</label>
                <input
                  type="text"
                  required
                  value={formState.title}
                  onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                  placeholder={activeTab === 'post-internship' ? 'e.g. Frontend Engineering Intern' : 'e.g. Full-Stack Engineer'}
                  className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={formState.description}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Responsibilities (one per line)
                </label>
                <textarea
                  rows={3}
                  value={formState.responsibilitiesText}
                  onChange={(e) => setFormState({ ...formState, responsibilitiesText: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-main)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Requirements (one per line)
                </label>
                <textarea
                  rows={3}
                  value={formState.requirementsText}
                  onChange={(e) => setFormState({ ...formState, requirementsText: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-main)]"
                />
              </div>
            </div>

            {activeTab === 'post-internship' && (
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-3 text-xs font-semibold">
                <span>Mark explicitly as Unpaid / Academic Credit Internship</span>
                <input
                  type="checkbox"
                  checked={formState.is_unpaid}
                  onChange={(e) => setFormState({ ...formState, is_unpaid: e.target.checked })}
                  className="accent-[var(--accent)]"
                />
              </label>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                  {activeTab === 'post-internship' ? 'Stipend' : 'Salary / CTC'}
                </label>
                <input
                  type="text"
                  disabled={activeTab === 'post-internship' && formState.is_unpaid}
                  value={formState.is_unpaid && activeTab === 'post-internship' ? 'Unpaid (Academic Credit)' : formState.stipend}
                  onChange={(e) => setFormState({ ...formState, stipend: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)] disabled:opacity-60"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">Duration</label>
                <input
                  type="text"
                  value={formState.duration}
                  onChange={(e) => setFormState({ ...formState, duration: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">Deadline</label>
                <input
                  type="date"
                  value={formState.expiryDate}
                  onChange={(e) => setFormState({ ...formState, expiryDate: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">Min CGPA</label>
                <input
                  type="number"
                  step="0.1"
                  value={formState.minCgpa}
                  onChange={(e) => setFormState({ ...formState, minCgpa: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">Work Mode</label>
                <select
                  value={formState.workMode}
                  onChange={(e) => setFormState({ ...formState, workMode: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)]"
                >
                  <option value="Hybrid">Hybrid</option>
                  <option value="Remote">Remote</option>
                  <option value="On-site">On-site</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">City</label>
                <input
                  type="text"
                  value={formState.city}
                  onChange={(e) => setFormState({ ...formState, city: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">District</label>
                <input
                  type="text"
                  value={formState.district}
                  onChange={(e) => setFormState({ ...formState, district: e.target.value })}
                  placeholder="e.g. Bengaluru Urban"
                  className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Eligible Batches
                </label>
                <input
                  type="text"
                  value={formState.batchesText}
                  onChange={(e) => setFormState({ ...formState, batchesText: e.target.value })}
                  placeholder="2025, 2026"
                  className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Required Skills (comma separated)
                </label>
                <input
                  type="text"
                  value={formState.skillsText}
                  onChange={(e) => setFormState({ ...formState, skillsText: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)]"
                />
              </div>
            </div>

            {activeTab === 'post-internship' && (
              <div className="space-y-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
                <label className="flex cursor-pointer items-center justify-between text-xs font-semibold text-[var(--text-main)]">
                  <span>Mentorship Availability (Dedicated Industry Mentor)</span>
                  <input
                    type="checkbox"
                    checked={formState.mentorshipAvailable}
                    onChange={(e) =>
                      setFormState({ ...formState, mentorshipAvailable: e.target.checked })
                    }
                    className="accent-[var(--accent)]"
                  />
                </label>
                {formState.mentorshipAvailable && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-[var(--text-secondary)]">
                        Mentor Role
                      </label>
                      <input
                        type="text"
                        value={formState.mentorRole}
                        onChange={(e) => setFormState({ ...formState, mentorRole: e.target.value })}
                        placeholder="e.g. Senior Staff Engineer"
                        className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-main)]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[var(--text-secondary)]">
                        Mentorship Cadence / Details
                      </label>
                      <input
                        type="text"
                        value={formState.mentorCadence}
                        onChange={(e) => setFormState({ ...formState, mentorCadence: e.target.value })}
                        placeholder="e.g. Weekly 1:1 & code reviews"
                        className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-main)]"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end gap-2 border-t border-[var(--border-color)] pt-4">
              <button
                type="button"
                onClick={() => setActiveTab('my-opportunities')}
                className="rounded-xl border border-[var(--border-color)] px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isBlockedPosting}
                className="btn-accent rounded-xl px-5 py-2.5 text-xs font-bold disabled:opacity-50"
              >
                {editingJobId ? 'Save Changes' : 'Publish Opportunity'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. MY OPPORTUNITIES (Create, Edit, Archive) */}
      {activeTab === 'my-opportunities' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-[var(--text-main)]">
                My Opportunities ({recruiterJobs.length})
              </h1>
              <p className="text-xs text-[var(--text-secondary)]">
                Edit role requirements, check expiration status, or archive/restore postings for {recruiterCompany?.name}.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => startPostForm(false)}
                className="btn-accent rounded-xl px-3.5 py-2 text-xs font-bold"
              >
                + Job
              </button>
              <button
                type="button"
                onClick={() => startPostForm(true)}
                className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-bold"
              >
                + Internship
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: `All (${recruiterJobs.length})` },
              { id: 'job', label: `Job Listings (${recruiterJobs.filter((j) => !j.is_internship).length})` },
              {
                id: 'internship',
                label: `Internship Listings (${recruiterJobs.filter((j) => j.is_internship).length})`,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setOpportunityTypeFilter(tab.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  opportunityTypeFilter === tab.id
                    ? 'btn-accent text-white'
                    : 'border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {recruiterJobs.length === 0 && (
              <div className="rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-card)] p-8 text-center text-xs text-[var(--text-secondary)]">
                No opportunities published under {recruiterCompany?.name} yet.
              </div>
            )}
            {recruiterJobs
              .filter((j) => {
                if (opportunityTypeFilter === 'job') return !j.is_internship;
                if (opportunityTypeFilter === 'internship') return j.is_internship;
                return true;
              })
              .map((job) => {
              const comp = companyMap[job.company_id];
              const expired = isJobExpired(job.expiry_date);
              const count = recruiterApps.filter((a) => a.job_id === job.job_id).length;
              return (
                <div
                  key={job.job_id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="status-accent rounded px-2 py-0.5 text-[10px] font-bold uppercase">
                        {job.is_internship ? 'Internship' : 'Job'}
                      </span>
                      <WorkModeBadge mode={job.work_mode} />
                      {expired && <span className="status-red rounded px-2 py-0.5 text-[10px] font-bold">Expired</span>}
                      {job.is_archived && <span className="status-amber rounded px-2 py-0.5 text-[10px] font-bold">Archived</span>}
                    </div>
                    <h2 className="font-display text-base font-bold text-[var(--text-main)]">{job.title}</h2>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {comp?.name} · {job.stipend} · {count} applicant{count === 1 ? '' : 's'} · Due {job.expiry_date}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEditJob(job)}
                      className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-2 text-xs font-semibold hover:border-[var(--accent)]"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onArchiveJob(job.job_id, !job.is_archived)}
                      className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-2 text-xs font-semibold hover:border-[var(--accent)]"
                    >
                      {job.is_archived ? 'Restore' : 'Archive'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedJobFilter(job.job_id);
                        setActiveTab('manage-applications');
                      }}
                      className="btn-accent rounded-xl px-3.5 py-2 text-xs font-bold"
                    >
                      Applicants ({count})
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. MANAGE APPLICATIONS */}
      {activeTab === 'manage-applications' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
            <h1 className="font-display text-xl font-extrabold text-[var(--text-main)]">
              Manage Applications ({enrichedApps.length})
            </h1>
            <select
              value={selectedJobFilter}
              onChange={(e) => setSelectedJobFilter(e.target.value)}
              className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-main)]"
            >
              <option value="All">All Opportunities</option>
              {recruiterJobs.map((j) => (
                <option key={j.job_id} value={j.job_id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-4">
            {enrichedApps.length === 0 && (
              <div className="rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-card)] p-8 text-center text-xs text-[var(--text-secondary)]">
                No applications received for the selected opportunity yet.
              </div>
            )}
            {inspectedApplicant && (
              <div className="rounded-2xl border border-[var(--accent)] bg-[var(--bg-secondary)] p-5 shadow-lg">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-color)] pb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-text)]">
                      Candidate Profile Preview
                    </span>
                    <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
                      {inspectedApplicant.student_name}
                    </h2>
                    <p className="text-xs text-[var(--text-secondary)]">
                      CGPA {inspectedApplicant.student_cgpa} · Batch {inspectedApplicant.student_batch} ·{' '}
                      {inspectedApplicant.student_city || 'Location not specified'} · Resume:{' '}
                      {inspectedApplicant.resume_url || 'Not attached'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectedApplicant(null)}
                    className="rounded-lg border border-[var(--border-color)] px-3 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-main)]"
                  >
                    Close
                  </button>
                </div>
                <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-emerald-400">
                      Matched Skills
                    </span>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {(inspectedApplicant.match?.matchedSkills || inspectedApplicant.student_skills).map((sk) => (
                        <span key={sk} className="status-emerald rounded px-2 py-0.5 text-[11px] font-semibold">
                          ✓ {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-amber-300">
                      Missing / Growth Areas
                    </span>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {(inspectedApplicant.match?.missingSkills || []).length === 0 ? (
                        <span className="text-[11px] text-[var(--text-secondary)]">All required skills matched</span>
                      ) : (
                        inspectedApplicant.match.missingSkills.map((sk) => (
                          <span key={sk} className="status-amber rounded px-2 py-0.5 text-[11px] font-semibold">
                            {sk}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {enrichedApps.map((app) => {
              const draftNote = noteDrafts[app.application_id] ?? app.recruiter_note;
              return (
                <div
                  key={app.application_id}
                  className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-color)] pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-display text-base font-bold text-[var(--text-main)]">
                          {app.student_name}
                        </h2>
                        <ApplicationStatusPill status={app.status} />
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        Applied for <strong className="text-[var(--text-main)]">{app.job?.title}</strong> · CGPA{' '}
                        {app.student_cgpa} · Batch {app.student_batch} · Resume:{' '}
                        {app.resume_url || 'Not attached'}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {app.student_skills.map((s) => (
                          <span
                            key={s}
                            className="rounded bg-[var(--bg-secondary)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-main)]"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setInspectedApplicant(app)}
                        className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-main)] hover:border-[var(--accent)]"
                      >
                        Candidate Profile
                      </button>
                      <MatchRing percentage={app.match.matchPercentage} size={46} />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      value={draftNote}
                      onChange={(e) =>
                        setNoteDrafts({ ...noteDrafts, [app.application_id]: e.target.value })
                      }
                      placeholder="Recruiter feedback note..."
                      className="flex-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-main)]"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {APPLICATION_STAGES.map((stage) => (
                        <button
                          key={stage}
                          type="button"
                          onClick={() =>
                            onUpdateApplicationStatus(app.application_id, stage, draftNote)
                          }
                          className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-all ${
                            app.status === stage
                              ? 'btn-accent text-white'
                              : 'btn-secondary text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                          }`}
                        >
                          {stage}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. COMPANY PROFILE */}
      {activeTab === 'company-profile' && recruiterCompany && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onUpdateCompany(recruiterCompany.company_id, companyForm);
          }}
          className="glass-panel max-w-3xl space-y-4 rounded-3xl p-6"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4">
            <h1 className="font-display text-2xl font-extrabold text-[var(--text-main)]">
              Company Profile Settings
            </h1>
            <CompanyVerificationBadge status={recruiterCompany.verified_status} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">Company Name</label>
              <input
                type="text"
                value={companyForm.name}
                onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">Industry</label>
              <input
                type="text"
                value={companyForm.industry}
                onChange={(e) => setCompanyForm({ ...companyForm, industry: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">Headquarters</label>
              <input
                type="text"
                value={companyForm.headquarters}
                onChange={(e) => setCompanyForm({ ...companyForm, headquarters: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">Website</label>
              <input
                type="text"
                value={companyForm.website}
                onChange={(e) => setCompanyForm({ ...companyForm, website: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">Description</label>
              <textarea
                rows={3}
                value={companyForm.description}
                onChange={(e) => setCompanyForm({ ...companyForm, description: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)]"
              />
            </div>
          </div>
          <button type="submit" className="btn-accent rounded-xl px-5 py-2.5 text-xs font-bold">
            Save Company Profile
          </button>
        </form>
      )}

      {/* 7. ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-5">
          <div className="glass-panel rounded-3xl p-6">
            <h1 className="font-display text-2xl font-extrabold text-[var(--text-main)]">
              Opportunity Performance <span className="text-gradient-brand">Analytics</span>
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Applicant volume and interview conversion breakdown per listing.
            </p>
          </div>
          <div className="space-y-3">
            {recruiterJobs.length === 0 && (
              <div className="rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-card)] p-8 text-center text-xs text-[var(--text-secondary)]">
                Publish an opportunity to view applicant conversion analytics.
              </div>
            )}
            {recruiterJobs.map((j) => {
              const jApps = recruiterApps.filter((a) => a.job_id === j.job_id);
              const advanced = jApps.filter((a) =>
                ['Shortlisted', 'Interview', 'Offer', 'Selected'].includes(a.status)
              ).length;
              const pct = jApps.length ? Math.round((advanced / jApps.length) * 100) : 0;
              return (
                <div key={j.job_id} className="neon-card rounded-2xl p-5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-sm text-[var(--text-main)]">{j.title}</span>
                    <span className="text-[#4F46E5]">
                      {jApps.length} applicants · {advanced} shortlisted/offered ({pct}%)
                    </span>
                  </div>
                  <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-indigo-100">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, background: 'var(--accent-gradient)' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 8. SETTINGS */}
      {activeTab === 'settings' && (
        <div className="max-w-xl space-y-4 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6">
          <h1 className="font-display text-2xl font-extrabold text-[var(--text-main)]">
            Recruiter Workspace Settings
          </h1>
          <div className="flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 text-xs">
            <span className="font-semibold">Brand Theme</span>
            <span className="status-accent rounded-lg px-3 py-1 font-bold">
              THIRAN X Neon Navy
            </span>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
