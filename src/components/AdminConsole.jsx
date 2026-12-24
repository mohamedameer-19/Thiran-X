import React, { useMemo, useState } from 'react';
import {
  Archive,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Flag,
  FolderPlus,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Plus,
  RotateCcw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Tag,
  Timer,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import PortalShell from './PortalShell';
import { isJobExpired } from '../utils/matching';
import { CompanyVerificationBadge } from './Badges';

export default function AdminConsole({
  session,
  students,
  recruiters,
  companies,
  categories,
  jobs,
  applications,
  contactMessages,
  onToggleStudentStatus,
  onToggleRecruiterStatus,
  onVerifyCompany,
  onArchiveJob,
  onDismissReports,
  onAddCategory,
  onDeleteCategory,
  onGoPublicHome,
  onLogout,
}) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [companyStatusFilter, setCompanyStatusFilter] = useState('all');
  const [expiredFilter, setExpiredFilter] = useState('unarchived');
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  const companyMap = useMemo(
    () => Object.fromEntries(companies.map((c) => [c.company_id, c])),
    [companies]
  );

  const metrics = useMemo(() => {
    const verified = companies.filter((c) => c.verified_status === 'verified').length;
    const pending = companies.filter((c) => c.verified_status === 'pending').length;
    const flagged = companies.filter((c) => c.verified_status === 'flagged').length;
    const expiredUnarchived = jobs.filter((j) => isJobExpired(j.expiry_date) && !j.is_archived).length;
    const reported = jobs.filter((j) => j.reported_count > 0 && !j.is_archived).length;
    return { verified, pending, flagged, expiredUnarchived, reported };
  }, [companies, jobs]);

  const expiredJobs = useMemo(
    () => jobs.filter((j) => isJobExpired(j.expiry_date) || j.is_archived),
    [jobs]
  );

  const reportedJobs = useMemo(
    () => jobs.filter((j) => j.reported_count > 0 || companyMap[j.company_id]?.verified_status === 'flagged'),
    [jobs, companyMap]
  );

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'manage-students', label: 'Manage Students', icon: GraduationCap, badge: students.length },
    { id: 'manage-recruiters', label: 'Manage Recruiters', icon: Users, badge: recruiters.length },
    { id: 'manage-companies', label: 'Manage Companies', icon: Building2, badge: companies.length },
    { id: 'verify-companies', label: 'Verify Companies', icon: UserCheck, badge: metrics.pending },
    { id: 'manage-opportunities', label: 'Manage Opportunities', icon: Briefcase, badge: jobs.length },
    { id: 'expired-listings', label: 'Expired Listings', icon: Timer, badge: metrics.expiredUnarchived },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3, badge: metrics.reported },
    { id: 'manage-categories', label: 'Manage Categories', icon: Tag, badge: categories.length },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'logout', label: 'Logout', icon: LogOut },
  ];

  return (
    <PortalShell
      portalTitle="Admin Portal"
      portalBadge="Admin Console"
      userName={session?.name || 'Thiran X Trust Admin'}
      userSubtitle={session?.email || 'admin@thiranx.in'}
      navItems={navItems}
      activeItem={activeTab}
      onSelectItem={(nextTab) => {
        setActiveTab(nextTab);
        if (nextTab === 'verify-companies') setCompanyStatusFilter('pending');
        else if (nextTab === 'manage-companies') setCompanyStatusFilter('all');
        else if (nextTab === 'expired-listings') setExpiredFilter('unarchived');
      }}
      onGoPublicHome={onGoPublicHome}
      onLogout={onLogout}
    >
      {/* 1. DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="glass-panel rounded-3xl p-6 sm:p-8">
            <span className="status-accent inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase">
              <ShieldCheck className="h-3.5 w-3.5" /> Platform Governance Overview
            </span>
            <h1 className="mt-2 font-display text-2xl font-extrabold text-[var(--text-main)] sm:text-3xl">
              Thiran X <span className="text-[var(--accent-text)]">Admin Control Center</span>
            </h1>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Monitor students, recruiters, company trust approvals, expired postings, and category taxonomy.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Registered Students', val: students.length },
              { label: 'Active Recruiters', val: recruiters.length },
              { label: 'Pending Verifications', val: metrics.pending, accent: true },
              { label: 'Expired Unarchived', val: metrics.expiredUnarchived, danger: true },
            ].map((k) => (
              <div key={k.label} className="neon-card card-interactive h-full rounded-2xl p-5">
                <p className="text-xs font-medium text-[var(--text-secondary)]">{k.label}</p>
                <p
                  className={`font-mono-num mt-1 font-display text-2xl font-extrabold ${
                    k.accent
                      ? 'text-[var(--accent-text)]'
                      : k.danger
                        ? 'text-[var(--badge-red-text)]'
                        : 'text-[var(--text-main)]'
                  }`}
                >
                  {k.val}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setCompanyStatusFilter('pending');
                setActiveTab('verify-companies');
              }}
              className="neon-card card-interactive h-full rounded-2xl p-6 text-left"
            >
              <p className="text-xs font-bold uppercase text-[var(--accent-text)]">Action Needed</p>
              <p className="mt-1 font-display text-lg font-bold text-[var(--text-main)]">
                Verify Pending Companies ({metrics.pending})
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Inspect corporate domains and grant verified trust badges.
              </p>
            </button>
            <button
              type="button"
              onClick={() => {
                setExpiredFilter('unarchived');
                setActiveTab('expired-listings');
              }}
              className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 text-left hover:border-[var(--accent)]"
            >
              <p className="text-xs font-bold uppercase text-[var(--badge-red-text)]">Deadline Sweep</p>
              <p className="mt-1 font-display text-lg font-bold text-[var(--text-main)]">
                Review Expired Listings ({metrics.expiredUnarchived})
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Archive expired roles so public feeds remain current.
              </p>
            </button>
          </div>
        </div>
      )}

      {/* 2. MANAGE STUDENTS */}
      {activeTab === 'manage-students' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-2xl font-extrabold text-[var(--text-main)]">
              Manage Students ({students.length})
            </h1>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter students by name, email, city..."
              className="w-full max-w-xs rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3.5 py-2 text-xs text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <div className="space-y-3">
            {students
              .filter((stu) => {
                const q = searchTerm.trim().toLowerCase();
                if (!q) return true;
                return `${stu.name} ${stu.email} ${stu.degree} ${stu.city}`.toLowerCase().includes(q);
              })
              .map((stu) => (
              <div
                key={stu.student_id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4"
              >
                <div>
                  <h2 className="font-display text-base font-bold text-[var(--text-main)]">{stu.name}</h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {stu.email} · {stu.degree} · CGPA {stu.cgpa} · Batch {stu.batch} · {stu.city}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      stu.status === 'Suspended' ? 'status-red' : 'status-emerald'
                    }`}
                  >
                    {stu.status || 'Active'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleStudentStatus(stu.student_id)}
                    className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-semibold hover:border-[var(--accent)]"
                  >
                    {stu.status === 'Suspended' ? 'Activate' : 'Suspend'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. MANAGE RECRUITERS */}
      {activeTab === 'manage-recruiters' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-2xl font-extrabold text-[var(--text-main)]">
              Manage Recruiters ({recruiters.length})
            </h1>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter recruiters by name, email, company..."
              className="w-full max-w-xs rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3.5 py-2 text-xs text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <div className="space-y-3">
            {recruiters
              .filter((rec) => {
                const q = searchTerm.trim().toLowerCase();
                if (!q) return true;
                const comp = companyMap[rec.company_id];
                return `${rec.name} ${rec.email} ${rec.title} ${comp?.name || ''}`
                  .toLowerCase()
                  .includes(q);
              })
              .map((rec) => {
              const comp = companyMap[rec.company_id];
              return (
                <div
                  key={rec.recruiter_id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4"
                >
                  <div>
                    <h2 className="font-display text-base font-bold text-[var(--text-main)]">{rec.name}</h2>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {rec.email} · {rec.title} · Company: <strong className="text-[var(--text-main)]">{comp?.name}</strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        rec.status === 'Suspended' ? 'status-red' : 'status-emerald'
                      }`}
                    >
                      {rec.status || 'Active'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleRecruiterStatus(rec.recruiter_id)}
                      className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-semibold hover:border-[var(--accent)]"
                    >
                      {rec.status === 'Suspended' ? 'Activate' : 'Suspend'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4 & 5. MANAGE COMPANIES & VERIFY COMPANIES */}
      {(activeTab === 'manage-companies' || activeTab === 'verify-companies') && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-2xl font-extrabold text-[var(--text-main)]">
              {activeTab === 'verify-companies' ? 'Company Trust Verification Queue' : 'Manage All Companies'}
            </h1>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter companies by name, domain, industry..."
              className="w-full max-w-xs rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3.5 py-2 text-xs text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: `All (${companies.length})` },
              { id: 'pending', label: `Pending (${metrics.pending})` },
              { id: 'verified', label: `Verified (${metrics.verified})` },
              { id: 'flagged', label: `Flagged (${metrics.flagged})` },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setCompanyStatusFilter(pill.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  companyStatusFilter === pill.id
                    ? 'btn-accent text-white'
                    : 'border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
          <div className="space-y-3">
            {companies
              .filter((comp) => {
                if (companyStatusFilter !== 'all' && comp.verified_status !== companyStatusFilter) {
                  return false;
                }
                const q = searchTerm.trim().toLowerCase();
                if (!q) return true;
                return `${comp.name} ${comp.domain} ${comp.industry} ${comp.verified_status}`
                  .toLowerCase()
                  .includes(q);
              })
              .map((comp) => (
              <div
                key={comp.company_id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-base font-bold text-[var(--text-main)]">{comp.name}</h2>
                    <CompanyVerificationBadge status={comp.verified_status} />
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Domain: {comp.domain} · HQ: {comp.headquarters} · Industry: {comp.industry}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">{comp.description}</p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onVerifyCompany(comp.company_id, 'verified')}
                    className="btn-accent rounded-xl px-3.5 py-2 text-xs font-bold"
                  >
                    Approve Verified
                  </button>
                  <button
                    type="button"
                    onClick={() => onVerifyCompany(comp.company_id, 'pending')}
                    className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-2 text-xs font-semibold text-[var(--text-main)] hover:border-[var(--accent)]"
                  >
                    Mark Pending
                  </button>
                  <button
                    type="button"
                    onClick={() => onVerifyCompany(comp.company_id, 'flagged')}
                    className="status-red rounded-xl px-3.5 py-2 text-xs font-bold"
                  >
                    Reject / Flag
                  </button>
                </div>
              </div>
            ))}
            {companies.filter((comp) => {
              if (companyStatusFilter !== 'all' && comp.verified_status !== companyStatusFilter) {
                return false;
              }
              const q = searchTerm.trim().toLowerCase();
              if (!q) return true;
              return `${comp.name} ${comp.domain} ${comp.industry} ${comp.verified_status}`
                .toLowerCase()
                .includes(q);
            }).length === 0 && (
              <div className="rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-card)] p-8 text-center text-xs text-[var(--text-secondary)]">
                No companies match the selected status filter.
              </div>
            )}
          </div>
        </div>
      )}

      {/* 6. MANAGE OPPORTUNITIES */}
      {activeTab === 'manage-opportunities' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-2xl font-extrabold text-[var(--text-main)]">
              Manage All Opportunities ({jobs.length})
            </h1>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter listings by title, company, city..."
              className="w-full max-w-xs rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3.5 py-2 text-xs text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <div className="space-y-3">
            {jobs
              .filter((job) => {
                const q = searchTerm.trim().toLowerCase();
                if (!q) return true;
                const comp = companyMap[job.company_id];
                return `${job.title} ${comp?.name || ''} ${job.city} ${job.work_mode}`
                  .toLowerCase()
                  .includes(q);
              })
              .map((job) => {
              const comp = companyMap[job.company_id];
              const expired = isJobExpired(job.expiry_date);
              return (
                <div
                  key={job.job_id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-sm font-bold text-[var(--text-main)]">{job.title}</h2>
                      {expired && <span className="status-red rounded px-2 py-0.5 text-[10px] font-bold">Expired</span>}
                      {job.is_archived && <span className="status-amber rounded px-2 py-0.5 text-[10px] font-bold">Archived</span>}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {comp?.name} · {job.stipend} · Due {job.expiry_date}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onArchiveJob(job.job_id, !job.is_archived)}
                    className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3.5 py-2 text-xs font-semibold hover:border-[var(--accent)]"
                  >
                    {job.is_archived ? 'Restore Listing' : 'Archive Listing'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 7. EXPIRED LISTINGS */}
      {activeTab === 'expired-listings' && (() => {
        const filteredExpired = expiredJobs.filter((j) => {
          if (expiredFilter === 'unarchived') return !j.is_archived;
          if (expiredFilter === 'archived') return Boolean(j.is_archived);
          return true;
        });
        return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-2xl font-extrabold text-[var(--text-main)]">
              Expired Job Detection Console ({filteredExpired.length})
            </h1>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'unarchived', label: `Unarchived (${expiredJobs.filter((j) => !j.is_archived).length})` },
                { id: 'archived', label: `Archived (${expiredJobs.filter((j) => j.is_archived).length})` },
                { id: 'all', label: `All (${expiredJobs.length})` },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setExpiredFilter(pill.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    expiredFilter === pill.id
                      ? 'btn-accent text-white'
                      : 'border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            {filteredExpired.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-card)] p-8 text-center text-xs text-[var(--text-secondary)]">
                No listings found in this expired/archived queue.
              </div>
            ) : (
              filteredExpired.map((job) => (
                <div
                  key={job.job_id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5"
                >
                  <div>
                    <h2 className="font-display text-base font-bold text-[var(--text-main)]">{job.title}</h2>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Deadline passed: {job.expiry_date} · Status: {job.is_archived ? 'Archived' : 'Unarchived'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onArchiveJob(job.job_id, !job.is_archived)}
                    className="btn-accent rounded-xl px-4 py-2 text-xs font-bold"
                  >
                    {job.is_archived ? 'Restore' : 'Archive Expired'}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
        );
      })()}

      {/* 8. REPORTS AND ANALYTICS */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <h1 className="font-display text-2xl font-extrabold text-[var(--text-main)]">
            Reports, Moderation &amp; Platform Analytics
          </h1>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4">
              <p className="text-xs text-[var(--text-secondary)]">Total Applications Processed</p>
              <p className="font-mono-num mt-1 font-display text-2xl font-extrabold text-[var(--accent-text)]">
                {applications.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4">
              <p className="text-xs text-[var(--text-secondary)]">Flagged Listings</p>
              <p className="font-mono-num mt-1 font-display text-2xl font-extrabold text-[var(--badge-red-text)]">
                {reportedJobs.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4">
              <p className="text-xs text-[var(--text-secondary)]">Contact Inquiries</p>
              <p className="font-mono-num mt-1 font-display text-2xl font-extrabold text-[var(--text-main)]">
                {contactMessages.length}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Reported / Suspicious Listings
            </h2>
            {reportedJobs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-card)] p-8 text-center text-xs text-[var(--text-secondary)]">
                No reported or flagged listings require moderation right now.
              </div>
            ) : (
              reportedJobs.map((job) => (
                <div
                  key={job.job_id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5"
                >
                  <div>
                    <h3 className="font-display text-base font-bold text-[var(--text-main)]">{job.title}</h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {companyMap[job.company_id]?.name} · {job.reported_count} report(s)
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onDismissReports(job.job_id)}
                      className="rounded-xl border border-[var(--border-color)] px-3.5 py-2 text-xs font-semibold"
                    >
                      Dismiss Reports
                    </button>
                    <button
                      type="button"
                      onClick={() => onArchiveJob(job.job_id, true)}
                      className="status-red rounded-xl px-3.5 py-2 text-xs font-bold"
                    >
                      Archive Listing
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 9. MANAGE CATEGORIES */}
      {activeTab === 'manage-categories' && (
        <div className="space-y-5">
          <h1 className="font-display text-2xl font-extrabold text-[var(--text-main)]">
            Manage Job &amp; Internship Categories
          </h1>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newCatName.trim()) return;
              onAddCategory(newCatName.trim(), newCatDesc.trim() || 'Specialized roles');
              setNewCatName('');
              setNewCatDesc('');
            }}
            className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 sm:grid-cols-[1fr_1.5fr_auto]"
          >
            <input
              type="text"
              required
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="Category Name"
              className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-main)]"
            />
            <input
              type="text"
              value={newCatDesc}
              onChange={(e) => setNewCatDesc(e.target.value)}
              placeholder="Short description..."
              className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-main)]"
            />
            <button type="submit" className="btn-accent inline-flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-bold">
              <Plus className="h-3.5 w-3.5" /> Add Category
            </button>
          </form>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {categories.map((cat) => (
              <div
                key={cat.category_id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4"
              >
                <div>
                  <h2 className="font-display text-sm font-bold text-[var(--text-main)]">{cat.name}</h2>
                  <p className="text-xs text-[var(--text-secondary)]">{cat.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteCategory(cat.category_id)}
                  className="rounded-lg border border-[var(--border-color)] p-2 text-[var(--text-secondary)] hover:border-red-400 hover:text-red-400"
                  aria-label={`Delete ${cat.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 10. SETTINGS */}
      {activeTab === 'settings' && (
        <div className="max-w-xl space-y-4 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6">
          <h1 className="font-display text-2xl font-extrabold text-[var(--text-main)]">
            Admin Console Settings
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
