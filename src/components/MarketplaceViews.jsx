import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Filter,
  Globe,
  GraduationCap,
  IndianRupee,
  MapPin,
  Radar,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  CompanyVerificationBadge,
  EligibilityBadge,
  LocationChip,
  MatchRing,
  WorkModeBadge,
} from './Badges';
import { evaluateJobMatch, getDaysUntilExpiry, isJobExpired } from '../utils/matching';

function enrichJobsForStudent(jobs, companies, applications, student) {
  const companyMap = Object.fromEntries(companies.map((c) => [c.company_id, c]));
  const appMap = Object.fromEntries(
    applications
      .filter((a) => a.student_id === student.student_id)
      .map((a) => [a.job_id, a])
  );

  return jobs
    .filter((j) => !j.is_archived)
    .map((job) => ({
      ...job,
      company: companyMap[job.company_id],
      evaluation: evaluateJobMatch(student, job),
      expired: isJobExpired(job.expiry_date),
      daysLeft: getDaysUntilExpiry(job.expiry_date),
      application: appMap[job.job_id],
    }));
}

function CompanyAvatar({ company, size = 'md' }) {
  const dim = size === 'lg' ? 'h-14 w-14 text-base rounded-2xl' : 'h-11 w-11 text-xs rounded-xl';
  return (
    <div
      className={`flex shrink-0 items-center justify-center border border-[var(--border-color)] font-display font-extrabold shadow-xs ${dim} ${
        company?.logo_color || 'bg-[var(--bg-secondary)] text-[var(--accent-text)]'
      }`}
    >
      {company?.logo_initials || company?.name?.slice(0, 2).toUpperCase() || 'WN'}
    </div>
  );
}

/* ============================================================================
 * 3. INTERNSHIP FINDER — Dedicated Internship Discovery & Transparency View
 * ========================================================================== */
