import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Compass,
  Eye,
  FileCheck2,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  MapPin,
  Settings,
  Sparkles,
  Target,
  Upload,
  User,
} from 'lucide-react';
import PortalShell from './PortalShell';
import { ExploreJobsPage, ExploreInternshipsPage } from './PublicPages';
import { LocalOpportunityFinderView } from './MarketplaceViews';
import { StudentApplicationTracker, StudentProfileLab } from './StudentTrackerAndProfile';
import {
  ApplicationStatusPill,
  CompanyVerificationBadge,
  EligibilityBadge,
  MatchRing,
} from './Badges';
import { evaluateJobMatch, getDaysUntilExpiry, isJobExpired } from '../utils/matching';

export default function StudentDashboard({
  student,
  companies,
  categories,
  jobs,
  applications,
  savedIds,
  recentIds,
  onToggleSave,
  onUpdateStudent,
  onApply,
  onOpenOpportunity,
  onGoPublicHome,
  onLogout,
  onNotify,
}) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [selectedResumeRoleId, setSelectedResumeRoleId] = useState(jobs[0]?.job_id || '');

  const myApplications = useMemo(
    () => applications.filter((a) => a.student_id === student.student_id),
    [applications, student.student_id]
  );

  const activeJobs = useMemo(
    () =>
      jobs
        .filter((j) => !j.is_archived && !isJobExpired(j.expiry_date))
        .map((j) => ({
          ...j,
          company: companies.find((c) => c.company_id === j.company_id),
          evaluation: evaluateJobMatch(student, j),
          daysLeft: getDaysUntilExpiry(j.expiry_date),
        })),
    [jobs, companies, student]
  );

  const recommended = useMemo(
    () =>
      [...activeJobs]
        .sort((a, b) => b.evaluation.matchPercentage - a.evaluation.matchPercentage)
        .slice(0, 4),
    [activeJobs]
  );

  const upcomingDeadlines = useMemo(
    () => [...activeJobs].sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 4),
    [activeJobs]
  );

  const savedJobsList = useMemo(
    () => activeJobs.filter((j) => savedIds.includes(j.job_id)),
    [activeJobs, savedIds]
  );

  const recentJobsList = useMemo(
    () =>
      recentIds
        .map((id) => activeJobs.find((j) => j.job_id === id))
        .filter(Boolean)
        .slice(0, 4),
    [activeJobs, recentIds]
  );

  // Profile completion calculation
  const profileCompletion = useMemo(() => {
    let score = 0;
    if (student.name) score += 20;
    if (student.email) score += 15;
    if (student.degree && student.cgpa) score += 20;
    if (student.city && student.district) score += 15;
    if (student.skills?.length >= 3) score += 15;
    if (student.resume_filename) score += 15;
    return Math.min(100, score);
  }, [student]);

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'explore-jobs', label: 'Find Jobs', icon: Compass },
    { id: 'internships', label: 'Find Internships', icon: GraduationCap },
    { id: 'saved', label: 'Saved Opportunities', icon: Bookmark, badge: savedJobsList.length },
    { id: 'my-applications', label: 'My Applications', icon: FileCheck2, badge: myApplications.length },
    { id: 'skill-gap', label: 'Skill Analyzer', icon: Target },
    { id: 'resume', label: 'Resume Lab', icon: FileText },
    { id: 'local', label: 'Local Opportunities', icon: MapPin },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'logout', label: 'Logout', icon: LogOut },
  ];

  const resumeRole = activeJobs.find((j) => j.job_id === selectedResumeRoleId) || activeJobs[0];

  return (
    <PortalShell
      portalTitle="Student Portal"
      portalBadge="Student Portal"
      userName={student.name}
      userSubtitle={`${student.degree} · CGPA ${student.cgpa}`}
      navItems={navItems}
      activeItem={activeTab}
      onSelectItem={setActiveTab}
      onGoPublicHome={onGoPublicHome}
      onLogout={onLogout}
    >
      {/* 1. DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Welcome Banner + Profile Completion */}
          <section className="glass-panel grid grid-cols-1 gap-5 rounded-3xl p-6 sm:p-8 lg:grid-cols-[1.5fr_1fr] lg:items-center">
            <div className="space-y-2">
              <span className="status-accent inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase">
                <Sparkles className="h-3.5 w-3.5" /> Student Career Dashboard
              </span>
              <h1 className="font-display text-2xl font-extrabold text-[var(--text-main)] sm:text-3xl">
                Welcome back, <span className="text-[var(--accent-text)]">{student.name}</span>
              </h1>
              <p className="text-xs text-[var(--text-secondary)] sm:text-sm">
                Track applications, close skill gaps, and apply to verified opportunities matching your profile.
              </p>
            </div>

            <div className="space-y-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[var(--text-main)]">Profile Completion</span>
                <span className="font-mono-num text-[var(--accent-text)]">{profileCompletion}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-indigo-100">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${profileCompletion}%`, background: 'var(--accent-gradient)' }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                <span>{student.skills.length} skills · {student.resume_filename}</span>
                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  className="font-bold text-[var(--accent-text)] hover:underline"
                >
                  Edit →
                </button>
              </div>
            </div>
          </section>

          {/* Application Statistics */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Total Applied', val: myApplications.length, highlight: true },
              {
                label: 'Shortlisted',
                val: myApplications.filter((a) => a.status === 'Shortlisted').length,
              },
              {
                label: 'Interview / Offer',
                val: myApplications.filter((a) =>
                  ['Interview', 'Offer', 'Selected'].includes(a.status)
                ).length,
              },
              { label: 'Saved Roles', val: savedJobsList.length },
            ].map((stat) => (
              <div
                key={stat.label}
                className="neon-card card-interactive h-full rounded-2xl p-5"
              >
                <p className="text-xs font-medium text-[var(--text-secondary)]">{stat.label}</p>
                <p
                  className={`font-mono-num mt-1 font-display text-2xl font-extrabold ${
                    stat.highlight ? 'text-[var(--accent-text)]' : 'text-[var(--text-main)]'
                  }`}
                >
                  {stat.val}
                </p>
              </div>
            ))}
          </div>

          {/* Recommended Opportunities & Skill Progress */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
            <div className="space-y-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[var(--text-main)]">
                  Recommended Opportunities
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('explore-jobs')}
                  className="text-xs font-bold text-[var(--accent-text)] hover:underline"
                >
                  View All →
                </button>
              </div>
              <div className="space-y-2.5">
                {recommended.map((job) => (
                  <div
                    key={job.job_id}
                    onClick={() => onOpenOpportunity(job)}
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5 hover:border-[var(--accent)]"
                  >
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-[var(--text-main)]">{job.title}</h3>
                      <p className="truncate text-xs text-[var(--text-secondary)]">
                        {job.company?.name} · {job.stipend} · {job.city}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <EligibilityBadge isEligible={job.evaluation.isEligible} />
                      <MatchRing percentage={job.evaluation.matchPercentage} size={38} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              {/* Skill Improvement Progress */}
              <div className="space-y-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[var(--text-main)]">
                    Skill Improvement Progress
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('skill-gap')}
                    className="text-xs font-bold text-[var(--accent-text)] hover:underline"
                  >
                    Analyze →
                  </button>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  Top matched readiness across active roles:{' '}
                  <strong className="text-[var(--text-main)]">
                    {recommended[0]?.evaluation.matchPercentage || 0}%
                  </strong>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {student.skills.map((s) => (
                    <span key={s} className="status-emerald rounded px-2 py-0.5 text-[11px] font-semibold">
                      ✓ {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Upcoming Deadlines */}
              <div className="space-y-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5">
                <h2 className="font-display text-base font-bold text-[var(--text-main)]">
                  Upcoming Deadlines
                </h2>
                <div className="space-y-2">
                  {upcomingDeadlines.map((j) => (
                    <div
                      key={j.job_id}
                      onClick={() => onOpenOpportunity(j)}
                      className="flex cursor-pointer items-center justify-between text-xs hover:text-[var(--accent-text)]"
                    >
                      <span className="truncate font-medium text-[var(--text-main)]">{j.title}</span>
                      <span className="status-amber shrink-0 rounded px-2 py-0.5 font-mono-num text-[10px] font-bold">
                        {j.daysLeft}d left
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Recently Viewed & Saved Jobs */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-[var(--accent-text)]" />
                <h2 className="font-display text-base font-bold text-[var(--text-main)]">
                  Recently Viewed Opportunities
                </h2>
              </div>
              {recentJobsList.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">No recently viewed roles yet.</p>
              ) : (
                <div className="space-y-2">
                  {recentJobsList.map((j) => (
                    <div
                      key={j.job_id}
                      onClick={() => onOpenOpportunity(j)}
                      className="flex cursor-pointer items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-xs hover:border-[var(--accent)]"
                    >
                      <span className="truncate font-semibold text-[var(--text-main)]">{j.title}</span>
                      <span className="text-[var(--text-secondary)]">{j.company?.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bookmark className="h-4 w-4 text-[var(--accent-text)]" />
                  <h2 className="font-display text-base font-bold text-[var(--text-main)]">
                    Saved Jobs ({savedJobsList.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('saved')}
                  className="text-xs font-bold text-[var(--accent-text)] hover:underline"
                >
                  Open Saved →
                </button>
              </div>
              {savedJobsList.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">Bookmark jobs to compare later.</p>
              ) : (
                <div className="space-y-2">
                  {savedJobsList.slice(0, 3).map((j) => (
                    <div
                      key={j.job_id}
                      onClick={() => onOpenOpportunity(j)}
                      className="flex cursor-pointer items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-xs hover:border-[var(--accent)]"
                    >
                      <span className="truncate font-semibold text-[var(--text-main)]">{j.title}</span>
                      <span className="font-bold text-[var(--accent-text)]">{j.stipend}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. EXPLORE JOBS */}
      {activeTab === 'explore-jobs' && (
        <ExploreJobsPage
          student={student}
          companies={companies}
          categories={categories}
          jobs={jobs}
          applications={applications}
          savedIds={savedIds}
          onToggleSave={onToggleSave}
          onOpenOpportunity={onOpenOpportunity}
          onApply={onApply}
        />
      )}

      {/* 3. INTERNSHIPS */}
      {activeTab === 'internships' && (
        <ExploreInternshipsPage
          student={student}
          companies={companies}
          categories={categories}
          jobs={jobs}
          applications={applications}
          savedIds={savedIds}
          onToggleSave={onToggleSave}
          onOpenOpportunity={onOpenOpportunity}
          onApply={onApply}
        />
      )}

      {/* 4. MY APPLICATIONS */}
      {activeTab === 'my-applications' && (
        <StudentApplicationTracker
          student={student}
          applications={applications}
          jobs={jobs}
          companies={companies}
          onBrowseClick={() => setActiveTab('explore-jobs')}
        />
      )}

      {/* 5. SAVED OPPORTUNITIES */}
      {activeTab === 'saved' && (
        <div className="space-y-5">
          <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6">
            <h1 className="font-display text-2xl font-extrabold text-[var(--text-main)]">
              Saved Opportunities ({savedJobsList.length})
            </h1>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Bookmarked roles ready for comparison and application.
            </p>
          </div>
          {savedJobsList.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-card)] p-10 text-center text-xs text-[var(--text-secondary)]">
              No saved opportunities yet. Click the bookmark icon on any role card to save it here.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {savedJobsList.map((job) => (
                <div
                  key={job.job_id}
                  onClick={() => onOpenOpportunity(job)}
                  className="flex cursor-pointer flex-col justify-between rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 hover:border-[var(--accent)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display text-base font-bold text-[var(--text-main)]">
                        {job.title}
                      </h2>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {job.company?.name} · {job.stipend} · {job.city}
                      </p>
                    </div>
                    <MatchRing percentage={job.evaluation.matchPercentage} size={40} />
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[var(--border-color)] pt-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSave(job.job_id);
                      }}
                      className="text-xs font-semibold text-red-400 hover:underline"
                    >
                      Remove Saved
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onApply(job);
                      }}
                      className="btn-accent rounded-xl px-4 py-2 text-xs font-bold"
                    >
                      Apply Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 6. SKILL GAP ANALYZER & 9. MY PROFILE */}
      {(activeTab === 'skill-gap' || activeTab === 'profile') && (
        <StudentProfileLab
          student={student}
          onUpdateStudent={onUpdateStudent}
          jobs={jobs}
          companies={companies}
          onNotify={onNotify}
        />
      )}

      {/* 7. RESUME IMPROVEMENT */}
      {activeTab === 'resume' && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6">
            <h1 className="font-display text-2xl font-extrabold text-[var(--text-main)]">
              Resume <span className="text-[var(--accent-text)]">Improvement Lab</span>
            </h1>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Upload your latest PDF resume and copy ATS-tailored keywords for your target position.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--bg-secondary)] text-[var(--accent-text)]">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[var(--text-main)]">
                  {student.resume_filename || 'No resume PDF attached yet'}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {student.resume_filename
                    ? `Attached locally (${student.resume_updated || 'recently'}) · Matching uses the ${student.skills.length} skill(s) in your profile`
                    : `Attach a PDF filename for reference · Matching uses the ${student.skills.length} skill(s) in your profile`}
                </p>
              </div>
            </div>
            <label className="btn-accent inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold">
              <Upload className="h-4 w-4" /> Attach PDF Resume
              <input
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    const today = new Date().toISOString().slice(0, 10);
                    onUpdateStudent({ ...student, resume_filename: f.name, resume_updated: today });
                    onNotify(`Attached "${f.name}" locally. Update your profile skills below for accurate matching.`);
                  }
                }}
              />
            </label>
          </div>

          {resumeRole && (
            <div className="space-y-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Target Opportunity for Keyword Optimization
                </label>
                <select
                  value={resumeRole.job_id}
                  onChange={(e) => setSelectedResumeRoleId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2.5 text-sm text-[var(--text-main)]"
                >
                  {activeJobs.map((j) => (
                    <option key={j.job_id} value={j.job_id}>
                      {j.title} — {j.company?.name}
                    </option>
                  ))}
                </select>
              </div>

              {(resumeRole.evaluation.missingSkills || []).length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase text-[var(--text-secondary)]">
                    Missing Required Skills (Click to Add to Your Profile)
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {resumeRole.evaluation.missingSkills.map((sk) => (
                      <button
                        key={sk}
                        type="button"
                        onClick={() => {
                          if (!student.skills.some((s) => s.toLowerCase() === sk.toLowerCase())) {
                            onUpdateStudent({ ...student, skills: [...student.skills, sk] });
                            onNotify(`Added "${sk}" to your profile skills.`);
                          }
                        }}
                        className="status-amber rounded-lg px-3 py-1.5 text-xs font-semibold hover:opacity-90"
                      >
                        + Add {sk}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="text-xs font-bold uppercase text-[var(--text-secondary)]">
                  Recommended ATS Resume Keywords
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {resumeRole.evaluation.resumeKeywords.map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => {
                        navigator?.clipboard?.writeText?.(kw).catch(() => {});
                        onNotify(`Copied "${kw}" to clipboard.`);
                      }}
                      className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
                    >
                      + {kw} (Copy)
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 8. LOCAL OPPORTUNITIES */}
      {activeTab === 'local' && (
        <LocalOpportunityFinderView
          student={student}
          companies={companies}
          jobs={jobs}
          applications={applications}
          onApply={onApply}
          onInspectJob={(id) => {
            const found = activeJobs.find((j) => j.job_id === id);
            if (found) onOpenOpportunity(found);
          }}
          onNavigateTab={() => setActiveTab('my-applications')}
        />
      )}

      {/* 10. SETTINGS */}
      {activeTab === 'settings' && (
        <div className="max-w-2xl space-y-5 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6">
          <h1 className="font-display text-2xl font-extrabold text-[var(--text-main)]">
            Student Account Settings
          </h1>
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 text-xs font-semibold">
            <span>Email alerts for eligible local roles &amp; interview updates</span>
            <input
              type="checkbox"
              checked={alertsEnabled}
              onChange={(e) => setAlertsEnabled(e.target.checked)}
              className="accent-[var(--accent)]"
            />
          </label>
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
