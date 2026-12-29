import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Briefcase,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Compass,
  Filter,
  Flag,
  Globe,
  GraduationCap,
  Heart,
  IndianRupee,
  Layers,
  Mail,
  MapPin,
  Radar,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import LandingHome from './LandingHome';
import {
  PastelAboutUsPage,
  PastelCompaniesDirectoryPage,
  PastelExploreInternshipsPage,
  PastelExploreJobsPage,
} from './PastelPublicPages';
import {
  ApplicationStatusPill,
  CompanyVerificationBadge,
  EligibilityBadge,
  LocationChip,
  MatchRing,
  WorkModeBadge,
} from './Badges';
import { evaluateJobMatch, getDaysUntilExpiry, isJobExpired } from '../utils/matching';

function CompanyLogo({ company, size = 'md' }) {
  const cls = size === 'lg' ? 'h-14 w-14 text-base rounded-2xl' : 'h-11 w-11 text-xs rounded-xl';
  return (
    <div
      className={`flex shrink-0 items-center justify-center border border-[var(--border-color)] font-display font-extrabold shadow-xs ${cls} ${
        company?.logo_color || 'bg-[var(--bg-secondary)] text-[var(--accent-text)]'
      }`}
    >
      {company?.logo_initials || company?.name?.slice(0, 2).toUpperCase() || 'WN'}
    </div>
  );
}

function useEnriched(jobs, companies, applications, student) {
  const companyMap = useMemo(
    () => Object.fromEntries(companies.map((c) => [c.company_id, c])),
    [companies]
  );
  const appMap = useMemo(() => {
    const map = {};
    if (!student) return map;
    applications
      .filter((a) => a.student_id === student.student_id)
      .forEach((a) => {
        map[a.job_id] = a;
      });
    return map;
  }, [applications, student]);

  return useMemo(() => {
    return jobs
      .filter((j) => !j.is_archived)
      .map((job) => ({
        ...job,
        company: companyMap[job.company_id] || job.company_ui || null,
        evaluation: student ? evaluateJobMatch(student, job) : null,
        expired: isJobExpired(job.expiry_date),
        daysLeft: getDaysUntilExpiry(job.expiry_date),
        application: appMap[job.job_id],
      }));
  }, [jobs, companyMap, student, appMap]);
}

/* ============================================================================
 * 1. HOME PAGE
 * ========================================================================== */
export function HomePage(props) {
  return <LandingHome {...props} />;
}

