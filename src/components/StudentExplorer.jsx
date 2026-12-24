import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Compass,
  Filter,
  Flag,
  GraduationCap,
  IndianRupee,
  MapPin,
  Radar,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import {
  ApplicationStatusPill,
  CompanyVerificationBadge,
  EligibilityBadge,
  LocationChip,
  MatchRing,
  WorkModeBadge,
} from './Badges';
import { evaluateJobMatch, getDaysUntilExpiry, isJobExpired } from '../utils/matching';

function useEnrichedJobs(jobs, companies, applications, student) {
  const companyById = useMemo(
    () => Object.fromEntries(companies.map((c) => [c.company_id, c])),
    [companies]
  );

  const applicationByJobId = useMemo(() => {
    const map = {};
    applications
      .filter((a) => a.student_id === student.student_id)
      .forEach((a) => {
        map[a.job_id] = a;
      });
    return map;
  }, [applications, student.student_id]);

  return useMemo(() => {
    return jobs
      .filter((job) => !job.is_archived)
      .map((job) => ({
        ...job,
        company: companyById[job.company_id],
        evaluation: evaluateJobMatch(student, job),
        expired: isJobExpired(job.expiry_date),
        daysLeft: getDaysUntilExpiry(job.expiry_date),
        application: applicationByJobId[job.job_id],
      }));
  }, [jobs, companyById, student, applicationByJobId]);
}

/* ============================================================================
 * REUSABLE SELECTED OPPORTUNITY DETAILS CONTENT (Shared by 3-Col Pane & Modal)
 * ========================================================================== */