export function InternshipFinderView({
  student,
  companies,
  jobs,
  applications,
  onApply,
  onInspectJob,
  onNavigateTab,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [mentorshipFilter, setMentorshipFilter] = useState('all'); // all | mentored
  const [workModeFilter, setWorkModeFilter] = useState('all');
  const [durationFilter, setDurationFilter] = useState('all'); // all | short | standard
  const [eligibleOnly, setEligibleOnly] = useState(false);

  const internships = useMemo(() => {
    return enrichJobsForStudent(jobs, companies, applications, student)
      .filter((j) => j.is_internship && !j.expired)
      .sort((a, b) => b.evaluation.matchPercentage - a.evaluation.matchPercentage);
  }, [jobs, companies, applications, student]);

  const filteredInternships = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return internships.filter((item) => {
      if (mentorshipFilter === 'mentored' && !item.mentorship?.available) return false;
      if (workModeFilter !== 'all' && item.work_mode !== workModeFilter) return false;
      if (eligibleOnly && !item.evaluation.isEligible) return false;
      if (durationFilter === 'short' && !/(2|3)\s*month/i.test(item.duration)) return false;
      if (durationFilter === 'standard' && !/(4|5|6)\s*month/i.test(item.duration)) return false;
      if (q) {
        const hay = [
          item.title,
          item.company?.name,
          item.city,
          item.mentorship?.mentor_role,
          ...item.skills_required,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [internships, searchQuery, mentorshipFilter, workModeFilter, durationFilter, eligibleOnly]);

  const mentoredCount = internships.filter((i) => i.mentorship?.available).length;
  const eligibleCount = internships.filter((i) => i.evaluation.isEligible).length;

  return (
    <div className="space-y-6 pb-8">
      {/* Header Banner */}
      <section className="panel-enter glass-panel relative grid grid-cols-1 gap-6 overflow-hidden rounded-3xl p-6 sm:p-8 lg:grid-cols-[1.6fr_1fr] lg:items-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#1677FF]/20 blur-3xl"
        />
        <div className="relative space-y-2.5">
          <span className="status-accent inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
            <GraduationCap className="h-3.5 w-3.5 text-[#00BFFF]" /> Internship Transparency Standard
          </span>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[var(--text-main)] sm:text-4xl">
            Internship <span className="text-gradient-brand">Finder</span>
          </h1>
          <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
            Every internship card highlights upfront stipend, exact duration, named mentor cadence, and real-time skill match before you apply.
          </p>
        </div>

        <div className="relative grid grid-cols-3 gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4 text-center">
          <div className="rounded-xl bg-[var(--bg-secondary)] py-2.5">
            <p className="font-mono-num font-display text-2xl font-extrabold text-[var(--text-main)]">
              {internships.length}
            </p>
            <p className="text-[11px] font-medium text-[var(--text-secondary)]">Active</p>
          </div>
          <div className="rounded-xl bg-[var(--bg-secondary)] py-2.5">
            <p className="font-mono-num font-display text-2xl font-extrabold text-[var(--accent-text)]">
              {mentoredCount}
            </p>
            <p className="text-[11px] font-medium text-[var(--text-secondary)]">1:1 Mentored</p>
          </div>
          <div className="rounded-xl bg-[var(--bg-secondary)] py-2.5">
            <p className="font-mono-num font-display text-2xl font-extrabold text-[var(--text-main)]">
              {eligibleCount}
            </p>
            <p className="text-[11px] font-medium text-[var(--text-secondary)]">Eligible</p>
          </div>
        </div>
      </section>

      {/* Pill Filter Bar */}
      <section className="space-y-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1.6fr_auto_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search internship role, mentor role, or skill..."
              className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] py-2.5 pr-4 pl-10 text-xs text-[var(--text-main)] placeholder-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-1">
            {[
              { id: 'all', label: 'All Modes' },
              { id: 'Remote', label: 'Remote' },
              { id: 'Hybrid', label: 'Hybrid' },
              { id: 'On-site', label: 'On-site' },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setWorkModeFilter(mode.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  workModeFilter === mode.id
                    ? 'bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setMentorshipFilter((p) => (p === 'mentored' ? 'all' : 'mentored'))
              }
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                mentorshipFilter === 'mentored'
                  ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                  : 'border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-main)]'
              }`}
            >
              Mentorship Only
            </button>
            <button
              type="button"
              onClick={() => setEligibleOnly((p) => !p)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                eligibleOnly
                  ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                  : 'border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-main)]'
              }`}
            >
              Eligible Only
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-color)] pt-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-secondary)]">
              <Filter className="h-3.5 w-3.5" /> Duration:
            </span>
            {[
              { id: 'all', label: 'Any Length' },
              { id: 'short', label: '2–3 Months' },
              { id: 'standard', label: '4–6 Months' },
            ].map((dur) => (
              <button
                key={dur.id}
                type="button"
                onClick={() => setDurationFilter(dur.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  durationFilter === dur.id
                    ? 'status-accent'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                }`}
              >
                {dur.label}
              </button>
            ))}
          </div>
          <span className="text-[var(--text-secondary)]">
            Showing <strong className="text-[var(--text-main)]">{filteredInternships.length}</strong> internships
          </span>
        </div>
      </section>

      {/* Internship Transparency Cards */}
      {filteredInternships.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--border-color)] bg-[var(--bg-card)] p-10 text-center">
          <p className="font-display text-base font-bold text-[var(--text-main)]">
            No internships match your selected criteria
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setMentorshipFilter('all');
              setWorkModeFilter('all');
              setDurationFilter('all');
              setEligibleOnly(false);
            }}
            className="btn-accent mt-4 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredInternships.map((intern) => {
            const matchedCount = intern.evaluation.matchedSkills.length;
            const totalSkills = intern.skills_required.length || 1;
            const skillRatio = Math.round((matchedCount / totalSkills) * 100);
            return (
              <article
                key={intern.job_id}
                onClick={() => onInspectJob(intern.job_id)}
                className="card-interactive flex cursor-pointer flex-col justify-between rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 hover:border-[var(--accent)]/70"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <CompanyAvatar company={intern.company} />
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <WorkModeBadge mode={intern.work_mode} />
                          <CompanyVerificationBadge status={intern.company?.verified_status} compact />
                        </div>
                        <h2 className="font-display text-lg font-bold text-[var(--text-main)] sm:text-xl">
                          {intern.title}
                        </h2>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                          <span className="font-semibold text-[var(--text-main)]">
                            {intern.company?.name}
                          </span>
                          <LocationChip city={intern.city} district={intern.district} />
                        </div>
                      </div>
                    </div>
                    <MatchRing percentage={intern.evaluation.matchPercentage} />
                  </div>

                  {/* Visual Skill Alignment Progress */}
                  <div className="space-y-1.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[var(--text-secondary)]">
                        Skill Readiness ({matchedCount}/{totalSkills} matched)
                      </span>
                      <span className="font-mono-num font-bold text-[var(--accent-text)]">
                        {skillRatio}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-card)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
                        style={{ width: `${skillRatio}%` }}
                      />
                    </div>
                  </div>

                  {/* Stipend / Duration / Mentorship Tiles */}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3">
                      <p className="flex items-center gap-1 text-[10px] font-semibold uppercase text-[var(--text-secondary)]">
                        <IndianRupee className="h-3 w-3 text-[var(--accent-text)]" /> Stipend
                      </p>
                      <p className="mt-1 text-xs font-extrabold text-[var(--text-main)]">
                        {intern.stipend}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3">
                      <p className="flex items-center gap-1 text-[10px] font-semibold uppercase text-[var(--text-secondary)]">
                        <CalendarClock className="h-3 w-3 text-[var(--accent-text)]" /> Duration
                      </p>
                      <p className="mt-1 text-xs font-extrabold text-[var(--text-main)]">
                        {intern.duration}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3">
                      <p className="flex items-center gap-1 text-[10px] font-semibold uppercase text-[var(--text-secondary)]">
                        <Users className="h-3 w-3 text-[var(--accent-text)]" /> Mentorship
                      </p>
                      <p className="mt-1 truncate text-xs font-extrabold text-[var(--text-main)]">
                        {intern.mentorship?.available ? intern.mentorship.mentor_role : 'Self-guided'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {intern.skills_required.map((skill) => {
                      const matched = intern.evaluation.matchedSkills.includes(skill);
                      return (
                        <span
                          key={skill}
                          className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                            matched
                              ? 'status-emerald'
                              : 'border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {matched ? `✓ ${skill}` : skill}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-color)] pt-4">
                  <div className="flex items-center gap-2">
                    <EligibilityBadge isEligible={intern.evaluation.isEligible} />
                    <span className="text-[11px] text-[var(--text-secondary)]">
                      {intern.daysLeft}d left
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onInspectJob(intern.job_id);
                      }}
                      className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-2 text-xs font-semibold text-[var(--text-main)] hover:border-[var(--accent)]"
                    >
                      Skill Gap
                    </button>
                    {intern.application ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigateTab('tracker');
                        }}
                        className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3.5 py-2 text-xs font-semibold text-[var(--text-main)]"
                      >
                        Applied ({intern.application.status})
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onApply(intern);
                        }}
                        className="btn-accent btn-press inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
                      >
                        Apply Now <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 4. COMPANY PROFILES — Employer Trust Dossier & Open Opportunities
 * ========================================================================== */
export function CompanyProfilesView({
  student,
  companies,
  jobs,
  applications,
  onApply,
  onInspectJob,
  onNavigateTab,
}) {
  const [trustFilter, setTrustFilter] = useState('all'); // all | verified | pending | flagged
  const [selectedCompanyId, setSelectedCompanyId] = useState(companies[0]?.company_id || '');

  const enrichedJobs = useMemo(
    () => enrichJobsForStudent(jobs, companies, applications, student),
    [jobs, companies, applications, student]
  );

  const filteredCompanies = useMemo(() => {
    return companies.filter((c) => trustFilter === 'all' || c.verified_status === trustFilter);
  }, [companies, trustFilter]);

  const activeCompany =
    filteredCompanies.find((c) => c.company_id === selectedCompanyId) ||
    filteredCompanies[0] ||
    companies[0];

  const companyRoles = useMemo(() => {
    if (!activeCompany) return [];
    return enrichedJobs.filter((j) => j.company_id === activeCompany.company_id && !j.expired);
  }, [enrichedJobs, activeCompany]);

  return (
    <div className="space-y-6 pb-8">
      <section className="panel-enter relative flex flex-col justify-between gap-4 overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 sm:flex-row sm:items-center sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[var(--accent-soft-bg)] blur-3xl"
        />
        <div className="relative">
          <span className="status-accent inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
            <ShieldCheck className="h-3.5 w-3.5" /> Employer Trust Registry
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[var(--text-main)]">
            Company <span className="text-[var(--accent-text)]">Profiles</span>
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Inspect verified domain authenticity, hiring response metrics, and live roles at every employer.
          </p>
        </div>

        <div className="relative flex flex-wrap gap-1.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-1.5">
          {[
            { id: 'all', label: `All (${companies.length})` },
            {
              id: 'verified',
              label: `Verified (${companies.filter((c) => c.verified_status === 'verified').length})`,
            },
            {
              id: 'pending',
              label: `Pending (${companies.filter((c) => c.verified_status === 'pending').length})`,
            },
            {
              id: 'flagged',
              label: `Flagged (${companies.filter((c) => c.verified_status === 'flagged').length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTrustFilter(tab.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                trustFilter === tab.id
                  ? 'bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Master-Detail Employer Dossier */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.5fr] lg:items-start">
        {/* Left Directory Cards */}
        <div className="space-y-3">
          {filteredCompanies.map((comp) => {
            const isSelected = activeCompany?.company_id === comp.company_id;
            const roleCount = enrichedJobs.filter(
              (j) => j.company_id === comp.company_id && !j.expired
            ).length;
            return (
              <button
                key={comp.company_id}
                type="button"
                onClick={() => setSelectedCompanyId(comp.company_id)}
                className={`card-interactive flex w-full items-start justify-between gap-3 rounded-2xl border p-4 text-left transition-all ${
                  isSelected
                    ? 'border-[var(--accent)] border-l-4 bg-[var(--bg-card)] shadow-[var(--card-hover-shadow)] ring-1 ring-[var(--accent-soft-border)]'
                    : 'border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[var(--accent)]/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <CompanyAvatar company={comp} />
                  <div>
                    <h2 className="font-display text-base font-bold text-[var(--text-main)]">
                      {comp.name}
                    </h2>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {comp.industry} · {comp.headquarters}
                    </p>
                    <p className="mt-1 font-mono-num text-[11px] text-[var(--text-secondary)]">
                      {comp.domain} · <strong className="text-[var(--accent-text)]">{roleCount}</strong> active
                    </p>
                  </div>
                </div>
                <CompanyVerificationBadge status={comp.verified_status} compact />
              </button>
            );
          })}
        </div>

        {/* Right Executive Trust Dossier & Roles */}
        {activeCompany && (
          <div className="space-y-6 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-color)] pb-5">
              <div className="flex items-start gap-4">
                <CompanyAvatar company={activeCompany} size="lg" />
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-2xl font-extrabold text-[var(--text-main)]">
                      {activeCompany.name}
                    </h2>
                    <CompanyVerificationBadge status={activeCompany.verified_status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
                    <span className="inline-flex items-center gap-1">
                      <Globe className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                      {activeCompany.domain}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                      {activeCompany.headquarters}
                    </span>
                    <span>{activeCompany.industry}</span>
                  </div>
                </div>
              </div>
              <span className="status-accent rounded-xl px-3.5 py-1.5 text-xs font-bold">
                {companyRoles.length} Open Role{companyRoles.length === 1 ? '' : 's'}
              </span>
            </div>

            {/* Trust Telemetry Strip */}
            {activeCompany.trust_metrics && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5">
                  <p className="text-[10px] font-semibold uppercase text-[var(--text-secondary)]">
                    Response Rate
                  </p>
                  <p className="font-mono-num mt-1 font-display text-lg font-extrabold text-[var(--accent-text)]">
                    {activeCompany.trust_metrics.response_rate}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5">
                  <p className="text-[10px] font-semibold uppercase text-[var(--text-secondary)]">
                    Avg Review
                  </p>
                  <p className="font-mono-num mt-1 font-display text-lg font-extrabold text-[var(--text-main)]">
                    {activeCompany.trust_metrics.avg_review_days}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5">
                  <p className="text-[10px] font-semibold uppercase text-[var(--text-secondary)]">
                    Hires This Qtr
                  </p>
                  <p className="font-mono-num mt-1 font-display text-lg font-extrabold text-[var(--text-main)]">
                    {activeCompany.trust_metrics.hires_this_quarter}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5">
                  <p className="text-[10px] font-semibold uppercase text-[var(--text-secondary)]">
                    DNS Audit
                  </p>
                  <p className="mt-1 font-display text-sm font-extrabold text-[var(--text-main)]">
                    {activeCompany.trust_metrics.domain_dns_match ? '✓ Matched' : '⚠ Failed'}
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-sm leading-relaxed text-[var(--text-main)]">
                {activeCompany.description}
              </p>
              <div
                className={`mt-2 rounded-xl px-4 py-3 text-xs ${
                  activeCompany.verified_status === 'verified'
                    ? 'status-emerald'
                    : activeCompany.verified_status === 'flagged'
                      ? 'status-red'
                      : 'status-amber'
                }`}
              >
                {activeCompany.verified_status === 'verified' ? (
                  <span>
                    <strong>Verified Employer:</strong> Audited by {activeCompany.verified_by} on{' '}
                    {activeCompany.verified_at}. Official domain ({activeCompany.domain}) confirmed.
                  </span>
                ) : activeCompany.verified_status === 'flagged' ? (
                  <span>
                    <strong>Trust Warning:</strong> This organization is flagged for suspicious domain or candidate reports.
                  </span>
                ) : (
                  <span>
                    <strong>Verification Pending:</strong> Admin trust audit is in progress for {activeCompany.domain}.
                  </span>
                )}
              </div>
            </div>

            {/* Company Openings */}
            <div className="space-y-3 border-t border-[var(--border-color)] pt-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Available Opportunities at {activeCompany.name}
              </h3>

              {companyRoles.length === 0 ? (
                <p className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 text-xs text-[var(--text-secondary)]">
                  No active non-expired openings right now.
                </p>
              ) : (
                <div className="space-y-3">
                  {companyRoles.map((role) => (
                    <div
                      key={role.job_id}
                      onClick={() => onInspectJob(role.job_id)}
                      className="flex cursor-pointer flex-col justify-between gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 transition-colors hover:border-[var(--accent)] sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="status-accent rounded px-2 py-0.5 text-[10px] font-bold uppercase">
                            {role.is_internship ? 'Internship' : 'Full-Time'}
                          </span>
                          <WorkModeBadge mode={role.work_mode} />
                          <EligibilityBadge isEligible={role.evaluation.isEligible} />
                        </div>
                        <h4 className="font-display text-base font-bold text-[var(--text-main)]">
                          {role.title}
                        </h4>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {role.stipend} · {role.duration} · {role.city}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <MatchRing percentage={role.evaluation.matchPercentage} size="sm" />
                        {role.application ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onNavigateTab('tracker');
                            }}
                            className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-2 text-xs font-semibold text-[var(--text-main)]"
                          >
                            {role.application.status}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onApply(role);
                            }}
                            className="btn-accent btn-press rounded-xl px-4 py-2 text-xs font-bold"
                          >
                            Apply
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 7. LOCAL OPPORTUNITY FINDER — Interactive City Hub Radar & Local Roles
 * ========================================================================== */
export function LocalOpportunityFinderView({
  student,
  companies,
  jobs,
  applications,
  onApply,
  onInspectJob,
  onNavigateTab,
}) {
  const [selectedCity, setSelectedCity] = useState(student.city || 'all');
  const [includeRemote, setIncludeRemote] = useState(true);

  const activeJobs = useMemo(
    () =>
      enrichJobsForStudent(jobs, companies, applications, student).filter((j) => !j.expired),
    [jobs, companies, applications, student]
  );

  const cityHubs = useMemo(() => {
    const map = {};
    activeJobs.forEach((j) => {
      if (!j.city) return;
      if (!map[j.city]) {
        map[j.city] = { city: j.city, count: 0, hybridOrOnsite: 0, remote: 0 };
      }
      map[j.city].count++;
      if (j.work_mode === 'Remote') map[j.city].remote++;
      else map[j.city].hybridOrOnsite++;
    });
    return Object.values(map).sort((a, b) => {
      if (a.city === student.city) return -1;
      if (b.city === student.city) return 1;
      return b.count - a.count;
    });
  }, [activeJobs, student.city]);

  const localResults = useMemo(() => {
    return activeJobs
      .filter((j) => {
        if (selectedCity === 'all') return true;
        if (j.city === selectedCity || j.district === selectedCity) return true;
        if (includeRemote && j.work_mode === 'Remote') return true;
        return false;
      })
      .sort((a, b) => {
        const aExact = a.city === selectedCity || a.district === student.district ? 1 : 0;
        const bExact = b.city === selectedCity || b.district === student.district ? 1 : 0;
        if (aExact !== bExact) return bExact - aExact;
        return b.evaluation.matchPercentage - a.evaluation.matchPercentage;
      });
  }, [activeJobs, selectedCity, includeRemote, student.district]);

  return (
    <div className="space-y-6 pb-8">
      <section className="panel-enter glass-panel relative flex flex-col justify-between gap-4 overflow-hidden rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#00BFFF]/15 blur-3xl"
        />
        <div className="relative">
          <span className="status-accent inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
            <Radar className="h-3.5 w-3.5 text-[#00BFFF]" /> Local Opportunity Radar · {student.district}
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[var(--text-main)]">
            Local Opportunity <span className="text-gradient-brand">Finder</span>
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Explore on-site and hybrid roles near your district ({student.district}), plus remote-friendly openings.
          </p>
        </div>

        <label className="relative inline-flex cursor-pointer items-center gap-2.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 text-xs font-semibold text-[var(--text-main)] shadow-xs">
          <input
            type="checkbox"
            checked={includeRemote}
            onChange={(e) => setIncludeRemote(e.target.checked)}
            className="accent-[var(--accent)]"
          />
          Include Remote Roles
        </label>
      </section>

      {/* City Hub Interactive Tiles */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <button
          type="button"
          onClick={() => setSelectedCity('all')}
          className={`card-interactive rounded-2xl border p-4 text-left transition-all ${
            selectedCity === 'all'
              ? 'border-[var(--accent)] bg-[var(--bg-card)] ring-1 ring-[var(--accent-soft-border)]'
              : 'border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[var(--accent)]/50'
          }`}
        >
          <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-text)]">
            All Regions
          </p>
          <p className="font-mono-num mt-1 font-display text-2xl font-extrabold text-[var(--text-main)]">
            {activeJobs.length}
          </p>
          <p className="text-[11px] text-[var(--text-secondary)]">Total Openings</p>
        </button>

        {cityHubs.map((hub) => {
          const isHome = hub.city === student.city;
          const active = selectedCity === hub.city;
          return (
            <button
              key={hub.city}
              type="button"
              onClick={() => setSelectedCity(hub.city)}
              className={`card-interactive rounded-2xl border p-4 text-left transition-all ${
                active
                  ? 'border-[var(--accent)] bg-[var(--bg-card)] ring-1 ring-[var(--accent-soft-border)]'
                  : 'border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[var(--accent)]/50'
              }`}
            >
              <p className="truncate text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                {isHome ? 'Your Hub ★' : 'City Hub'}
              </p>
              <p className="mt-1 truncate font-display text-base font-extrabold text-[var(--text-main)]">
                {hub.city}
              </p>
              <p className="mt-1 text-[11px] font-semibold text-[var(--accent-text)]">
                {hub.count} open · {hub.hybridOrOnsite} local
              </p>
            </button>
          );
        })}
      </div>

      {/* Location-Sorted Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {localResults.map((job) => {
          const isSameDistrict = job.district === student.district;
          return (
            <article
              key={job.job_id}
              onClick={() => onInspectJob(job.job_id)}
              className="card-interactive flex cursor-pointer flex-col justify-between rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 hover:border-[var(--accent)]/70"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <CompanyAvatar company={job.company} />
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {isSameDistrict && (
                          <span className="btn-accent rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase text-white">
                            Near You
                          </span>
                        )}
                        <WorkModeBadge mode={job.work_mode} />
                        <CompanyVerificationBadge status={job.company?.verified_status} compact />
                      </div>
                      <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
                        {job.title}
                      </h2>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                        <span className="font-semibold text-[var(--text-main)]">
                          {job.company?.name}
                        </span>
                        <LocationChip city={job.city} district={job.district} />
                      </div>
                    </div>
                  </div>
                  <MatchRing percentage={job.evaluation.matchPercentage} size="sm" />
                </div>

                <p className="line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {job.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-color)] pt-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-extrabold text-[var(--text-main)]">{job.stipend}</span>
                  <EligibilityBadge isEligible={job.evaluation.isEligible} />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspectJob(job.job_id);
                    }}
                    className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-2 text-xs font-semibold text-[var(--text-main)] hover:border-[var(--accent)]"
                  >
                    Details
                  </button>
                  {job.application ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigateTab('tracker');
                      }}
                      className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-2 text-xs font-semibold text-[var(--text-main)]"
                    >
                      {job.application.status}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onApply(job);
                      }}
                      className="btn-accent btn-press rounded-xl px-4 py-2 text-xs font-bold"
                    >
                      Apply
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