/* Reusable Rich Card */
function OpportunityCard({ job, isSaved, onToggleSave, onOpen, onApply }) {
  const extraSkillCount = Math.max(0, (job.skills_required?.length || 0) - 3);
  return (
    <article
      onClick={() => onOpen(job)}
      className="neon-card card-interactive flex h-full cursor-pointer flex-col justify-between rounded-2xl p-5 sm:p-6"
    >
      <div className="space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <CompanyLogo company={job.company} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="status-accent rounded px-2 py-0.5 text-[10px] font-bold uppercase">
                  {job.is_internship ? 'Internship' : 'Full-Time'}
                </span>
                <WorkModeBadge mode={job.work_mode} />
                {job.is_unpaid && (
                  <span className="status-amber rounded px-2 py-0.5 text-[10px] font-bold uppercase">
                    Unpaid
                  </span>
                )}
              </div>
              <h3 className="mt-1.5 line-clamp-1 font-display text-base font-bold text-[var(--text-main)]">
                {job.title}
              </h3>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                <span className="truncate font-medium text-[var(--text-main)]">
                  {job.company?.name}
                </span>
                <CompanyVerificationBadge status={job.company?.verified_status} compact />
              </div>
            </div>
          </div>
          {job.evaluation && <MatchRing percentage={job.evaluation.matchPercentage} size={42} />}
        </div>

        <p className="line-clamp-2 min-h-[2.45rem] text-xs leading-relaxed text-[var(--text-secondary)]">
          {job.description}
        </p>

        {/* Structured Transparency / Criteria Strip */}
        <div className="grid grid-cols-3 gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-2.5 text-[11px]">
          <div className="min-w-0">
            <span className="block text-[10px] uppercase text-[var(--text-secondary)]">
              {job.is_internship ? 'Stipend' : 'Package'}
            </span>
            <span className="block truncate font-bold text-[var(--text-main)]">{job.stipend}</span>
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] uppercase text-[var(--text-secondary)]">
              {job.is_internship ? 'Duration' : 'Experience'}
            </span>
            <span className="block truncate font-semibold text-[var(--text-main)]">
              {job.is_internship ? job.duration : job.experience_level || '0–2 yrs'}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] uppercase text-[var(--text-secondary)]">
              {job.is_internship ? 'Mentorship' : 'Min CGPA'}
            </span>
            <span className="block truncate font-semibold text-[var(--text-main)]">
              {job.is_internship
                ? job.mentorship?.available
                  ? job.mentorship.mentor_role
                  : 'Onboarding'
                : `${job.eligibility_criteria?.min_cgpa ?? 6.0}+ · ${(job.eligibility_criteria?.eligible_batches || [2026])[0]}`}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {job.skills_required.slice(0, 3).map((sk) => (
            <span
              key={sk}
              className="rounded-md border border-[var(--border-color)] bg-[var(--bg-secondary)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-main)]"
            >
              {sk}
            </span>
          ))}
          {extraSkillCount > 0 && (
            <span className="px-1 text-[11px] font-semibold text-[var(--text-secondary)]">
              +{extraSkillCount} more
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 space-y-3 border-t border-[var(--border-color)] pt-3">
        <div className="flex items-center justify-between gap-2 text-xs">
          <LocationChip city={job.city} district={job.district} />
          <span
            className={`font-mono-num rounded px-2 py-0.5 text-[10px] font-bold ${
              job.expired ? 'status-red' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
            }`}
          >
            {job.expired ? `Expired ${job.expiry_date}` : `Due ${job.expiry_date}`}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(job.job_id);
            }}
            aria-label="Save opportunity"
            className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
              isSaved
                ? 'border-[var(--accent)] bg-[var(--accent-soft-bg)] text-[var(--accent-text)]'
                : 'border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-main)]'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpen(job);
            }}
            className="btn-secondary inline-flex h-9 flex-1 items-center justify-center rounded-xl text-xs font-semibold"
          >
            View Details
          </button>
          {job.application ? (
            <ApplicationStatusPill status={job.application.status} />
          ) : (
            <button
              type="button"
              disabled={job.expired}
              onClick={(e) => {
                e.stopPropagation();
                onApply(job);
              }}
              className="btn-accent btn-press inline-flex h-9 flex-1 items-center justify-center rounded-xl text-xs font-bold disabled:opacity-50"
            >
              {job.expired ? 'Expired' : 'Apply Now'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function CompactRowCard({ job, onOpen, onApply }) {
  return (
    <div
      onClick={() => onOpen(job)}
      className="neon-card card-interactive flex cursor-pointer items-center justify-between gap-3 rounded-2xl p-4"
    >
      <div className="flex min-w-0 items-center gap-3">
        <CompanyLogo company={job.company} />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate font-display text-sm font-bold text-[var(--text-main)]">
              {job.title}
            </h3>
            {job.is_unpaid && (
              <span className="status-amber rounded px-1.5 py-0.5 text-[10px] font-bold">Unpaid</span>
            )}
          </div>
          <p className="truncate text-xs text-[var(--text-secondary)]">
            {job.company?.name} · {job.stipend} · {job.city}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <WorkModeBadge mode={job.work_mode} />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onApply(job);
          }}
          className="btn-accent rounded-lg px-3 py-1.5 text-xs font-bold"
        >
          Apply
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. EXPLORE JOBS PAGE
 * ========================================================================== */
export function ExploreJobsPage(props) {
  return <PastelExploreJobsPage {...props} />;
}

/* ============================================================================
 * 3. EXPLORE INTERNSHIPS PAGE
 * ========================================================================== */
export function ExploreInternshipsPage(props) {
  return <PastelExploreInternshipsPage {...props} />;
}

/* ============================================================================
 * 4. COMPANIES DIRECTORY & 7. COMPANY PROFILE PAGE
 * ========================================================================== */
export function CompaniesDirectoryPage(props) {
  return <PastelCompaniesDirectoryPage {...props} />;
}

export function CompanyProfilePage({
  company,
  jobs,
  companies,
  applications,
  student,
  savedIds,
  onToggleSave,
  onBack,
  onOpenOpportunity,
  onApply,
}) {
  const enriched = useEnriched(jobs, companies, applications, student);
  if (!company) return null;
  const companyJobs = enriched.filter((j) => j.company_id === company.company_id && !j.expired);

  return (
    <div className="space-y-6 pb-10">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-text)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Companies
      </button>

      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-color)] pb-6">
          <div className="flex items-start gap-4">
            <CompanyLogo company={company} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-extrabold text-[var(--text-main)] sm:text-3xl">
                  {company.name}
                </h1>
                <CompanyVerificationBadge status={company.verified_status} />
                {company.iso_certified && (
                  <span className="status-emerald rounded-md px-2 py-0.5 text-[10px] font-bold">
                    ISO Certified
                  </span>
                )}
                {company.startuptn_registered && (
                  <span className="status-sky rounded-md px-2 py-0.5 text-[10px] font-bold">
                    StartupTN
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {company.industry} · {company.headquarters} · {company.company_size || 'Verified Employer'}
              </p>
              {(company.linkedin_url || company.website) && (
                <a
                  href={company.linkedin_url || company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-text)] hover:underline"
                >
                  <Globe className="h-3.5 w-3.5" /> {company.domain || company.linkedin_url || company.website}
                </a>
              )}
            </div>
          </div>
          <span className="status-accent rounded-xl px-4 py-2 text-xs font-bold">
            {companyJobs.length} Active Openings
          </span>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[var(--text-main)]">{company.description}</p>

        {company.trust_metrics && (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
              <p className="text-[11px] text-[var(--text-secondary)]">Response Rate</p>
              <p className="font-mono-num mt-1 font-display text-xl font-extrabold text-[var(--accent-text)]">
                {company.trust_metrics.response_rate}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
              <p className="text-[11px] text-[var(--text-secondary)]">Avg Review</p>
              <p className="font-mono-num mt-1 font-display text-xl font-extrabold text-[var(--text-main)]">
                {company.trust_metrics.avg_review_days}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
              <p className="text-[11px] text-[var(--text-secondary)]">Quarter Hires</p>
              <p className="font-mono-num mt-1 font-display text-xl font-extrabold text-[var(--text-main)]">
                {company.trust_metrics.hires_this_quarter}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
              <p className="text-[11px] text-[var(--text-secondary)]">DNS Audit</p>
              <p className="mt-1 font-display text-sm font-extrabold text-[var(--text-main)]">
                {company.trust_metrics.domain_dns_match ? '✓ Verified' : '⚠ Failed'}
              </p>
            </div>
          </div>
        )}
      </div>

      <h2 className="font-display text-xl font-extrabold text-[var(--text-main)]">
        Available Opportunities at {company.name}
      </h2>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {companyJobs.map((job) => (
          <OpportunityCard
            key={job.job_id}
            job={job}
            isSaved={savedIds.includes(job.job_id)}
            onToggleSave={onToggleSave}
            onOpen={onOpenOpportunity}
            onApply={onApply}
          />
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * 5 & 6. DEDICATED JOB DETAILS & INTERNSHIP DETAILS PAGE
 * ========================================================================== */
export function OpportunityDetailsPage({
  jobId,
  student,
  companies,
  jobs,
  applications,
  savedIds,
  onToggleSave,
  onApply,
  onReportJob,
  onOpenCompany,
  onBack,
  onNotify,
}) {
  const enriched = useEnriched(jobs, companies, applications, student);
  const job = enriched.find((j) => j.job_id === jobId);
  if (!job) return null;

  const isSaved = savedIds.includes(job.job_id);

  return (
    <div className="space-y-6 pb-10">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-text)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to {job.is_internship ? 'Internships' : 'Jobs'}
      </button>

      {job.expired && (
        <div className="status-red flex items-center gap-3 rounded-2xl px-5 py-3.5 text-xs font-semibold">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          This listing expired on {job.expiry_date}. Applications are automatically disabled by Expired Job Detection.
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        {/* Left: Complete Role Information */}
        <div className="glass-panel space-y-6 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-color)] pb-5">
            <div className="flex items-start gap-4">
              <CompanyLogo company={job.company} size="lg" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="status-accent rounded-md px-2.5 py-0.5 text-[11px] font-bold uppercase">
                    {job.is_internship ? 'Internship Details' : 'Job Details'}
                  </span>
                  {job.is_unpaid && (
                    <span className="status-amber rounded-md px-2.5 py-0.5 text-[11px] font-bold uppercase">
                      Unpaid Fellowship
                    </span>
                  )}
                  <WorkModeBadge mode={job.work_mode} />
                  <CompanyVerificationBadge status={job.company?.verified_status} />
                </div>
                <h1 className="mt-2 font-display text-2xl font-extrabold text-[var(--text-main)] sm:text-3xl">
                  {job.title}
                </h1>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
                  <button
                    type="button"
                    onClick={() => onOpenCompany(job.company_id)}
                    className="font-bold text-[var(--accent-text)] hover:underline"
                  >
                    {job.company?.name}
                  </button>
                  <LocationChip city={job.city} district={job.district} />
                  <span>{job.experience_level}</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggleSave(job.job_id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                isSaved
                  ? 'border-[var(--accent)] bg-[var(--accent-soft-bg)] text-[var(--accent-text)]'
                  : 'border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-main)]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" /> {isSaved ? 'Saved' : 'Save'}
            </button>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Overview
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-main)]">{job.description}</p>
          </div>

          {job.responsibilities?.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Key Responsibilities
              </h2>
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-[var(--text-main)]">
                {job.responsibilities.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}

          {job.requirements?.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Requirements
              </h2>
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-[var(--text-main)]">
                {job.requirements.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Transparency & Conditions */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 sm:grid-cols-3">
            <div>
              <p className="text-[10px] uppercase text-[var(--text-secondary)]">
                {job.is_internship ? 'Stipend / Status' : 'Compensation'}
              </p>
              <p className="mt-0.5 text-sm font-bold text-[var(--text-main)]">{job.stipend}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-[var(--text-secondary)]">Duration</p>
              <p className="mt-0.5 text-sm font-bold text-[var(--text-main)]">{job.duration}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-[var(--text-secondary)]">Mentorship</p>
              <p className="mt-0.5 text-sm font-bold text-[var(--text-main)]">
                {job.mentorship?.available ? job.mentorship.mentor_role : 'Standard Onboarding'}
              </p>
            </div>
          </div>
          {job.mentorship?.details && (
            <p className="text-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--text-main)]">Conditions &amp; Mentorship:</strong>{' '}
              {job.mentorship.details}
            </p>
          )}
        </div>

        {/* Right: Eligibility, Skill Gap, Company Info & Apply */}
        <aside className="space-y-5 lg:sticky lg:top-24">
          <div className="glass-panel space-y-4 rounded-3xl p-6">
            {job.evaluation ? (
              <>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase text-[var(--accent-text)]">
                      Eligibility &amp; Smart Match
                    </p>
                    <div className="mt-1">
                      <EligibilityBadge isEligible={job.evaluation.isEligible} />
                    </div>
                  </div>
                  <MatchRing percentage={job.evaluation.matchPercentage} size={56} />
                </div>

                <div className="space-y-1 text-xs text-[var(--text-secondary)]">
                  <p>
                    Min CGPA: <strong className="text-[var(--text-main)]">{job.eligibility_criteria.min_cgpa}</strong> ({job.evaluation.cgpaPassed ? 'Met' : 'Below threshold'})
                  </p>
                  <p>
                    Eligible Batches: <strong className="text-[var(--text-main)]">{job.eligibility_criteria.eligible_batches.join(', ')}</strong>
                  </p>
                  <p>
                    Degree: <strong className="text-[var(--text-main)]">{job.eligibility_criteria.degree}</strong>
                  </p>
                  <p>
                    Deadline: <strong className="text-[var(--text-main)]">{job.expiry_date}</strong> ({job.expired ? 'Expired' : `${job.daysLeft}d left`})
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 border-t border-[var(--border-color)] pt-3">
                  {job.evaluation.matchedSkills.map((s) => (
                    <span key={s} className="status-emerald rounded px-2 py-0.5 text-[11px] font-semibold">
                      ✓ {s}
                    </span>
                  ))}
                  {job.evaluation.missingSkills.map((s) => (
                    <span key={s} className="status-amber rounded px-2 py-0.5 text-[11px] font-semibold">
                      + {s}
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <div className="space-y-2 text-xs text-[var(--text-secondary)]">
                <p className="text-[11px] font-bold uppercase text-[var(--accent-text)]">
                  Eligibility Requirements
                </p>
                <p>
                  Min CGPA: <strong className="text-[var(--text-main)]">{job.eligibility_criteria?.min_cgpa ?? 0}</strong> · Batches:{' '}
                  <strong className="text-[var(--text-main)]">{(job.eligibility_criteria?.eligible_batches || []).join(', ') || 'All'}</strong>
                </p>
                <p>
                  Deadline: <strong className="text-[var(--text-main)]">{job.expiry_date || 'Open'}</strong> ({job.expired ? 'Expired' : `${job.daysLeft}d left`})
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(job.skills_required || []).map((s) => (
                    <span
                      key={s}
                      className="rounded border border-[var(--border-color)] bg-[var(--bg-secondary)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-main)]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {job.application ? (
              <div className="flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-3 text-xs font-semibold">
                <span>Application Status:</span>
                <ApplicationStatusPill status={job.application.status} />
              </div>
            ) : (
              <button
                type="button"
                disabled={job.expired}
                onClick={() => onApply(job)}
                className="btn-accent btn-press w-full rounded-xl py-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50"
              >
                {job.expired ? 'Application Closed (Expired)' : 'Apply Now'}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onReportJob(job.job_id);
                onNotify?.('Report submitted for admin trust moderation.');
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border-color)] py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-red-400 hover:text-red-400"
            >
              <Flag className="h-3.5 w-3.5" /> Report Suspicious Listing ({job.reported_count})
            </button>
          </div>

          {job.company && (
            <div className="space-y-3 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-[var(--text-secondary)]">
                  Company Trust Profile
                </span>
                <CompanyVerificationBadge status={job.company.verified_status} compact />
              </div>
              <h3 className="font-display text-base font-bold text-[var(--text-main)]">
                {job.company.name}
              </h3>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {job.company.description}
              </p>
              <button
                type="button"
                onClick={() => onOpenCompany(job.company_id)}
                className="text-xs font-bold text-[var(--accent-text)] hover:underline"
              >
                View Full Company Profile →
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

/* ============================================================================
 * 8. ABOUT US, CAREER TOOLS, 9. CONTACT US & LEGAL PAGES
 * ========================================================================== */
export function AboutUsPage(props) {
  return <PastelAboutUsPage {...props} />;
}

export function CareerToolsPage({ onNavigate, session }) {
  const bentoFeatures = [
    {
      icon: ShieldCheck,
      title: '1. Verified Opportunities + Company Trust Profile',
      tag: 'Trust & Safety',
      desc: 'Admin-audited corporate domains, DNS checks, and employer response metrics protect candidates from unverified or deposit-seeking postings.',
      target: 'companies',
      span: 'md:col-span-3',
      highlight: true,
      ring: 'border-emerald-400/45 bg-emerald-500/10 text-emerald-700',
    },
    {
      icon: Clock,
      title: '2. Expired Job Detection',
      tag: 'Auto-Guard',
      desc: 'Automatically flags past-deadline roles and disables submissions so you never apply to dead listings.',
      target: 'jobs',
      span: 'md:col-span-3',
      highlight: true,
      ring: 'border-rose-400/45 bg-rose-500/10 text-rose-700',
    },
    {
      icon: Target,
      title: '3. Eligibility Checker + Smart Matching',
      tag: '0–100% Scoring',
      desc: 'Compares your CGPA, batch year, and technical stack against role requirements before you spend time applying.',
      target: 'jobs',
      span: 'md:col-span-2',
      ring: 'border-sky-400/45 bg-sky-500/10 text-sky-700',
    },
    {
      icon: TrendingUp,
      title: '4. Real-Time Application Tracker',
      tag: '5 Live Stages',
      desc: 'Follow every application across Applied, Shortlisted, Interview, Offer, and Rejected.',
      target: session?.role === 'student' ? 'student-portal' : 'login',
      span: 'md:col-span-2',
      ring: 'border-violet-400/45 bg-violet-500/10 text-violet-700',
    },
    {
      icon: GraduationCap,
      title: '5. Internship Transparency',
      tag: 'Stipend Clarity',
      desc: 'Explicit Paid vs Unpaid fellowship badges, duration, work mode, and mentor details on every internship.',
      target: 'internships',
      span: 'md:col-span-2',
      ring: 'border-amber-400/45 bg-amber-500/10 text-amber-700',
    },
    {
      icon: Sparkles,
      title: '6. Skill Gap Analyzer + Resume Improvement',
      tag: 'Career Readiness',
      desc: 'Spot exact missing skills for target engineering roles and receive tailored resume keywords & profile recommendations.',
      target: session?.role === 'student' ? 'student-portal' : 'login',
      span: 'md:col-span-3',
      ring: 'border-fuchsia-400/45 bg-fuchsia-500/10 text-fuchsia-700',
    },
    {
      icon: Radar,
      title: '7. Local Opportunity Finder',
      tag: 'City & District Radar',
      desc: 'Discover verified nearby jobs and internships filtered by city, district, and hybrid/on-site work mode.',
      target: session?.role === 'student' ? 'student-portal' : 'jobs',
      span: 'md:col-span-3',
      ring: 'border-cyan-400/45 bg-cyan-500/10 text-cyan-700',
    },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Split Bento Header */}
      <section className="glass-panel flex flex-col justify-between gap-6 rounded-3xl p-6 sm:p-8 lg:flex-row lg:items-center">
        <div className="space-y-2">
          <span className="status-accent inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
            <Sparkles className="h-3.5 w-3.5" /> Built-In Intelligence
          </span>
          <h1 className="font-display text-3xl font-extrabold text-[var(--text-main)] sm:text-4xl">
            Explore <span className="text-gradient-brand">Tools</span>
          </h1>
          <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
            All seven transparency, trust-verification, and career-readiness tools integrated seamlessly into Thiran X.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate(session?.role ? `${session.role}-portal` : 'login')}
          className="btn-accent btn-press inline-flex shrink-0 items-center gap-2 self-start rounded-full px-6 py-3 text-xs font-bold lg:self-auto"
        >
          {session?.role ? `Open ${session.role} Portal` : 'Sign In to Use Tools'}{' '}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </section>

      {/* Asymmetric Bento Grid — 7 Tools */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-6">
        {bentoFeatures.map(({ icon: Icon, title, tag, desc, target, span, highlight, ring }) => (
          <div
            key={title}
            className={`card-interactive flex h-full flex-col justify-between rounded-3xl border p-6 backdrop-blur-[6px] transition-colors hover:border-[var(--accent)] hover:bg-white/14 ${span} ${
              highlight
                ? 'border-indigo-300/60 bg-white/6'
                : 'border-white/52 bg-transparent'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className={`flex h-11 w-11 items-center justify-center rounded-full border ${ring}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className="rounded-full border border-white/55 bg-transparent px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  {tag}
                </span>
              </div>
              <h2 className="mt-5 font-display text-lg font-bold text-[var(--text-main)]">{title}</h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">{desc}</p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate(target)}
              className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-text)] hover:underline"
            >
              Launch Tool <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactUsPage({ onSubmitContact }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    onSubmitContact({
      message_id: `msg-${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim() || 'General Inquiry',
      message: message.trim(),
    });
    setSent(true);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-10">
      <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 sm:p-8">
        <h1 className="font-display text-3xl font-extrabold text-[var(--text-main)]">
          Contact <span className="text-[var(--accent-text)]">Thiran X</span>
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Questions about company verification, student accounts, or recruiter onboarding? Reach our support desk.
        </p>
      </div>

      {sent && (
        <div className="status-emerald flex items-center gap-2 rounded-2xl px-4 py-3 text-xs font-semibold">
          <CheckCircle2 className="h-4 w-4" /> Your inquiry has been recorded. Our verification desk will respond shortly.
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)]">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2.5 text-sm text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)]">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2.5 text-sm text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)]">Subject</label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Company verification / Support inquiry"
            className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2.5 text-sm text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[var(--text-secondary)]">Message</label>
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2.5 text-sm text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="btn-accent btn-press inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold"
        >
          <Send className="h-4 w-4" /> Send Message
        </button>
      </form>
    </div>
  );
}

export function LegalPage({ type, onNavigate }) {
  const isPrivacy = type === 'privacy';

  const handleLink = (e, target) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(target);
    }
  };

  if (!isPrivacy) {
    return (
      <article className="mx-auto my-6 max-w-3xl space-y-6 rounded-3xl border border-white/55 bg-white/15 p-6 shadow-[0_14px_34px_-16px_rgba(79,70,229,0.16)] backdrop-blur-md sm:p-10">
        <header className="space-y-2 border-b border-indigo-200/60 pb-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#4F46E5]">
            Public Legal Notice
          </p>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
            Terms &amp; Conditions — Thiran X
          </h1>
          <p className="text-xs text-[#475569]">
            Last Updated: December 2026 · Applies to{' '}
            <a
              href="https://thiran-x-weld.vercel.app/"
              className="font-semibold text-[#4F46E5] hover:underline"
            >
              https://thiran-x-weld.vercel.app/
            </a>
          </p>
        </header>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            1. Acceptance of Terms
          </h2>
          <p className="text-sm leading-relaxed text-[#334155]">
            By accessing or using Thiran X (
            <a
              href="https://thiran-x-weld.vercel.app/"
              className="font-semibold text-[#4F46E5] hover:underline"
            >
              https://thiran-x-weld.vercel.app/
            </a>
            ), you agree to comply with these Terms &amp; Conditions. Public browsing is open to all
            visitors; signing in is required only to save profile skills, apply for listings, or
            post verified opportunities.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            2. Platform Role &amp; Opportunity Verification
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#334155]">
            <li>
              Thiran X aggregates and displays job and internship listings with automated
              verification indicators (such as ISO certification status, government/StartupTN
              registration, and official company profile checks) and automatically hides expired or
              flagged listings.
            </li>
            <li>
              Recruiters and organizations publishing listings on Thiran X must represent genuine
              corporate domains, provide accurate stipend or salary terms, honor posted deadlines,
              and never request deposits or fees from applicants.
            </li>
            <li>
              Listings flagged as misleading, expired, or non-compliant are hidden from the public
              feed and subject to removal under platform moderation.
            </li>
          </ul>
        </section>

        <section className="space-y-2 rounded-2xl border border-indigo-300/50 bg-white/20 p-4 sm:p-5">
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            3. Google APIs Compliance &amp; Data Use
          </h2>
          <p className="text-sm leading-relaxed text-[#334155]">
            Thiran X uses Google Sign-In strictly for secure user authentication and profile
            identification. Thiran X complies with the Google APIs Terms of Service and Google API
            Services User Data Policy, and does not generate, process, or facilitate non-consensual
            intimate imagery (NCII) or harmful AI content.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            4. Acceptable Use &amp; Account Security
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#334155]">
            <li>
              You agree not to submit fraudulent applications, impersonate another person or
              organization, scrape or disrupt platform services, or upload unlawful, abusive, or
              harmful content.
            </li>
            <li>
              You are responsible for safeguarding your account credentials and may enable optional
              two-factor authentication (TOTP) or revoke Google Sign-In access at any time from{' '}
              <a
                href="https://myaccount.google.com/permissions"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#4F46E5] hover:underline"
              >
                myaccount.google.com/permissions
              </a>
              .
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            5. Skill-Gap Matching &amp; Application Disclaimer
          </h2>
          <p className="text-sm leading-relaxed text-[#334155]">
            Skill-Gap Analysis, match percentages, and trust scores are provided as informational
            guidance to help students and job seekers discover relevant roles. Final hiring
            decisions, interview schedules, and employment offers are solely determined by the
            respective employers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            6. Technical Infrastructure &amp; Privacy
          </h2>
          <p className="text-sm leading-relaxed text-[#334155]">
            Thiran X is built with React, hosted over HTTPS on Vercel, and powered by Supabase
            (PostgreSQL and Auth) with Row-Level Security (RLS) policies. Your use of the platform
            is also governed by our{' '}
            <a
              href="/privacy"
              onClick={(e) => handleLink(e, 'privacy')}
              className="font-semibold text-[#4F46E5] hover:underline"
            >
              Privacy Policy
            </a>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            7. Contact &amp; Updates
          </h2>
          <p className="text-sm leading-relaxed text-[#334155]">
            We may update these Terms &amp; Conditions periodically to reflect platform improvements
            or compliance updates. For questions, listing reports, or account deletion requests,
            contact the Thiran X team at{' '}
            <a
              href="mailto:mohamedameer93616326@gmail.com"
              className="font-semibold text-[#4F46E5] hover:underline"
            >
              mohamedameer93616326@gmail.com
            </a>
            .
          </p>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-indigo-200/60 pt-4 text-xs text-[#475569]">
          <a
            href="/"
            onClick={(e) => handleLink(e, 'home')}
            className="font-semibold text-[#0F172A] hover:text-[#4F46E5] hover:underline"
          >
            ← Back to Thiran X Home
          </a>
          <a
            href="/privacy"
            onClick={(e) => handleLink(e, 'privacy')}
            className="font-bold text-[#4F46E5] hover:underline"
          >
            View Privacy Policy →
          </a>
        </footer>
      </article>
    );
  }

  return (
    <article className="mx-auto my-6 max-w-3xl space-y-6 rounded-3xl border border-white/55 bg-white/15 p-6 shadow-[0_14px_34px_-16px_rgba(79,70,229,0.16)] backdrop-blur-md sm:p-10">
      <header className="space-y-2 border-b border-indigo-200/60 pb-5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#4F46E5]">
          Public Legal Notice
        </p>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
          Privacy Policy — Thiran X
        </h1>
        <p className="text-xs text-[#475569]">
          Last Updated: December 2026 · Applies to{' '}
          <a
            href="https://thiran-x-weld.vercel.app/"
            className="font-semibold text-[#4F46E5] hover:underline"
          >
            https://thiran-x-weld.vercel.app/
          </a>
        </p>
      </header>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-[#0F172A]">
          1. Overview &amp; Platform Purpose
        </h2>
        <p className="text-sm leading-relaxed text-[#334155]">
          Thiran X (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;the Platform&rdquo;),
          accessible at{' '}
          <a
            href="https://thiran-x-weld.vercel.app/"
            className="font-semibold text-[#4F46E5] hover:underline"
          >
            https://thiran-x-weld.vercel.app/
          </a>
          , is a verified job and internship discovery portal connecting students and job seekers
          with verified employers. This Privacy Policy explains how we collect, use, store, and
          protect your personal data when you browse opportunities or sign in.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-[#0F172A]">
          2. Information We Collect
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#334155]">
          <li>
            <strong className="text-[#0F172A]">Public Browsing Data:</strong> Visitors can browse
            public job and internship listings, company verification details, and platform
            information without creating an account or providing personal data.
          </li>
          <li>
            <strong className="text-[#0F172A]">Google Account Authentication Data:</strong> When
            you choose to sign in using Google Sign-In, we receive basic profile information
            authorized by you—specifically your name, email address, and profile avatar—strictly for
            account creation, authentication, and session management.
          </li>
          <li>
            <strong className="text-[#0F172A]">Candidate Profile &amp; Application Data:</strong> If
            you complete your profile, check skill-gap eligibility, or apply to an opportunity, we
            store your selected skills, application records, and voluntary profile inputs in our
            secure database.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-[#0F172A]">
          3. How We Use Your Information
        </h2>
        <p className="text-sm leading-relaxed text-[#334155]">
          We use collected data strictly to:
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#334155]">
          <li>Authenticate your account securely via Google OAuth and Supabase Auth.</li>
          <li>Match your listed skills against opportunity requirements (Skill-Gap Analysis).</li>
          <li>Track and display your submitted job or internship applications.</li>
          <li>Maintain platform integrity, prevent fraudulent listings, and improve user experience.</li>
        </ul>
        <p className="text-sm font-medium leading-relaxed text-[#0F172A]">
          We do not sell, rent, or trade your personal information to third parties or advertisers.
        </p>
      </section>

      <section className="space-y-2 rounded-2xl border border-indigo-300/50 bg-white/20 p-4 sm:p-5">
        <h2 className="font-display text-lg font-bold text-[#0F172A]">
          4. Google API Services User Data Policy &amp; Compliance
        </h2>
        <p className="text-sm leading-relaxed text-[#334155]">
          Thiran X&rsquo;s use and transfer of information received from Google APIs adheres
          strictly to the Google API Services User Data Policy, including the Limited Use
          requirements, as well as the Google APIs Terms of Service:
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#334155]">
          <li>
            Google Sign-In data is used exclusively to authenticate users and display basic profile
            identity within Thiran X.
          </li>
          <li>
            Thiran X does not use Google APIs or user data for advertising, unauthorized data
            harvesting, or generating/processing non-consensual intimate imagery (NCII) or harmful
            AI content.
          </li>
        </ul>
        <p className="pt-1 text-sm leading-relaxed text-[#334155]">
          Thiran X uses Google Sign-In strictly for secure user authentication and profile
          identification. Thiran X complies with the Google APIs Terms of Service and Google API
          Services User Data Policy, and does not generate, process, or facilitate non-consensual
          intimate imagery (NCII) or harmful AI content.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-[#0F172A]">
          5. Data Storage &amp; Security
        </h2>
        <p className="text-sm leading-relaxed text-[#334155]">
          User authentication and application data are stored using Supabase (PostgreSQL) with
          Row-Level Security (RLS) policies and served over encrypted HTTPS connections via Vercel.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-[#0F172A]">
          6. Your Rights &amp; Data Deletion
        </h2>
        <p className="text-sm leading-relaxed text-[#334155]">
          You may view, update, or request deletion of your profile and application records at any
          time, or revoke Thiran X&rsquo;s access from your Google Account security settings (
          <a
            href="https://myaccount.google.com/permissions"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-[#4F46E5] hover:underline"
          >
            myaccount.google.com/permissions
          </a>
          ).
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-[#0F172A]">
          7. Contact Us
        </h2>
        <p className="text-sm leading-relaxed text-[#334155]">
          For privacy inquiries or data deletion requests, contact the Thiran X developer team via
          our official support email:{' '}
          <a
            href="mailto:mohamedameer93616326@gmail.com"
            className="font-semibold text-[#4F46E5] hover:underline"
          >
            mohamedameer93616326@gmail.com
          </a>
          .
        </p>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-indigo-200/60 pt-4 text-xs text-[#475569]">
        <a
          href="/"
          onClick={(e) => handleLink(e, 'home')}
          className="font-semibold text-[#0F172A] hover:text-[#4F46E5] hover:underline"
        >
          ← Back to Thiran X Home
        </a>
        <a
          href="/terms"
          onClick={(e) => handleLink(e, 'terms')}
          className="font-bold text-[#4F46E5] hover:underline"
        >
          View Terms &amp; Conditions →
        </a>
      </footer>
    </article>
  );
}