function OpportunityDetailsBody({
  job,
  onApply,
  onReportJob,
  onNavigateTab,
  onNotify,
  compact = false,
}) {
  const copyKeyword = (keyword) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(keyword).catch(() => {});
    }
    onNotify?.(`Copied "${keyword}" to clipboard for your resume.`);
  };

  return (
    <div className="space-y-5">
      {/* Header Badges & Title */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="status-accent rounded-md px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider">
            {job.is_internship ? 'Internship' : 'Full-Time'}
          </span>
          <WorkModeBadge mode={job.work_mode} />
          <CompanyVerificationBadge status={job.company?.verified_status} compact={compact} />
        </div>
        <h2
          className={`font-display font-extrabold text-[var(--text-main)] ${
            compact ? 'text-xl' : 'text-2xl'
          }`}
        >
          {job.title}
        </h2>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--text-main)]">{job.company?.name}</span>
          <span>{job.company?.domain}</span>
          <LocationChip city={job.city} district={job.district} />
        </div>
      </div>

      {/* Match & Eligibility Box */}
      <div className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <EligibilityBadge isEligible={job.evaluation.isEligible} />
            {job.application && <ApplicationStatusPill status={job.application.status} />}
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            CGPA ≥ <strong className="text-[var(--text-main)]">{job.eligibility_criteria.min_cgpa}</strong>{' '}
            ({job.evaluation.cgpaPassed ? 'Passed' : 'Below Req'}) · Batch{' '}
            <strong className="text-[var(--text-main)]">
              {job.eligibility_criteria.eligible_batches.join(', ')}
            </strong>
          </p>
        </div>
        <MatchRing percentage={job.evaluation.matchPercentage} size={compact ? 'md' : 'lg'} />
      </div>

      {/* Role Overview */}
      <div className="space-y-1.5">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          Role Overview
        </h3>
        <p className="text-xs leading-relaxed text-[var(--text-main)] sm:text-sm">
          {job.description}
        </p>
      </div>

      {/* Compensation / Duration / Mentorship */}
      <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5 sm:grid-cols-3">
        <div className="flex items-start gap-2">
          <IndianRupee className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" />
          <div>
            <p className="text-[10px] font-semibold uppercase text-[var(--text-secondary)]">
              Compensation
            </p>
            <p className="text-xs font-bold text-[var(--text-main)]">{job.stipend}</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Briefcase className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" />
          <div>
            <p className="text-[10px] font-semibold uppercase text-[var(--text-secondary)]">
              Duration
            </p>
            <p className="text-xs font-bold text-[var(--text-main)]">{job.duration}</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Compass className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" />
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase text-[var(--text-secondary)]">
              Mentorship
            </p>
            <p className="truncate text-xs font-bold text-[var(--text-main)]">
              {job.mentorship?.available ? job.mentorship.cadence : 'Self-directed'}
            </p>
          </div>
        </div>
      </div>

      {/* Skill Comparison */}
      <div className="space-y-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-main)]">
          Skill Alignment &amp; Gap Breakdown
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {job.evaluation.matchedSkills.map((skill) => (
            <span key={skill} className="status-emerald rounded-md px-2.5 py-1 text-xs font-semibold">
              ✓ {skill}
            </span>
          ))}
          {job.evaluation.missingSkills.map((skill) => (
            <span key={skill} className="status-amber rounded-md px-2.5 py-1 text-xs font-semibold">
              + {skill} (Missing)
            </span>
          ))}
        </div>

        {job.evaluation.learningSuggestions?.length > 0 && (
          <div className="space-y-2 border-t border-[var(--border-color)] pt-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-main)]">
              <BookOpen className="h-3.5 w-3.5 text-[var(--accent-text)]" /> Recommended Upskilling
            </p>
            <div className="space-y-1.5">
              {job.evaluation.learningSuggestions.slice(0, 2).map((item) => (
                <div
                  key={item.skill}
                  className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-2 text-xs"
                >
                  <span className="font-bold text-[var(--text-main)]">
                    {item.skill}: {item.resource}
                  </span>
                  <span className="ml-2 text-[11px] text-[var(--text-secondary)]">
                    ({item.duration})
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {job.evaluation.resumeKeywords?.length > 0 && (
          <div className="border-t border-[var(--border-color)] pt-3">
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Copy ATS Resume Keywords
            </p>
            <div className="flex flex-wrap gap-1.5">
              {job.evaluation.resumeKeywords.map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => copyKeyword(kw)}
                  className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-2 py-1 text-[11px] font-medium text-[var(--text-main)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
                >
                  + {kw}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Employer Trust Note */}
      <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5 text-xs text-[var(--text-secondary)]">
        <strong className="text-[var(--text-main)]">Trust Verification: </strong>
        {job.company?.verified_status === 'verified'
          ? `Verified by ${job.company.verified_by} on ${job.company.verified_at}.`
          : job.company?.verified_status === 'flagged'
            ? 'Flagged for suspicious domain review — proceed with caution.'
            : 'Verification currently pending admin review.'}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border-color)] pt-4">
        <button
          type="button"
          onClick={() => onReportJob(job.job_id)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-red-400 hover:text-red-400"
        >
          <AlertTriangle className="h-3.5 w-3.5" /> Report ({job.reported_count})
        </button>

        {job.application ? (
          <button
            type="button"
            onClick={() => onNavigateTab('tracker')}
            className="btn-press inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-2.5 text-xs font-semibold text-[var(--text-main)] hover:border-[var(--accent)]"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-text)]" />
            View Application ({job.application.status})
          </button>
        ) : job.expired ? (
          <button
            type="button"
            disabled
            className="cursor-not-allowed rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-2.5 text-xs font-semibold text-[var(--text-secondary)] opacity-70"
          >
            Listing Expired
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onApply(job.job_id)}
            className="btn-accent btn-press inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold"
          >
            Apply Now <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

export function JobDetailModal({
  jobId,
  student,
  companies,
  jobs,
  applications,
  onClose,
  onApply,
  onReportJob,
  onNavigateTab,
  onNotify,
}) {
  const enrichedJobs = useEnrichedJobs(jobs, companies, applications, student);
  const job = enrichedJobs.find((j) => j.job_id === jobId);
  if (!job) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={job.title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="modal-enter relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 shadow-2xl sm:p-8"
      >
        <button
          type="button"
          aria-label="Close opportunity details"
          onClick={onClose}
          className="absolute top-5 right-5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-main)]"
        >
          <X className="h-4 w-4" />
        </button>

        <OpportunityDetailsBody
          job={job}
          onApply={onApply}
          onReportJob={onReportJob}
          onNavigateTab={(tab) => {
            onClose();
            onNavigateTab(tab);
          }}
          onNotify={onNotify}
        />
      </div>
    </div>
  );
}

/* ============================================================================
 * 1. HOMEPAGE — Editorial Hero, Wide Search, Recommendations, Featured & Companies
 * ========================================================================== */
export function StudentHomepage({
  student,
  companies,
  jobs,
  applications,
  onApply,
  onInspectJob,
  onNavigateTab,
  onLaunchSearch,
}) {
  const [heroQuery, setHeroQuery] = useState('');
  const [heroCity, setHeroCity] = useState('all');
  const [heroType, setHeroType] = useState('all');

  const enrichedJobs = useEnrichedJobs(jobs, companies, applications, student);
  const studentApps = useMemo(
    () => applications.filter((a) => a.student_id === student.student_id),
    [applications, student.student_id]
  );

  const availableCities = useMemo(() => {
    const set = new Set(enrichedJobs.map((j) => j.city).filter(Boolean));
    return ['all', ...Array.from(set)];
  }, [enrichedJobs]);

  const activeRanked = useMemo(() => {
    return enrichedJobs
      .filter((j) => !j.expired)
      .sort((a, b) => b.evaluation.matchPercentage - a.evaluation.matchPercentage);
  }, [enrichedJobs]);

  const stats = useMemo(() => {
    const eligible = activeRanked.filter((j) => j.evaluation.isEligible).length;
    const verified = activeRanked.filter((j) => j.company?.verified_status === 'verified').length;
    const avgMatch = activeRanked.length
      ? Math.round(activeRanked.reduce((s, j) => s + j.evaluation.matchPercentage, 0) / activeRanked.length)
      : 0;
    return {
      activeCount: activeRanked.length,
      eligibleCount: eligible,
      verifiedCount: verified,
      avgMatch,
      topCandidate: activeRanked[0] || null,
    };
  }, [activeRanked]);

  const featuredJob = activeRanked[0] || null;
  const recommendedJobs = activeRanked.slice(1, 4);
  const verifiedCompanies = useMemo(
    () =>
      companies
        .filter((c) => c.verified_status === 'verified')
        .map((c) => ({
          ...c,
          openCount: activeRanked.filter((j) => j.company_id === c.company_id).length,
        })),
    [companies, activeRanked]
  );

  return (
    <div className="space-y-8 pb-8">
      {/* 1. EDITORIAL HERO SECTION (60:40 Asymmetric Split) */}
      <section className="panel-enter grid grid-cols-1 gap-8 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 sm:p-8 lg:grid-cols-[3fr_2fr] lg:items-center lg:p-10">
        <div className="space-y-6">
          <div className="anim-fade-up inline-flex w-fit items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-main)]">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
            THIRAN X Opportunity-First Marketplace · {student.district}
          </div>

          <div className="anim-fade-up anim-delay-1 space-y-3">
            <h1 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-[var(--text-main)] sm:text-5xl lg:text-[3.25rem]">
              Find Opportunities.{' '}
              <span className="text-[var(--accent-text)]">Build Your Future.</span>
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Verified graduate jobs and paid internships matched directly to your skills, CGPA ({student.cgpa}), and district—paired with skill gap insights and real-time recruiter tracking.
            </p>
          </div>

          <div className="anim-fade-up anim-delay-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab('explore')}
              className="btn-accent btn-press inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-bold sm:text-sm"
            >
              Explore Jobs ({stats.activeCount}) <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('internships')}
              className="btn-press inline-flex items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-5 py-3 text-xs font-semibold text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] sm:text-sm"
            >
              <GraduationCap className="h-4 w-4 text-[var(--accent-text)]" />
              Internship Finder
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('profile')}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-text)]"
            >
              Skill Gap Analyzer <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-[var(--border-color)] pt-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Active Roles
              </p>
              <p className="font-mono-num mt-1 font-display text-2xl font-extrabold text-[var(--text-main)]">
                {stats.activeCount}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Eligible For You
              </p>
              <p className="font-mono-num mt-1 font-display text-2xl font-extrabold text-[var(--accent-text)]">
                {stats.eligibleCount}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Avg Smart Match
              </p>
              <p className="font-mono-num mt-1 font-display text-2xl font-extrabold text-[var(--text-main)]">
                {stats.avgMatch}%
              </p>
            </div>
          </div>
        </div>

        {/* Right 40%: Candidate Telemetry & Top Profile Match */}
        <div className="anim-fade-up anim-delay-2 space-y-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5">
          <div className="flex items-center gap-4">
            <img
              src="/images/hero-talent.jpg"
              alt="Candidate readiness"
              loading="eager"
              decoding="sync"
              fetchpriority="high"
              className="h-20 w-20 shrink-0 rounded-2xl border border-[var(--border-color)] object-cover object-top"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-text)]">
                Personalized Telemetry
              </p>
              <h2 className="truncate font-display text-lg font-bold text-[var(--text-main)]">
                {student.name}
              </h2>
              <p className="truncate text-xs text-[var(--text-secondary)]">
                {student.degree} · Batch {student.batch} · CGPA {student.cgpa}
              </p>
            </div>
            {stats.topCandidate && (
              <MatchRing percentage={stats.topCandidate.evaluation.matchPercentage} size="md" />
            )}
          </div>

          {stats.topCandidate && (
            <div
              onClick={() => onInspectJob(stats.topCandidate.job_id)}
              className="cursor-pointer rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 transition-colors hover:border-[var(--accent)]"
            >
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-bold uppercase tracking-wider text-[var(--accent-text)]">
                  Top Ranked Role Fit
                </span>
                <EligibilityBadge isEligible={stats.topCandidate.evaluation.isEligible} />
              </div>
              <p className="mt-1.5 font-display text-sm font-bold text-[var(--text-main)]">
                {stats.topCandidate.title}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {stats.topCandidate.company?.name} · {stats.topCandidate.stipend}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {stats.topCandidate.evaluation.matchedSkills.slice(0, 3).map((skill) => (
                  <span
                    key={skill}
                    className="status-emerald rounded-md px-2 py-0.5 text-[10px] font-semibold"
                  >
                    ✓ {skill}
                  </span>
                ))}
                {stats.topCandidate.evaluation.missingSkills.slice(0, 1).map((skill) => (
                  <span
                    key={skill}
                    className="status-amber rounded-md px-2 py-0.5 text-[10px] font-semibold"
                  >
                    + {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            {['Applied', 'Shortlisted', 'Interview'].map((stage) => {
              const count = studentApps.filter((a) => a.status === stage).length;
              return (
                <button
                  key={stage}
                  type="button"
                  onClick={() => onNavigateTab('tracker')}
                  className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-2.5 py-2 text-center transition-colors hover:border-[var(--accent)]"
                >
                  <p className="font-mono-num font-display text-base font-bold text-[var(--text-main)]">
                    {count}
                  </p>
                  <p className="text-[10px] font-medium text-[var(--text-secondary)]">{stage}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. WIDE OPPORTUNITY SEARCH BAR (Routes Directly into 3-Col Explore Jobs) */}
      <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 sm:p-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onLaunchSearch({ query: heroQuery, city: heroCity, type: heroType });
          }}
          className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-[2.2fr_1fr_1fr_auto]"
        >
          <div className="relative md:col-span-2 lg:col-span-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={heroQuery}
              onChange={(e) => setHeroQuery(e.target.value)}
              placeholder="Search by job title, skill, company, or district..."
              className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] py-2.5 pr-4 pl-10 text-xs text-[var(--text-main)] placeholder-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none sm:text-sm"
            />
          </div>

          <select
            aria-label="Location filter"
            value={heroCity}
            onChange={(e) => setHeroCity(e.target.value)}
            className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2.5 text-xs font-medium text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none sm:text-sm"
          >
            {availableCities.map((city) => (
              <option key={city} value={city}>
                {city === 'all' ? 'All Locations' : city}
              </option>
            ))}
          </select>

          <select
            aria-label="Opportunity type"
            value={heroType}
            onChange={(e) => setHeroType(e.target.value)}
            className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2.5 text-xs font-medium text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none sm:text-sm"
          >
            <option value="all">All Opportunity Types</option>
            <option value="fulltime">Full-Time Jobs</option>
            <option value="internship">Internships</option>
          </select>

          <button
            type="submit"
            className="btn-accent btn-press inline-flex items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-xs font-bold sm:text-sm"
          >
            <Search className="h-4 w-4" /> Search Opportunities
          </button>
        </form>
      </section>

      {/* 3. FEATURED OPPORTUNITY (65:35 Asymmetric Spotlight) */}
      {featuredJob && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[var(--text-main)] sm:text-xl">
              Featured Opportunity
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('explore')}
              className="text-xs font-bold text-[var(--accent-text)] hover:underline"
            >
              Open 3-Column Job Explorer →
            </button>
          </div>

          <article
            onClick={() => onInspectJob(featuredJob.job_id)}
            className="card-interactive grid cursor-pointer grid-cols-1 gap-6 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 sm:p-8 lg:grid-cols-[1.85fr_1fr] lg:items-center"
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-[var(--accent)] px-2.5 py-1 text-[11px] font-extrabold uppercase text-[var(--accent-ink)]">
                  Featured #1 Match
                </span>
                <WorkModeBadge mode={featuredJob.work_mode} />
                <CompanyVerificationBadge status={featuredJob.company?.verified_status} />
              </div>

              <div>
                <h3 className="font-display text-2xl font-extrabold text-[var(--text-main)] sm:text-3xl">
                  {featuredJob.title}
                </h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-main)]">{featuredJob.company?.name}</strong> ·{' '}
                  {featuredJob.city}, {featuredJob.district} · {featuredJob.stipend}
                </p>
              </div>

              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {featuredJob.description}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {featuredJob.skills_required.map((skill) => {
                  const matched = featuredJob.evaluation.matchedSkills.includes(skill);
                  return (
                    <span
                      key={skill}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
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

            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    Profile Alignment
                  </p>
                  <EligibilityBadge isEligible={featuredJob.evaluation.isEligible} />
                  <p className="text-xs text-[var(--text-secondary)]">
                    Closes in {featuredJob.daysLeft} days
                  </p>
                </div>
                <MatchRing percentage={featuredJob.evaluation.matchPercentage} size="lg" />
              </div>

              <div className="flex flex-col gap-2 border-t border-[var(--border-color)] pt-3">
                {featuredJob.application ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNavigateTab('tracker');
                    }}
                    className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-2.5 text-xs font-semibold text-[var(--text-main)]"
                  >
                    View Application ({featuredJob.application.status})
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onApply(featuredJob.job_id);
                    }}
                    className="btn-accent btn-press inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold"
                  >
                    Apply Now <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </article>
        </section>
      )}

      {/* 4. PERSONALIZED RECOMMENDATIONS */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-text)]">
              Tailored For {student.name}
            </p>
            <h2 className="font-display text-xl font-bold text-[var(--text-main)]">
              Personalized Recommendations
            </h2>
          </div>
          <div className="flex items-center gap-4 text-xs font-bold">
            <button
              type="button"
              onClick={() => onNavigateTab('internships')}
              className="text-[var(--accent-text)] hover:underline"
            >
              Internship Finder →
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('local')}
              className="text-[var(--text-secondary)] hover:text-[var(--accent-text)]"
            >
              Local Finder →
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {recommendedJobs.map((job, idx) => (
            <article
              key={job.job_id}
              onClick={() => onInspectJob(job.job_id)}
              className={`card-interactive flex cursor-pointer flex-col justify-between rounded-2xl border p-5 ${
                idx === 1
                  ? 'border-[var(--accent)]/60 bg-[var(--bg-card)]'
                  : 'border-[var(--border-color)] bg-[var(--bg-card)]'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--accent-text)]">
                    <Briefcase className="h-5 w-5" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="status-accent rounded-full px-2.5 py-0.5 text-[10px] font-bold">
                      {job.evaluation.matchPercentage}% Match
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-lg font-bold text-[var(--text-main)]">
                    {job.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {job.company?.name} · {job.city}
                  </p>
                </div>

                <p className="line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {job.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-secondary)]">
                  <span className="font-semibold text-[var(--text-main)]">{job.stipend}</span>
                  <span>{job.duration}</span>
                  <WorkModeBadge mode={job.work_mode} />
                </div>
              </div>

              <div className="mt-5 border-t border-[var(--border-color)] pt-3.5">
                {job.application ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNavigateTab('tracker');
                    }}
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] py-2.5 text-xs font-semibold text-[var(--text-main)]"
                  >
                    View Application ({job.application.status})
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onApply(job.job_id);
                    }}
                    className="btn-accent btn-press w-full rounded-xl py-2.5 text-xs font-bold"
                  >
                    Apply Now
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 5. VERIFIED COMPANIES & DEDICATED WORKSPACE SHORTCUTS */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-text)]">
              Verified Employer Directory
            </p>
            <h2 className="font-display text-xl font-bold text-[var(--text-main)]">
              Verified Companies Hiring Now
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('companies')}
            className="text-xs font-bold text-[var(--accent-text)] hover:underline"
          >
            Browse All Company Profiles →
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {verifiedCompanies.map((company) => (
            <button
              key={company.company_id}
              type="button"
              onClick={() => onNavigateTab('companies')}
              className="card-interactive flex flex-col justify-between rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 text-left"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] font-display text-xs font-extrabold text-[var(--accent-text)]">
                    {company.logo_initials || company.name.slice(0, 2).toUpperCase()}
                  </span>
                  <CompanyVerificationBadge status={company.verified_status} compact />
                </div>
                <h3 className="font-display text-base font-bold text-[var(--text-main)]">
                  {company.name}
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  {company.industry} · {company.headquarters}
                </p>
              </div>
              <p className="mt-4 border-t border-[var(--border-color)] pt-3 text-xs font-bold text-[var(--accent-text)]">
                {company.openCount} active opening{company.openCount === 1 ? '' : 's'} →
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ============================================================================
 * 2. EXPLORE JOBS — Three-Column Layout (Filters | Cards | Selected Details)
 * ========================================================================== */
export function ExploreJobsWorkspace({
  student,
  companies,
  jobs,
  applications,
  initialFilters,
  onApply,
  onReportJob,
  onNavigateTab,
  onNotify,
}) {
  const [searchQuery, setSearchQuery] = useState(initialFilters?.query || '');
  const [typeFilter, setTypeFilter] = useState(initialFilters?.type || 'all');
  const [workModeFilter, setWorkModeFilter] = useState('all');
  const [cityFilter, setCityFilter] = useState(initialFilters?.city || 'all');
  const [districtOnly, setDistrictOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [mentorshipOnly, setMentorshipOnly] = useState(false);
  const [hideExpired, setHideExpired] = useState(true);
  const [sortBy, setSortBy] = useState('match');
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [mobileModalJobId, setMobileModalJobId] = useState(null);

  useEffect(() => {
    if (initialFilters) {
      if (initialFilters.query !== undefined) setSearchQuery(initialFilters.query);
      if (initialFilters.city !== undefined) setCityFilter(initialFilters.city);
      if (initialFilters.type !== undefined) setTypeFilter(initialFilters.type);
    }
  }, [initialFilters]);

  const enrichedJobs = useEnrichedJobs(jobs, companies, applications, student);

  const availableCities = useMemo(() => {
    const set = new Set(enrichedJobs.map((j) => j.city).filter(Boolean));
    return ['all', ...Array.from(set)];
  }, [enrichedJobs]);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedJobs
      .filter((job) => {
        if (hideExpired && job.expired) return false;
        if (verifiedOnly && job.company?.verified_status !== 'verified') return false;
        if (mentorshipOnly && !job.mentorship?.available) return false;
        if (typeFilter === 'internship' && !job.is_internship) return false;
        if (typeFilter === 'fulltime' && job.is_internship) return false;
        if (workModeFilter !== 'all' && job.work_mode !== workModeFilter) return false;
        if (cityFilter !== 'all' && job.city !== cityFilter) return false;
        if (districtOnly && job.district !== student.district) return false;
        if (q) {
          const hay = [
            job.title,
            job.description,
            job.company?.name,
            job.city,
            job.district,
            ...job.skills_required,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'match') return b.evaluation.matchPercentage - a.evaluation.matchPercentage;
        if (sortBy === 'expiry') return a.daysLeft - b.daysLeft;
        return new Date(b.posted_at) - new Date(a.posted_at);
      });
  }, [
    enrichedJobs,
    hideExpired,
    verifiedOnly,
    mentorshipOnly,
    typeFilter,
    workModeFilter,
    cityFilter,
    districtOnly,
    student.district,
    searchQuery,
    sortBy,
  ]);

  const activeSelectedJob =
    filteredJobs.find((j) => j.job_id === selectedJobId) || filteredJobs[0] || null;

  const mobileModalJob =
    filteredJobs.find((j) => j.job_id === mobileModalJobId) || null;

  const resetFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setWorkModeFilter('all');
    setCityFilter('all');
    setDistrictOnly(false);
    setVerifiedOnly(false);
    setMentorshipOnly(false);
    setHideExpired(true);
    setSortBy('match');
  };

  const eligibleCount = useMemo(
    () => filteredJobs.filter((j) => j.evaluation.isEligible).length,
    [filteredJobs]
  );
  const topMatchPct = filteredJobs.length
    ? Math.max(...filteredJobs.map((j) => j.evaluation.matchPercentage))
    : 0;

  return (
    <div className="space-y-6 pb-8">
      {/* Editorial Page Header + Live Match Metrics */}
      <section className="panel-enter relative grid grid-cols-1 gap-6 overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 sm:p-8 lg:grid-cols-[1.5fr_1fr] lg:items-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[var(--accent-soft-bg)] blur-3xl"
        />
        <div className="relative space-y-2.5">
          <span className="status-accent inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
            <Compass className="h-3.5 w-3.5" /> 3-Column Smart Explorer
          </span>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[var(--text-main)] sm:text-4xl">
            Explore <span className="text-[var(--accent-text)]">Opportunities</span>
          </h1>
          <p className="max-w-xl text-sm text-[var(--text-secondary)]">
            Refine roles with filters on the left, browse opportunities in the center, and inspect full match telemetry on the right.
          </p>
        </div>

        <div className="relative grid grid-cols-3 gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4 text-center">
          <div>
            <p className="font-mono-num font-display text-2xl font-extrabold text-[var(--text-main)]">
              {filteredJobs.length}
            </p>
            <p className="text-[11px] font-medium text-[var(--text-secondary)]">Matching Roles</p>
          </div>
          <div>
            <p className="font-mono-num font-display text-2xl font-extrabold text-[var(--accent-text)]">
              {eligibleCount}
            </p>
            <p className="text-[11px] font-medium text-[var(--text-secondary)]">Eligible For You</p>
          </div>
          <div>
            <p className="font-mono-num font-display text-2xl font-extrabold text-[var(--text-main)]">
              {topMatchPct}%
            </p>
            <p className="text-[11px] font-medium text-[var(--text-secondary)]">Top Match Fit</p>
          </div>
        </div>
      </section>

      {/* THREE-COLUMN WORKSPACE: Filters (Left) | Opportunity Cards (Center) | Selected Details (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[265px_minmax(0,1fr)_410px] lg:items-start">
        {/* COLUMN 1: LEFT FILTER RAIL */}
        <aside
          aria-label="Job Filters"
          className="space-y-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 lg:sticky lg:top-32"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--text-main)]">
              <Filter className="h-3.5 w-3.5 text-[var(--accent-text)]" /> Filter Roles
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-text)]"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                Keyword
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Title, skill, company..."
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] py-2 pr-3 pl-8 text-xs text-[var(--text-main)] placeholder-[var(--text-secondary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-semibold text-[var(--text-secondary)]">
                Opportunity Type
              </label>
              <div className="grid grid-cols-3 gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-1">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'fulltime', label: 'Jobs' },
                  { id: 'internship', label: 'Intern' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTypeFilter(opt.id)}
                    className={`rounded-lg py-1.5 text-[11px] font-semibold transition-colors ${
                      typeFilter === opt.id
                        ? 'bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-semibold text-[var(--text-secondary)]">
                Work Mode
              </label>
              <div className="grid grid-cols-2 gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-1">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'Remote', label: 'Remote' },
                  { id: 'Hybrid', label: 'Hybrid' },
                  { id: 'On-site', label: 'On-site' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setWorkModeFilter(opt.id)}
                    className={`rounded-lg py-1.5 text-[11px] font-semibold transition-colors ${
                      workModeFilter === opt.id
                        ? 'bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                City
              </label>
              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-xs font-medium text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
              >
                {availableCities.map((c) => (
                  <option key={c} value={c}>
                    {c === 'all' ? 'All Cities' : c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-xs font-medium text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
              >
                <option value="match">Best Match %</option>
                <option value="expiry">Closing Soon</option>
                <option value="newest">Newest First</option>
              </select>
            </div>
          </div>

          <div className="space-y-2 border-t border-[var(--border-color)] pt-3 text-xs">
            {[
              {
                label: `Near ${student.district}`,
                checked: districtOnly,
                toggle: () => setDistrictOnly((p) => !p),
              },
              {
                label: 'Verified Companies Only',
                checked: verifiedOnly,
                toggle: () => setVerifiedOnly((p) => !p),
              },
              {
                label: 'Mentorship Included',
                checked: mentorshipOnly,
                toggle: () => setMentorshipOnly((p) => !p),
              },
              {
                label: 'Hide Expired Listings',
                checked: hideExpired,
                toggle: () => setHideExpired((p) => !p),
              },
            ].map((opt) => (
              <label
                key={opt.label}
                className="flex cursor-pointer items-center justify-between rounded-lg px-1 py-1 text-[var(--text-main)] hover:bg-[var(--bg-card)]"
              >
                <span>{opt.label}</span>
                <input
                  type="checkbox"
                  checked={opt.checked}
                  onChange={opt.toggle}
                  className="accent-[var(--accent)]"
                />
              </label>
            ))}
          </div>
        </aside>

        {/* COLUMN 2: MIDDLE OPPORTUNITY CARDS LIST */}
        <div className="space-y-4">
          {filteredJobs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-card)] p-10 text-center">
              <p className="font-display text-base font-bold text-[var(--text-main)]">
                No jobs match your filters
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="btn-accent mt-3 rounded-xl px-4 py-2 text-xs font-bold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filteredJobs.map((job) => {
              const isSelected = activeSelectedJob?.job_id === job.job_id;
              return (
                <article
                  key={job.job_id}
                  onClick={() => {
                    setSelectedJobId(job.job_id);
                    if (window.innerWidth < 1024) {
                      setMobileModalJobId(job.job_id);
                    }
                  }}
                  className={`card-interactive cursor-pointer rounded-2xl border p-5 transition-all ${
                    isSelected
                      ? 'border-[var(--accent)] border-l-4 bg-[var(--bg-card)] shadow-[var(--card-hover-shadow)] ring-1 ring-[var(--accent-soft-border)]'
                      : 'border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--accent)]/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border-color)] font-display text-xs font-extrabold shadow-xs ${
                          job.company?.logo_color ||
                          'bg-[var(--bg-secondary)] text-[var(--accent-text)]'
                        }`}
                      >
                        {job.company?.logo_initials || job.company?.name?.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="status-accent rounded px-2 py-0.5 text-[10px] font-bold uppercase">
                            {job.is_internship ? 'Internship' : 'Full-Time'}
                          </span>
                          <EligibilityBadge isEligible={job.evaluation.isEligible} />
                        </div>
                        <h2
                          className={`mt-1 font-display text-lg font-bold ${
                            isSelected ? 'text-[var(--accent-text)]' : 'text-[var(--text-main)]'
                          }`}
                        >
                          {job.title}
                        </h2>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                          <span className="font-medium text-[var(--text-main)]">
                            {job.company?.name}
                          </span>
                          <CompanyVerificationBadge status={job.company?.verified_status} compact />
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {job.application ? (
                        <ApplicationStatusPill status={job.application.status} />
                      ) : (
                        <MatchRing percentage={job.evaluation.matchPercentage} size="sm" />
                      )}
                    </div>
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {job.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {job.skills_required.slice(0, 4).map((skill) => {
                      const matched = job.evaluation.matchedSkills.includes(skill);
                      return (
                        <span
                          key={skill}
                          className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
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

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-color)] pt-3">
                    <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-[var(--text-secondary)]">
                      <WorkModeBadge mode={job.work_mode} />
                      <span className="font-semibold text-[var(--text-main)]">{job.stipend}</span>
                      <span>
                        {job.city} · {job.expired ? 'Expired' : `${job.daysLeft}d left`}
                      </span>
                    </div>

                    {job.application ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigateTab('tracker');
                        }}
                        className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3.5 py-2 text-xs font-semibold text-[var(--text-main)]"
                      >
                        View Application
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={job.expired}
                        onClick={(e) => {
                          e.stopPropagation();
                          onApply(job.job_id);
                        }}
                        className="btn-accent btn-press rounded-xl px-4 py-2 text-xs font-bold disabled:opacity-50"
                      >
                        Apply Now
                      </button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* COLUMN 3: RIGHT SELECTED OPPORTUNITY DETAILS PANE (Desktop Sticky) */}
        <aside
          aria-label="Selected Opportunity Details"
          className="hidden rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 lg:sticky lg:top-32 lg:block lg:max-h-[calc(100vh-9rem)] lg:overflow-y-auto"
        >
          {activeSelectedJob ? (
            <OpportunityDetailsBody
              job={activeSelectedJob}
              onApply={onApply}
              onReportJob={onReportJob}
              onNavigateTab={onNavigateTab}
              onNotify={onNotify}
              compact
            />
          ) : (
            <div className="py-16 text-center text-xs text-[var(--text-secondary)]">
              Select an opportunity card to inspect match score, skill gap breakdown, and employer trust details.
            </div>
          )}
        </aside>
      </div>

      {/* Tablet / Mobile Detail Modal Fallback */}
      {mobileModalJob && (
        <JobDetailModal
          jobId={mobileModalJob.job_id}
          student={student}
          companies={companies}
          jobs={jobs}
          applications={applications}
          onClose={() => setMobileModalJobId(null)}
          onApply={onApply}
          onReportJob={onReportJob}
          onNavigateTab={onNavigateTab}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}
