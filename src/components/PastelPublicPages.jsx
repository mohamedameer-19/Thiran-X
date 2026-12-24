import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Bookmark,
  Briefcase,
  Building2,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Globe,
  GraduationCap,
  MapPin,
  Monitor,
  Radar,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import PastelBrandLogo from './PastelBrandLogo';
import {
  ApplicationStatusPill,
  CompanyVerificationBadge,
} from './Badges';
import { evaluateJobMatch, getDaysUntilExpiry, isJobExpired } from '../utils/matching';

function useEnrichedList(jobs, companies, applications, student) {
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
        company: companyMap[job.company_id],
        evaluation: student ? evaluateJobMatch(student, job) : null,
        expired: isJobExpired(job.expiry_date),
        daysLeft: getDaysUntilExpiry(job.expiry_date),
        application: appMap[job.job_id],
      }));
  }, [jobs, companyMap, student, appMap]);
}

function VerifiedPill({ status }) {
  if (status === 'verified') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-indigo-200/70 bg-transparent px-2.5 py-0.5 text-[10px] font-bold text-[#1D4ED8] ring-1 ring-inset ring-indigo-200/80">
        <Star className="h-2.5 w-2.5 fill-[#2563EB] text-[#2563EB]" /> Verified Company
      </span>
    );
  }
  return <CompanyVerificationBadge status={status} compact />;
}

const WORK_MODE_OPTIONS = [
  { id: 'Remote', label: 'Remote', icon: Monitor },
  { id: 'Hybrid', label: 'Hybrid', icon: Users },
  { id: 'On-site', label: 'On-site', icon: Building2 },
];

/* ============================================================================
 * EXPLORE JOBS PAGE — Exact Pastel Reference Design
 * ========================================================================== */
export function PastelExploreJobsPage({
  student,
  companies,
  categories,
  jobs,
  applications,
  savedIds,
  initialFilters,
  onToggleSave,
  onOpenOpportunity,
  onApply,
}) {
  const [query, setQuery] = useState(initialFilters?.query || '');
  const [locationFilter, setLocationFilter] = useState(initialFilters?.location || '');
  const [categoryFilter, setCategoryFilter] = useState(initialFilters?.category || 'all');
  const [workModeFilter, setWorkModeFilter] = useState(initialFilters?.workMode || 'all');
  const [experienceFilter, setExperienceFilter] = useState('all');
  const [eligibilityFilter, setEligibilityFilter] = useState('all');
  const [showAllJobs, setShowAllJobs] = useState(true);
  const listSectionRef = useRef(null);

  useEffect(() => {
    if (!initialFilters) return;
    setQuery(initialFilters.query || '');
    setLocationFilter(initialFilters.location || '');
    setCategoryFilter(initialFilters.category || 'all');
    setWorkModeFilter(initialFilters.workMode || 'all');
  }, [initialFilters]);

  const enriched = useEnrichedList(jobs, companies, applications, student);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const loc = locationFilter.trim().toLowerCase();
    const ordered = enriched
      .filter((j) => !j.is_internship)
      .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));

    return ordered.filter((j) => {
      if (categoryFilter !== 'all' && j.category !== categoryFilter) return false;
      if (workModeFilter !== 'all' && j.work_mode !== workModeFilter) return false;
      if (experienceFilter === 'fresher') {
        const exp = (j.experience_level || '').toLowerCase();
        if (!exp.includes('0') && !exp.includes('fresher') && !exp.includes('entry')) return false;
      } else if (experienceFilter === 'mid') {
        const exp = (j.experience_level || '').toLowerCase();
        if (!exp.includes('1') && !exp.includes('2') && !exp.includes('3') && !exp.includes('4')) return false;
      }
      if (eligibilityFilter === 'eligible' && j.evaluation && !j.evaluation.isEligible) return false;
      if (eligibilityFilter === 'verified' && j.company?.verified_status !== 'verified') return false;
      if (eligibilityFilter === 'active' && j.expired) return false;
      if (loc && !`${j.city} ${j.district}`.toLowerCase().includes(loc)) return false;
      if (q) {
        const hay = [
          j.title,
          j.description,
          j.company?.name,
          j.category,
          j.work_mode,
          j.city,
          ...(j.skills_required || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [enriched, query, locationFilter, categoryFilter, workModeFilter, experienceFilter, eligibilityFilter]);

  const activeJobs = filtered.filter((j) => !j.expired);
  const expiredJobs = filtered.filter((j) => j.expired);
  const displayedActive = showAllJobs ? activeJobs : activeJobs.slice(0, 4);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    listSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-8 pb-12">
      {/* HERO BANNER WITH OVERLAPPING SEARCH DOCK */}
      <section className="relative overflow-hidden rounded-[32px] border border-white/50 bg-transparent shadow-[0_22px_50px_-24px_rgba(79,70,229,0.28)]">
        {/* Ultra-HD 2K text-free 3D Portal Artwork */}
        <img
          src="/images/hd-jobs-scene.webp"
          alt="Job seeker walking toward futuristic opportunities portal"
          aria-hidden="true"
          loading="eager"
          decoding="sync"
          fetchpriority="high"
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-[72%_center] opacity-90 lg:object-right lg:opacity-100"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[85%] bg-gradient-to-r from-[#F4F0FD]/78 via-[#EEF0FE]/48 to-transparent lg:w-[42%] lg:from-[#F4F0FD]/30 lg:via-[#EEF0FE]/10"
        />

        {/* Crisp Live Transparent Glass Floating Cards (Desktop) */}
        <div className="pointer-events-none hidden lg:block">
          <div className="hero-float-a absolute top-[6%] right-[27%] z-10 flex items-center gap-2.5 rounded-2xl border border-white/55 bg-transparent px-3.5 py-2.5 shadow-[0_12px_26px_-14px_rgba(79,70,229,0.18)] backdrop-blur-[6px] -rotate-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#4F46E5] text-white">
              <Briefcase className="h-4 w-4" />
            </div>
            <div>
              <p className="font-display text-xs font-bold text-[#0F172A]">Software Engineer</p>
              <p className="text-[10px] font-medium text-[#475569]">Remote</p>
            </div>
          </div>

          <div className="hero-float-b absolute top-[12%] right-[3%] z-10 flex items-center gap-2.5 rounded-2xl border border-white/55 bg-transparent px-3.5 py-2.5 shadow-[0_12px_26px_-14px_rgba(79,70,229,0.18)] backdrop-blur-[6px] rotate-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#4F46E5] text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="font-display text-xs font-bold text-[#0F172A]">Product Designer</p>
              <p className="text-[10px] font-medium text-[#475569]">Hybrid</p>
            </div>
          </div>

          <div className="hero-float-a absolute top-[44%] right-[4%] z-10 flex items-center gap-2.5 rounded-2xl border border-white/55 bg-transparent px-3.5 py-2.5 shadow-[0_12px_26px_-14px_rgba(79,70,229,0.18)] backdrop-blur-[6px] -rotate-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#9333EA] to-[#2563EB] text-white">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div>
              <p className="font-display text-xs font-bold text-[#0F172A]">Data Analyst</p>
              <p className="text-[10px] font-medium text-[#475569]">On-site</p>
            </div>
          </div>

          <p className="font-script absolute top-[25%] right-[44%] z-10 -rotate-6 text-center text-xl font-bold leading-tight text-[#1E1B4B]/85">
            Your Dream Job
            <br />
            Is Closer Than You Think
          </p>
        </div>

        <div className="relative z-10 p-6 sm:p-8 lg:p-10">
          <div className="max-w-xl space-y-3.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/55 bg-transparent px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#334155] backdrop-blur-md shadow-xs">
              <Sparkles className="h-3 w-3 text-[#6D28D9]" /> JOBS
            </span>
            <h1 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-[#0F172A] sm:text-5xl">
              Find your next
              <br />
              <span className="font-brush bg-gradient-to-r from-[#C026D3] via-[#7C3AED] to-[#2563EB] bg-clip-text pr-2 font-normal text-transparent">
                career opportunity.
              </span>
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-[#475569] sm:text-[15px]">
              Discover amazing job opportunities from top companies. Build your future with the right career move.
            </p>
          </div>

          {/* INTEGRATED TRANSPARENT SEARCH & FILTER DOCK */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-7 max-w-4xl rounded-[26px] border border-white/50 bg-transparent p-4 shadow-[0_14px_34px_-14px_rgba(79,70,229,0.14)] sm:p-5"
          >
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.2fr_0.9fr_1.4fr_auto] lg:items-center">
              <label className="flex items-center gap-2.5 rounded-2xl border border-white/50 bg-transparent px-3.5 py-2.5 focus-within:border-[#7C3AED] focus-within:bg-white/18">
                <Search className="h-4 w-4 shrink-0 text-[#334155]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Job title, role or skills"
                  className="w-full bg-transparent text-xs font-medium text-[#0F172A] placeholder-[#475569] focus:outline-none sm:text-[13px]"
                />
              </label>

              <label className="flex items-center gap-2.5 rounded-2xl border border-white/50 bg-transparent px-3.5 py-2.5 focus-within:border-[#7C3AED] focus-within:bg-white/18">
                <MapPin className="h-4 w-4 shrink-0 text-[#6D28D9]" />
                <input
                  type="text"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  placeholder="All Locations"
                  className="w-full bg-transparent text-xs font-medium text-[#0F172A] placeholder-[#475569] focus:outline-none sm:text-[13px]"
                />
              </label>

              <div className="flex flex-wrap items-center gap-1.5">
                {WORK_MODE_OPTIONS.map(({ id, label, icon: Icon }) => {
                  const active = workModeFilter === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setWorkModeFilter((prev) => (prev === id ? 'all' : id))}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all ${
                        active
                          ? 'bg-gradient-to-r from-[#7C3AED] via-[#5B3DF5] to-[#2563EB] text-white shadow-sm'
                          : 'border border-white/55 bg-transparent text-[#334155] backdrop-blur-md hover:border-indigo-300 hover:bg-white/15'
                      }`}
                    >
                      <Icon className="h-3 w-3" /> {label}
                    </button>
                  );
                })}
              </div>

              <button
                type="submit"
                className="btn-press inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#0EA5E9] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_10px_22px_-6px_rgba(79,70,229,0.52)] hover:brightness-105 sm:text-[13px]"
              >
                Search Jobs <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Bottom Filter Row */}
            <div className="mt-3.5 grid grid-cols-1 gap-3 border-t border-indigo-100/80 pt-3.5 sm:grid-cols-3">
              <div>
                <span className="mb-1 block text-[11px] font-semibold text-[#475569]">
                  Job Category
                </span>
                <div className="relative">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-white/50 bg-transparent px-3 py-2 pr-8 text-xs font-medium text-[#0F172A] focus:border-[#7C3AED] focus:bg-white/18 focus:outline-none"
                  >
                    <option value="all">All Categories</option>
                    {categories.map((c) => (
                      <option key={c.category_id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              <div>
                <span className="mb-1 block text-[11px] font-semibold text-[#475569]">
                  Experience Level
                </span>
                <div className="relative">
                  <select
                    value={experienceFilter}
                    onChange={(e) => setExperienceFilter(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-white/50 bg-transparent px-3 py-2 pr-8 text-xs font-medium text-[#0F172A] focus:border-[#7C3AED] focus:bg-white/18 focus:outline-none"
                  >
                    <option value="all">All Levels</option>
                    <option value="fresher">Fresher / Entry (0–2 yrs)</option>
                    <option value="mid">Experienced (1–5 yrs)</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              <div>
                <span className="mb-1 block text-[11px] font-semibold text-[#475569]">
                  Eligibility
                </span>
                <div className="relative">
                  <select
                    value={eligibilityFilter}
                    onChange={(e) => setEligibilityFilter(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-white/50 bg-transparent px-3 py-2 pr-8 text-xs font-medium text-[#0F172A] focus:border-[#7C3AED] focus:bg-white/18 focus:outline-none"
                  >
                    <option value="all">All Eligibility</option>
                    <option value="verified">Verified Companies Only</option>
                    <option value="active">Active (Hide Expired)</option>
                    {student && <option value="eligible">Eligible for My Profile</option>}
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* FEATURED & ACTIVE JOBS 4-COLUMN GRID */}
      <section ref={listSectionRef} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="inline-flex items-center gap-2 font-display text-xl font-extrabold text-[#0F172A] sm:text-2xl">
            <Star className="h-5 w-5 fill-[#C026D3] text-[#C026D3]" />
            Featured Job Opportunities
            <span className="rounded-full border border-indigo-300/60 bg-transparent px-2.5 py-0.5 text-xs font-bold text-indigo-700">
              {activeJobs.length}
            </span>
          </h2>
          <button
            type="button"
            onClick={() => setShowAllJobs((prev) => !prev)}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            {showAllJobs ? 'Show top 4' : 'View all jobs'} <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {displayedActive.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-indigo-300/60 bg-transparent p-10 text-center backdrop-blur-xl">
            <p className="font-display text-base font-bold text-[#0F172A]">
              No matching active jobs found
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              Try resetting location, category, or work mode filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setLocationFilter('');
                setCategoryFilter('all');
                setWorkModeFilter('all');
                setExperienceFilter('all');
                setEligibilityFilter('all');
              }}
              className="btn-accent mt-4 rounded-full px-5 py-2 text-xs font-semibold text-white"
            >
              Reset all filters
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {displayedActive.map((job) => {
              const isSaved = savedIds.includes(job.job_id);
              return (
                <article
                  key={job.job_id}
                  onClick={() => onOpenOpportunity(job)}
                  className="card-interactive flex h-full cursor-pointer flex-col justify-between rounded-2xl border border-white/50 bg-transparent p-5 shadow-[0_10px_24px_-16px_rgba(79,70,229,0.12)] backdrop-blur-[4px] hover:bg-white/14"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <PastelBrandLogo company={job.company} size="sm" />
                        <span className="truncate text-sm font-bold text-[#0F172A]">
                          {job.company?.name}
                        </span>
                      </div>
                      <VerifiedPill status={job.company?.verified_status} />
                    </div>

                    <div>
                      <h3 className="line-clamp-1 font-display text-base font-extrabold text-[#0F172A]">
                        {job.title}
                      </h3>
                      <p className="text-xs font-medium text-[#64748B]">{job.company?.name}</p>
                    </div>

                    <p className="flex items-center gap-1.5 text-xs font-medium text-[#475569]">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#6366F1]" />
                      <span className="truncate">{job.city}</span>
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {(job.skills_required || []).slice(0, 3).map((sk) => (
                        <span
                          key={sk}
                          className="rounded-lg border border-indigo-200/60 bg-transparent px-2 py-0.5 text-[11px] font-medium text-[#3730A3]"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-3">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#475569]">
                      <span className="truncate">
                        {job.work_mode} · <strong className="text-[#0F172A]">{job.experience_level || '0–2 yrs exp'}</strong>
                      </span>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {student && job.evaluation && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              job.evaluation.isEligible ? 'status-emerald' : 'status-amber'
                            }`}
                          >
                            {job.evaluation.matchPercentage}%
                          </span>
                        )}
                        <ArrowRight className="h-4 w-4 text-[#4F46E5]" />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSave(job.job_id);
                        }}
                        aria-label="Save job"
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                          isSaved
                            ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                            : 'border-white/55 bg-transparent text-slate-600 backdrop-blur-md hover:border-indigo-300 hover:bg-white/15'
                        }`}
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                      </button>
                      {job.application ? (
                        <ApplicationStatusPill status={job.application.status} />
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onApply(job);
                          }}
                          className="btn-accent flex-1 rounded-lg py-1.5 text-[11px] font-bold text-white"
                        >
                          Apply Now
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Expired Job Detection Archive (Preserved Feature #2) */}
      {expiredJobs.length > 0 && eligibilityFilter !== 'active' && (
        <section className="space-y-3 rounded-3xl border border-rose-300/60 bg-transparent p-5 backdrop-blur-xl sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-2 font-display text-sm font-bold text-rose-700">
              <CalendarClock className="h-4 w-4" /> Expired Listings Detected ({expiredJobs.length})
            </h3>
            <span className="rounded-full border border-rose-300/60 bg-transparent px-3 py-0.5 text-[11px] font-semibold text-rose-700">
              Applications blocked automatically
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {expiredJobs.map((job) => (
              <div
                key={job.job_id}
                onClick={() => onOpenOpportunity(job)}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-rose-200/55 bg-transparent p-4"
              >
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold text-[#0F172A]">
                    {job.title}
                  </p>
                  <p className="text-xs text-[#64748B]">
                    {job.company?.name} · Closed {job.expiry_date}
                  </p>
                </div>
                <span className="status-red shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold">
                  Expired
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/* ============================================================================
 * EXPLORE INTERNSHIPS PAGE — Exact Pastel Reference Design
 * ========================================================================== */
export function PastelExploreInternshipsPage({
  fullBleed = false,
  student,
  companies,
  categories = [],
  jobs,
  applications,
  savedIds,
  initialFilters,
  onToggleSave,
  onOpenOpportunity,
  onApply,
}) {
  const [query, setQuery] = useState(initialFilters?.query || '');
  const [locationFilter, setLocationFilter] = useState(initialFilters?.location || '');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [durationFilter, setDurationFilter] = useState('all');
  const [stipendFilter, setStipendFilter] = useState('all');
  const [workMode, setWorkMode] = useState(
    initialFilters?.workMode && initialFilters.workMode !== 'all'
      ? initialFilters.workMode
      : 'all'
  );
  const [workModeFilterActive, setWorkModeFilterActive] = useState(
    Boolean(initialFilters?.workMode && initialFilters.workMode !== 'all')
  );
  const [showAll, setShowAll] = useState(false);
  const listSectionRef = useRef(null);

  useEffect(() => {
    if (!initialFilters) return;
    setQuery(initialFilters.query || '');
    setLocationFilter(initialFilters.location || '');
    if (initialFilters.workMode && initialFilters.workMode !== 'all') {
      setWorkMode(initialFilters.workMode);
      setWorkModeFilterActive(true);
    }
  }, [initialFilters]);

  const enriched = useEnrichedList(jobs, companies, applications, student);

  const internships = useMemo(() => {
    const priority = { 'comp-google': 1, 'comp-microsoft': 2, 'comp-amazon': 3, 'comp-tcs': 4 };
    const q = query.trim().toLowerCase();
    const loc = locationFilter.trim().toLowerCase();
    return enriched
      .filter((j) => j.is_internship)
      .sort((a, b) => {
        const pDiff = (priority[a.company?.company_id] || 99) - (priority[b.company?.company_id] || 99);
        if (pDiff !== 0) return pDiff;
        return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      })
      .filter((j) => {
        if (workModeFilterActive && workMode !== 'all' && j.work_mode !== workMode) return false;
        if (categoryFilter !== 'all' && j.category !== categoryFilter) return false;
        if (durationFilter !== 'all' && !(j.duration || '').toLowerCase().includes(durationFilter.toLowerCase())) return false;
        if (stipendFilter === 'paid' && j.is_unpaid) return false;
        if (stipendFilter === 'unpaid' && !j.is_unpaid) return false;
        if (loc && !`${j.city} ${j.district}`.toLowerCase().includes(loc)) return false;
        if (q) {
          const hay = [
            j.title,
            j.company?.name,
            j.city,
            j.work_mode,
            j.category,
            ...(j.skills_required || []),
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [enriched, query, locationFilter, categoryFilter, durationFilter, stipendFilter, workMode, workModeFilterActive]);

  const activeInternships = internships.filter((j) => !j.expired);
  const expiredInternships = internships.filter((j) => j.expired);
  const displayed = showAll ? activeInternships : activeInternships.slice(0, 4);

  return (
    <div className="space-y-8 pb-12">
      {/* HERO BANNER — Unified Jobs Tab Theme */}
      <section className="relative overflow-hidden rounded-[32px] border border-white/50 bg-transparent shadow-[0_22px_50px_-24px_rgba(79,70,229,0.28)] lg:min-h-[460px]">
        {/* Crisp native HD text-free 3D girl illustration */}
        <img
          src="/images/hd-internships-girl-scene.jpg"
          alt="Young woman with ponytail and X backpack walking up crystal stairs toward internship portal"
          aria-hidden="true"
          loading="eager"
          decoding="sync"
          fetchpriority="high"
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-[72%_34%] opacity-90 lg:opacity-100"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[88%] bg-gradient-to-r from-[#F4F0FD]/82 via-[#EEF0FE]/52 to-transparent lg:w-[46%] lg:from-[#F4F0FD]/38 lg:via-[#EEF0FE]/14"
        />

        <div className="relative z-10 p-6 sm:p-8 lg:p-10">
        {/* Crisp Live Transparent Glass Floating Cards */}
        <div className="pointer-events-none hidden lg:block">
          <div className="hero-float-a absolute top-[5%] right-[25%] z-10 flex items-center gap-2.5 rounded-2xl border border-white/55 bg-transparent px-3.5 py-2 shadow-[0_12px_26px_-14px_rgba(79,70,229,0.18)] backdrop-blur-[6px] rotate-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#4F46E5] text-white">
              <Globe className="h-4 w-4" />
            </div>
            <div>
              <p className="font-display text-xs font-bold text-[#0F172A]">Software Engineering Intern</p>
              <p className="text-[10px] font-medium text-[#475569]">Remote</p>
            </div>
          </div>

          <div className="hero-float-b absolute top-[16%] right-[1.5%] z-10 flex items-center gap-2.5 rounded-2xl border border-white/55 bg-transparent px-3.5 py-2 shadow-[0_12px_26px_-14px_rgba(79,70,229,0.18)] backdrop-blur-[6px] -rotate-6">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#0EA5E9] to-[#4F46E5] text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="font-display text-xs font-bold text-[#0F172A]">Product Design Intern</p>
              <p className="text-[10px] font-medium text-[#475569]">Hybrid</p>
            </div>
          </div>

          <div className="hero-float-a absolute top-[41%] right-[1.5%] z-10 flex items-center gap-2.5 rounded-2xl border border-white/55 bg-transparent px-3.5 py-2 shadow-[0_12px_26px_-14px_rgba(79,70,229,0.18)] backdrop-blur-[6px] rotate-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#9333EA] to-[#2563EB] text-white">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div>
              <p className="font-display text-xs font-bold text-[#0F172A]">Data Science Intern</p>
              <p className="text-[10px] font-medium text-[#475569]">On-site</p>
            </div>
          </div>

          <p className="font-script absolute top-[29%] right-[43%] z-10 -rotate-6 text-center text-xl font-bold leading-tight text-[#1E1B4B]/85">
            ✦ Your Internship
            <br />
            Journey Starts Here
          </p>
        </div>

        <div className="relative z-10">
          <div className="max-w-xl space-y-3.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/55 bg-transparent px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#334155] backdrop-blur-md shadow-xs">
              <Sparkles className="h-3 w-3 text-[#6D28D9]" /> INTERNSHIPS
            </span>
            <h1 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-[#0F172A] sm:text-5xl">
              Gain real experience.
              <br />
              <span className="font-brush bg-gradient-to-r from-[#C026D3] via-[#7C3AED] to-[#2563EB] bg-clip-text pr-2 font-normal text-transparent">
                Build your tomorrow.
              </span>
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-[#475569] sm:text-[15px]">
              Explore internships from top companies and gain hands-on experience, mentorship and industry exposure.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setWorkModeFilterActive(workMode !== 'all');
              listSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="mt-7 max-w-4xl rounded-[26px] border border-white/50 bg-transparent p-4 shadow-[0_14px_34px_-14px_rgba(79,70,229,0.14)] sm:p-5"
          >
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.55fr_0.82fr_auto_auto] lg:items-center">
              <label className="flex items-center gap-2.5 rounded-2xl border border-white/50 bg-transparent px-3.5 py-2.5 focus-within:border-[#7C3AED] focus-within:bg-white/18">
                <Search className="h-4 w-4 shrink-0 text-[#334155]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Internship title, role, skills or company"
                  className="w-full bg-transparent text-xs font-medium text-[#0F172A] placeholder-[#475569] focus:outline-none sm:text-[13px]"
                />
              </label>

              <label className="flex items-center gap-2.5 rounded-2xl border border-white/50 bg-transparent px-3.5 py-2.5 focus-within:border-[#7C3AED] focus-within:bg-white/18">
                <MapPin className="h-4 w-4 shrink-0 text-[#6D28D9]" />
                <input
                  type="text"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  placeholder="All Locations"
                  className="w-full bg-transparent text-xs font-medium text-[#0F172A] placeholder-[#475569] focus:outline-none sm:text-[13px]"
                />
              </label>

              <div className="flex flex-wrap items-center gap-1.5 lg:flex-nowrap">
                {WORK_MODE_OPTIONS.map(({ id, label, icon: Icon }) => {
                  const active = workMode === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        if (workModeFilterActive && workMode === id) {
                          setWorkMode('all');
                          setWorkModeFilterActive(false);
                        } else {
                          setWorkMode(id);
                          setWorkModeFilterActive(true);
                        }
                      }}
                      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all ${
                        active
                          ? 'bg-gradient-to-r from-[#7C3AED] via-[#5B3DF5] to-[#2563EB] text-white shadow-sm'
                          : 'border border-white/55 bg-transparent text-[#334155] backdrop-blur-md hover:border-indigo-300 hover:bg-white/15'
                      }`}
                    >
                      <Icon className="h-3 w-3" /> {label}
                    </button>
                  );
                })}
              </div>

              <button
                type="submit"
                className="btn-press inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#0EA5E9] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_10px_22px_-6px_rgba(79,70,229,0.52)] hover:brightness-105 sm:text-[13px]"
              >
                Search Internships <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-3.5 grid grid-cols-1 gap-3 border-t border-indigo-100/80 pt-3.5 sm:grid-cols-3">
              <div>
                <span className="mb-1 block text-[11px] font-semibold text-[#475569]">Category</span>
                <div className="relative">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-white/50 bg-transparent px-3 py-2 pr-8 text-xs font-medium text-[#0F172A] focus:border-[#7C3AED] focus:bg-white/18 focus:outline-none"
                  >
                    <option value="all">All Categories</option>
                    {categories.map((c) => (
                      <option key={c.category_id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              <div>
                <span className="mb-1 block text-[11px] font-semibold text-[#475569]">Duration</span>
                <div className="relative">
                  <select
                    value={durationFilter}
                    onChange={(e) => setDurationFilter(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-white/50 bg-transparent px-3 py-2 pr-8 text-xs font-medium text-[#0F172A] focus:border-[#7C3AED] focus:bg-white/18 focus:outline-none"
                  >
                    <option value="all">Any Duration</option>
                    <option value="8 weeks">8 weeks</option>
                    <option value="10 weeks">10 weeks</option>
                    <option value="12 weeks">12 weeks</option>
                    <option value="Months">2–6 Months</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              <div>
                <span className="mb-1 block text-[11px] font-semibold text-[#475569]">Stipend</span>
                <div className="relative">
                  <select
                    value={stipendFilter}
                    onChange={(e) => setStipendFilter(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-white/50 bg-transparent px-3 py-2 pr-8 text-xs font-medium text-[#0F172A] focus:border-[#7C3AED] focus:bg-white/18 focus:outline-none"
                  >
                    <option value="all">Any Stipend</option>
                    <option value="paid">Paid Stipend</option>
                    <option value="unpaid">Unpaid Fellowships</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
            </div>
          </form>
        </div>
        </div>
      </section>

      {/* POPULAR INTERNSHIP OPPORTUNITIES GRID */}
      <section ref={listSectionRef} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="inline-flex items-center gap-2 font-display text-xl font-extrabold text-[#0F172A] sm:text-2xl">
            <Star className="h-5 w-5 fill-[#C026D3] text-[#C026D3]" />
            Popular Internship Opportunities
          </h2>
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            {showAll ? 'Show top 4' : 'View all internships'} <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {displayed.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-indigo-300/60 bg-transparent p-10 text-center backdrop-blur-xl">
            <p className="font-display text-base font-bold text-[#0F172A]">
              No matching internships found
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              Try resetting search, duration, stipend, or work mode filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setLocationFilter('');
                setCategoryFilter('all');
                setDurationFilter('all');
                setStipendFilter('all');
                setWorkMode('all');
                setWorkModeFilterActive(false);
              }}
              className="btn-accent mt-4 rounded-full px-5 py-2 text-xs font-semibold text-white"
            >
              Reset all filters
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {displayed.map((intern) => (
            <article
              key={intern.job_id}
              onClick={() => onOpenOpportunity(intern)}
              className="card-interactive flex h-full cursor-pointer flex-col justify-between rounded-2xl border border-white/50 bg-transparent p-5 shadow-[0_10px_24px_-16px_rgba(79,70,229,0.12)] backdrop-blur-[4px] hover:bg-white/14"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <PastelBrandLogo company={intern.company} size="sm" />
                    <span className="truncate text-sm font-bold text-[#0F172A]">
                      {intern.company?.name}
                    </span>
                  </div>
                  <VerifiedPill status={intern.company?.verified_status} />
                </div>

                <div>
                  <h3 className="line-clamp-1 font-display text-base font-extrabold text-[#0F172A]">
                    {intern.title}
                  </h3>
                  <p className="text-xs font-medium text-[#64748B]">{intern.company?.name}</p>
                </div>

                <p className="flex items-center gap-1.5 text-xs font-medium text-[#475569]">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#6366F1]" />
                  <span className="truncate">{intern.city}</span>
                </p>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                      intern.is_unpaid ? 'status-amber' : 'status-emerald'
                    }`}
                  >
                    {intern.is_unpaid ? 'Unpaid' : 'Paid'}
                  </span>
                  {intern.mentorship?.available && (
                    <span className="status-sky rounded-md px-2 py-0.5 text-[10px] font-bold">
                      Mentored
                    </span>
                  )}
                  {student && intern.evaluation && (
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        intern.evaluation.isEligible ? 'status-emerald' : 'status-amber'
                      }`}
                    >
                      {intern.evaluation.matchPercentage}% match
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(intern.skills_required || []).slice(0, 3).map((sk) => (
                    <span
                      key={sk}
                      className="rounded-lg border border-indigo-200/60 bg-transparent px-2 py-0.5 text-[11px] font-medium text-[#3730A3]"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-[#475569]">
                <span className="truncate">
                  <strong className="text-[#0F172A]">{intern.stipend}</strong> · {intern.duration}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#4F46E5]" />
              </div>
            </article>
          ))}
        </div>
        )}
      </section>

      {/* Expired Internships Archive (Feature #2) */}
      {expiredInternships.length > 0 && (
        <section className="space-y-3 rounded-3xl border border-rose-300/60 bg-transparent p-5 backdrop-blur-xl sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-2 font-display text-sm font-bold text-rose-700">
              <CalendarClock className="h-4 w-4" /> Expired Internships Detected ({expiredInternships.length})
            </h3>
            <span className="rounded-full border border-rose-300/60 bg-transparent px-3 py-0.5 text-[11px] font-semibold text-rose-700">
              Applications blocked automatically
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {expiredInternships.map((intern) => (
              <div
                key={intern.job_id}
                onClick={() => onOpenOpportunity(intern)}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-rose-200/55 bg-transparent p-4"
              >
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold text-[#0F172A]">
                    {intern.title}
                  </p>
                  <p className="text-xs text-[#64748B]">
                    {intern.company?.name} · Closed {intern.expiry_date}
                  </p>
                </div>
                <span className="status-red shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold">
                  Expired
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* POPULAR INTERNSHIP SKILLS STRIP */}
      <section className="space-y-3 rounded-[28px] border border-white/50 bg-transparent p-5 shadow-[0_10px_24px_-16px_rgba(79,70,229,0.12)] backdrop-blur-[4px] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base font-extrabold text-[#0F172A]">
            Explore by Popular Skills
          </h3>
          <span className="text-xs font-medium text-[#64748B]">Click a skill to filter opportunities</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {['React', 'Python', 'Figma', 'SQL', 'Machine Learning', 'JavaScript', 'UI/UX', 'Excel', 'Git', 'Data Analysis'].map((skill) => (
            <button
              key={skill}
              type="button"
              onClick={() => {
                setQuery(skill);
                setShowAll(true);
                listSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="rounded-full border border-white/55 bg-transparent px-3.5 py-1.5 text-xs font-semibold text-[#334155] backdrop-blur-md transition-all hover:border-indigo-300 hover:bg-white/15 hover:text-indigo-700"
            >
              {skill}
            </button>
          ))}
        </div>
      </section>

      {/* INTERNSHIP TRANSPARENCY HIGHLIGHTS */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h3 className="font-display text-xl font-extrabold text-[#0F172A] sm:text-2xl">
            Internship Transparency Promise
          </h3>
          <p className="text-xs text-[#64748B] sm:text-sm">
            Every internship on THIRAN X discloses essential details upfront before you apply.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              icon: Award,
              title: 'Upfront Stipend Disclosure',
              desc: 'Know the exact monthly stipend or unpaid fellowship status before spending time applying.',
            },
            {
              icon: CalendarClock,
              title: 'Clear Duration & Timeline',
              desc: 'Verify start timelines, 8–12 week or multi-month duration, and active application deadlines.',
            },
            {
              icon: GraduationCap,
              title: '1:1 Dedicated Mentorship',
              desc: 'See whether structured mentorship, weekly code reviews, and learning roadmaps are included.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-white/50 bg-transparent p-5 shadow-[0_10px_24px_-16px_rgba(79,70,229,0.12)] backdrop-blur-[4px]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED]/15 to-[#0EA5E9]/15 text-[#4F46E5]">
                <Icon className="h-5 w-5" />
              </div>
              <h4 className="mt-3 font-display text-base font-extrabold text-[#0F172A]">{title}</h4>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW INTERNSHIPS WORK */}
      <section className="rounded-[28px] border border-white/50 bg-transparent p-6 shadow-[0_12px_28px_-18px_rgba(79,70,229,0.14)] backdrop-blur-[4px] sm:p-8">
        <h3 className="font-display text-lg font-extrabold text-[#0F172A] sm:text-xl">
          How to Land Your Next Internship
        </h3>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { step: '01', title: 'Discover Verified Roles', desc: 'Filter internships by category, duration, stipend, and work mode.' },
            { step: '02', title: 'Check Smart Match', desc: 'Compare your CGPA, batch, and skills directly against listing criteria.' },
            { step: '03', title: 'Apply Confidently', desc: 'Review mentorship details and deadlines so you never apply to expired roles.' },
            { step: '04', title: 'Track Every Stage', desc: 'Follow your status from Applied through Shortlisted, Interview, and Offer.' },
          ].map((item) => (
            <div key={item.step} className="rounded-2xl border border-white/50 bg-transparent p-4">
              <span className="font-display text-xs font-extrabold text-[#7C3AED]">{item.step}</span>
              <h4 className="mt-1 font-display text-sm font-bold text-[#0F172A]">{item.title}</h4>
              <p className="mt-1 text-xs leading-relaxed text-[#475569]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ============================================================================
 * COMPANIES DIRECTORY PAGE — Exact Pastel Reference Design
 * ========================================================================== */
export function PastelCompaniesDirectoryPage({ companies, jobs, onOpenCompany }) {
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [workMode, setWorkMode] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [industryFilter, setIndustryFilter] = useState('all');
  const [sizeFilter, setSizeFilter] = useState('all');
  const [trust, setTrust] = useState('all');
  const [showAll, setShowAll] = useState(true);
  const gridRef = useRef(null);

  const ordered = useMemo(() => {
    const priority = { 'comp-google': 1, 'comp-microsoft': 2, 'comp-amazon': 3, 'comp-tcs': 4 };
    return [...companies].sort((a, b) => (priority[a.company_id] || 99) - (priority[b.company_id] || 99));
  }, [companies]);

  const locationOptions = useMemo(() => {
    const set = new Set();
    companies.forEach((c) => {
      if (c.headquarters) set.add(c.headquarters);
    });
    jobs.forEach((j) => {
      if (j.city) set.add(j.city);
    });
    return [...set].sort();
  }, [companies, jobs]);

  const categoryOptions = useMemo(() => {
    const set = new Set();
    jobs.forEach((j) => {
      if (j.category) set.add(j.category);
    });
    return [...set].sort();
  }, [jobs]);

  const industryOptions = useMemo(() => {
    const set = new Set();
    companies.forEach((c) => {
      const first = (c.industry || '').split('·')[0].trim();
      if (first) set.add(first);
    });
    return [...set].sort();
  }, [companies]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ordered.filter((c) => {
      if (trust !== 'all' && c.verified_status !== trust) return false;
      const compJobs = jobs.filter((j) => j.company_id === c.company_id && !j.is_archived && !isJobExpired(j.expiry_date));
      if (q) {
        const hay = [c.name, c.industry, c.headquarters, ...compJobs.map((j) => j.title)].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (locationFilter !== 'all') {
        const locLow = locationFilter.toLowerCase();
        const matchesHq = (c.headquarters || '').toLowerCase().includes(locLow);
        const matchesJobCity = compJobs.some((j) => (j.city || '').toLowerCase().includes(locLow));
        if (!matchesHq && !matchesJobCity) return false;
      }
      if (workMode !== 'all') {
        if (!compJobs.some((j) => j.work_mode === workMode)) return false;
      }
      if (categoryFilter !== 'all') {
        if (!compJobs.some((j) => j.category === categoryFilter)) return false;
      }
      if (industryFilter !== 'all') {
        const first = (c.industry || '').split('·')[0].trim();
        if (first !== industryFilter) return false;
      }
      if (sizeFilter !== 'all') {
        const nums = String(c.company_size || '')
          .replace(/,/g, '')
          .match(/\d+/g)
          ?.map((n) => parseInt(n, 10)) || [];
        const minNum = nums[0] || 0;
        const maxNum = nums[1] || nums[0] || 0;
        if (!minNum && !maxNum) return false;
        if (sizeFilter === 'startup' && maxNum > 100) return false;
        if (sizeFilter === 'mid' && !(maxNum > 100 && minNum < 1000)) return false;
        if (sizeFilter === 'enterprise' && minNum < 1000) return false;
      }
      return true;
    });
  }, [ordered, jobs, search, trust, locationFilter, workMode, categoryFilter, industryFilter, sizeFilter]);

  const displayed = showAll ? filtered : filtered.slice(0, 4);

  return (
    <div className="space-y-8 pb-12">
      {/* HERO BANNER — Unified Jobs Tab Theme */}
      <section className="relative overflow-hidden rounded-[32px] border border-white/50 bg-transparent shadow-[0_22px_50px_-24px_rgba(79,70,229,0.28)] lg:min-h-[460px]">
        <img
          src="/images/hd-companies-skyline.jpg"
          alt="Verified companies futuristic pastel city skyline and arched portal"
          aria-hidden="true"
          loading="eager"
          decoding="sync"
          fetchpriority="high"
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-[76%_42%] opacity-90 lg:opacity-100"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[88%] bg-gradient-to-r from-[#F4F0FD]/82 via-[#EEF0FE]/52 to-transparent lg:w-[46%] lg:from-[#F4F0FD]/38 lg:via-[#EEF0FE]/14"
        />

        {/* Crisp Live Vector Brand Cards */}
        <div className="pointer-events-none hidden lg:block">
          <div className="hero-float-a absolute top-[10%] right-[30%] z-10 flex items-center gap-2 rounded-2xl border border-white/55 bg-transparent px-3.5 py-2.5 shadow-[0_12px_26px_-14px_rgba(79,70,229,0.18)] backdrop-blur-[6px] -rotate-6">
            <PastelBrandLogo company={{ company_id: 'comp-google', name: 'Google' }} size="sm" />
            <span className="font-display text-xs font-extrabold text-[#0F172A]">Google</span>
          </div>

          <div className="hero-float-b absolute top-[13%] right-[15%] z-10 flex items-center gap-2.5 rounded-2xl border border-white/55 bg-transparent px-4 py-3 shadow-[0_12px_26px_-14px_rgba(79,70,229,0.18)] backdrop-blur-[6px]">
            <PastelBrandLogo company={{ company_id: 'comp-microsoft', name: 'Microsoft' }} size="sm" />
            <span className="font-display text-sm font-extrabold text-[#0F172A]">Microsoft</span>
          </div>

          <div className="hero-float-a absolute top-[18%] right-[3%] z-10 flex items-center gap-2 rounded-2xl border border-white/55 bg-transparent px-3.5 py-2.5 shadow-[0_12px_26px_-14px_rgba(79,70,229,0.18)] backdrop-blur-[6px] rotate-6">
            <PastelBrandLogo company={{ company_id: 'comp-amazon', name: 'Amazon' }} size="sm" />
            <span className="font-display text-xs font-extrabold text-[#0F172A]">Amazon</span>
          </div>

          <div className="hero-float-b absolute top-[44%] right-[15%] z-10 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#2563EB] px-4 py-1.5 text-xs font-bold text-white shadow-[0_10px_24px_-6px_rgba(14,165,233,0.55)]">
            <Sparkles className="h-3.5 w-3.5 fill-white text-white" /> Verified
          </div>

          <p className="font-script absolute right-[3%] bottom-[12%] z-10 -rotate-6 text-center text-xl font-bold leading-tight text-[#1E1B4B]/85">
            Work with
            <br />
            Trusted Companies
          </p>
        </div>

        <div className="relative z-10 p-6 sm:p-8 lg:p-10">
          <div className="max-w-xl space-y-3.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/55 bg-transparent px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#334155] backdrop-blur-md shadow-xs">
              <Sparkles className="h-3 w-3 text-[#6D28D9]" /> COMPANIES
            </span>
            <h1 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-[#0F172A] sm:text-5xl">
              Top companies.
              <br />
              <span className="font-brush bg-gradient-to-r from-[#C026D3] via-[#7C3AED] to-[#2563EB] bg-clip-text pr-2 font-normal text-transparent">
                Real opportunities.
              </span>
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-[#475569] sm:text-[15px]">
              Explore verified companies, learn about their culture and discover jobs &amp; internships all in one place.
            </p>
          </div>

          {/* Transparent Search & Filter Dock matching Jobs Tab */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="mt-7 max-w-4xl rounded-[26px] border border-white/50 bg-transparent p-4 shadow-[0_14px_34px_-14px_rgba(79,70,229,0.14)] sm:p-5"
          >
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.25fr_0.82fr_auto_auto] lg:items-center">
              <label className="flex items-center gap-2.5 rounded-2xl border border-white/50 bg-transparent px-3.5 py-2.5 focus-within:border-[#7C3AED] focus-within:bg-white/18">
                <Search className="h-4 w-4 shrink-0 text-[#334155]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search companies by name, industry or role"
                  className="w-full bg-transparent text-xs font-medium text-[#0F172A] placeholder-[#475569] focus:outline-none sm:text-[13px]"
                />
              </label>

              <div className="relative">
                <select
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  aria-label="Location"
                  className="w-full appearance-none rounded-2xl border border-white/50 bg-transparent px-3.5 py-2.5 pr-8 text-xs font-medium text-[#0F172A] focus:border-[#7C3AED] focus:bg-white/18 focus:outline-none sm:text-[13px]"
                >
                  <option value="all">All Locations</option>
                  {locationOptions.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 lg:flex-nowrap">
                {WORK_MODE_OPTIONS.map(({ id, label, icon: Icon }) => {
                  const active = workMode === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setWorkMode((prev) => (prev === id ? 'all' : id))}
                      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all ${
                        active
                          ? 'bg-gradient-to-r from-[#7C3AED] via-[#5B3DF5] to-[#2563EB] text-white shadow-sm'
                          : 'border border-white/55 bg-transparent text-[#334155] backdrop-blur-md hover:border-indigo-300 hover:bg-white/15'
                      }`}
                    >
                      <Icon className="h-3 w-3" /> {label}
                    </button>
                  );
                })}
              </div>

              <button
                type="submit"
                className="btn-press inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#0EA5E9] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_10px_22px_-6px_rgba(79,70,229,0.52)] hover:brightness-105 sm:text-[13px]"
              >
                Search Companies <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-3.5 grid grid-cols-1 gap-3 border-t border-indigo-100/80 pt-3.5 sm:grid-cols-3">
              <div>
                <span className="mb-1 block text-[11px] font-semibold text-[#475569]">Category</span>
                <div className="relative">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-white/50 bg-transparent px-3 py-2 pr-8 text-xs font-medium text-[#0F172A] focus:border-[#7C3AED] focus:bg-white/18 focus:outline-none"
                  >
                    <option value="all">All Categories</option>
                    {categoryOptions.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              <div>
                <span className="mb-1 block text-[11px] font-semibold text-[#475569]">Industry</span>
                <div className="relative">
                  <select
                    value={industryFilter}
                    onChange={(e) => setIndustryFilter(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-white/50 bg-transparent px-3 py-2 pr-8 text-xs font-medium text-[#0F172A] focus:border-[#7C3AED] focus:bg-white/18 focus:outline-none"
                  >
                    <option value="all">All Industries</option>
                    {industryOptions.map((ind) => (
                      <option key={ind} value={ind}>
                        {ind}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              <div>
                <span className="mb-1 block text-[11px] font-semibold text-[#475569]">Company Size</span>
                <div className="relative">
                  <select
                    value={sizeFilter}
                    onChange={(e) => setSizeFilter(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-white/50 bg-transparent px-3 py-2 pr-8 text-xs font-medium text-[#0F172A] focus:border-[#7C3AED] focus:bg-white/18 focus:outline-none"
                  >
                    <option value="all">All Sizes</option>
                    <option value="startup">Startup (1–50)</option>
                    <option value="mid">Mid-size (51–500)</option>
                    <option value="enterprise">Enterprise (500+)</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* FEATURED COMPANIES GRID */}
      <section ref={gridRef} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="inline-flex items-center gap-2 font-display text-xl font-extrabold text-[#0F172A] sm:text-2xl">
              <Sparkles className="h-5 w-5 text-[#4F46E5]" /> Featured Companies
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'All' },
                { id: 'verified', label: 'Verified' },
                { id: 'pending', label: 'Pending' },
                { id: 'flagged', label: 'Flagged' },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setTrust(pill.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                    trust === pill.id
                      ? 'bg-[#4F46E5] text-white shadow-xs'
                      : 'border border-white/55 bg-transparent text-[#334155] backdrop-blur-md hover:border-indigo-300 hover:bg-white/15'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            {showAll ? 'Show top 4' : 'View all companies'} <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {displayed.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-indigo-300/60 bg-transparent p-10 text-center backdrop-blur-xl">
            <p className="font-display text-base font-bold text-[#0F172A]">
              No matching companies found
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              Try resetting search keywords, location, or filter dropdowns.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setLocationFilter('all');
                setWorkMode('all');
                setCategoryFilter('all');
                setIndustryFilter('all');
                setSizeFilter('all');
                setTrust('all');
              }}
              className="btn-accent mt-4 rounded-full px-5 py-2 text-xs font-semibold text-white"
            >
              Reset all filters
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {displayed.map((c) => {
            const jobCount = jobs.filter(
              (j) => j.company_id === c.company_id && !j.is_archived && !isJobExpired(j.expiry_date) && !j.is_internship
            ).length;
            const internCount = jobs.filter(
              (j) => j.company_id === c.company_id && !j.is_archived && !isJobExpired(j.expiry_date) && j.is_internship
            ).length;
            return (
              <button
                key={c.company_id}
                type="button"
                onClick={() => onOpenCompany(c.company_id)}
                className="card-interactive flex h-full flex-col justify-between rounded-2xl border border-white/50 bg-transparent p-5 text-left shadow-[0_10px_24px_-16px_rgba(79,70,229,0.12)] backdrop-blur-[4px] hover:bg-white/14"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <PastelBrandLogo company={c} size="md" />
                      <div>
                        <h3 className="font-display text-base font-extrabold text-[#0F172A]">
                          {c.name}
                        </h3>
                        <p className="text-[11px] font-medium text-[#64748B]">
                          {c.industry.split('·')[0].trim()}
                        </p>
                      </div>
                    </div>
                    <CompanyVerificationBadge status={c.verified_status} />
                  </div>
                  <p className="line-clamp-2 text-xs text-[#475569]">{c.industry}</p>
                  <p className="flex items-center gap-1.5 truncate text-xs font-medium text-[#334155]">
                    <Globe className="h-3.5 w-3.5 shrink-0 text-[#6366F1]" />
                    <span className="truncate">{(c.website || c.domain || '').replace(/^https?:\/\//, '')}</span>
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-[#334155]">
                  <span>
                    {jobCount} Jobs <span className="mx-1 text-slate-400">·</span> {internCount} Internships
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#4F46E5]" />
                </div>
              </button>
            );
          })}
        </div>
        )}
      </section>

      {/* LIVE PLATFORM TRUST SNAPSHOT */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: 'Verified Companies',
            value: companies.filter((c) => c.verified_status === 'verified').length,
            sub: 'Domain & trust checked',
            icon: ShieldCheck,
          },
          {
            label: 'Active Jobs',
            value: jobs.filter((j) => !j.is_archived && !isJobExpired(j.expiry_date) && !j.is_internship).length,
            sub: 'Live full-time listings',
            icon: Briefcase,
          },
          {
            label: 'Active Internships',
            value: jobs.filter((j) => !j.is_archived && !isJobExpired(j.expiry_date) && j.is_internship).length,
            sub: 'Stipend & mentor transparent',
            icon: GraduationCap,
          },
          {
            label: 'Hiring Locations',
            value: locationOptions.length,
            sub: 'Cities & remote hubs',
            icon: MapPin,
          },
        ].map(({ label, value, sub, icon: Icon }) => (
          <div
            key={label}
            className="rounded-2xl border border-white/50 bg-transparent p-5 shadow-[0_10px_24px_-16px_rgba(79,70,229,0.12)] backdrop-blur-[4px]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#475569]">{label}</span>
              <Icon className="h-4 w-4 text-[#4F46E5]" />
            </div>
            <p className="mt-2 font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">{value}</p>
            <p className="mt-0.5 text-[11px] font-medium text-[#64748B]">{sub}</p>
          </div>
        ))}
      </section>

      {/* BROWSE BY INDUSTRY CHIPS */}
      {industryOptions.length > 0 && (
        <section className="space-y-3 rounded-[28px] border border-white/50 bg-transparent p-5 shadow-[0_10px_24px_-16px_rgba(79,70,229,0.12)] backdrop-blur-[4px] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base font-extrabold text-[#0F172A]">
              Browse Companies by Industry
            </h3>
            <span className="text-xs font-medium text-[#64748B]">Filter instantly by sector</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setIndustryFilter('all');
                gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                industryFilter === 'all'
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white shadow-xs'
                  : 'border border-white/55 bg-transparent text-[#334155] backdrop-blur-md hover:border-indigo-300 hover:bg-white/15'
              }`}
            >
              All Industries
            </button>
            {industryOptions.map((ind) => (
              <button
                key={ind}
                type="button"
                onClick={() => {
                  setIndustryFilter(ind);
                  gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  industryFilter === ind
                    ? 'bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white shadow-xs'
                    : 'border border-white/55 bg-transparent text-[#334155] backdrop-blur-md hover:border-indigo-300 hover:bg-white/15'
                }`}
              >
                {ind}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* WHY COMPANIES & CANDIDATES TRUST THIRAN X */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h3 className="font-display text-xl font-extrabold text-[#0F172A] sm:text-2xl">
            Company Trust &amp; Verification Standards
          </h3>
          <p className="text-xs text-[#64748B] sm:text-sm">
            Every employer profile goes through verification checks before earning a trusted badge.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: 'Official Domain Verification',
              desc: 'We verify company websites, corporate domains, and recruiter accounts to keep fake listings out.',
            },
            {
              icon: Building2,
              title: 'Transparent Trust Profiles',
              desc: 'Inspect headquarters, industry focus, verification state, and active job/internship counts in one view.',
            },
            {
              icon: Radar,
              title: 'Ongoing Listing Moderation',
              desc: 'Expired openings are flagged automatically and suspicious listings are reviewed promptly by admins.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-white/50 bg-transparent p-5 shadow-[0_10px_24px_-16px_rgba(79,70,229,0.12)] backdrop-blur-[4px]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED]/15 to-[#0EA5E9]/15 text-[#4F46E5]">
                <Icon className="h-5 w-5" />
              </div>
              <h4 className="mt-3 font-display text-base font-extrabold text-[#0F172A]">{title}</h4>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ============================================================================
 * ABOUT US PAGE — Pastel Reference Design (No Video)
 * ========================================================================== */
export function PastelAboutUsPage({ onNavigate }) {
  return (
    <div className="space-y-8 pb-12">
      {/* HERO BANNER */}
      <section className="relative overflow-hidden rounded-[32px] border border-white/50 bg-transparent shadow-[0_22px_50px_-24px_rgba(79,70,229,0.28)]">
        <img
          src="/images/linen-hero-portal.webp"
          alt="Connecting students, job seekers, and recruiters"
          aria-hidden="true"
          loading="eager"
          decoding="sync"
          fetchpriority="high"
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-[72%_32%] opacity-90 lg:opacity-100"
          style={{ filter: 'hue-rotate(10deg) brightness(1.02)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[88%] bg-gradient-to-r from-[#F4F0FD]/82 via-[#EEF0FE]/52 to-transparent lg:w-[54%] lg:from-[#F4F0FD]/45 lg:via-[#EEF0FE]/18"
        />

        {/* Crisp Live Transparent Glass Floating Cards (Desktop) */}
        <div className="pointer-events-none hidden lg:block">
          <div className="hero-float-a absolute top-[12%] right-[25%] z-10 flex items-center gap-2.5 rounded-2xl border border-white/55 bg-transparent px-3.5 py-2.5 shadow-[0_12px_26px_-14px_rgba(79,70,229,0.18)] backdrop-blur-[6px] -rotate-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/18 text-indigo-700">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div>
              <p className="font-display text-xs font-bold text-[#0F172A]">Students &amp; Freshers</p>
              <p className="text-[10px] font-medium text-[#475569]">Verified Launches</p>
            </div>
          </div>

          <div className="hero-float-b absolute top-[44%] right-[28%] z-10 flex items-center gap-2.5 rounded-2xl border border-white/55 bg-transparent px-3.5 py-2.5 shadow-[0_12px_26px_-14px_rgba(79,70,229,0.18)] backdrop-blur-[6px] rotate-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-500/18 text-violet-700">
              <Briefcase className="h-4 w-4" />
            </div>
            <div>
              <p className="font-display text-xs font-bold text-[#0F172A]">Job Seekers</p>
              <p className="text-[10px] font-medium text-[#475569]">Smart Skill Match</p>
            </div>
          </div>

          <div className="hero-float-a absolute top-[22%] right-[3%] z-10 flex items-center gap-2.5 rounded-2xl border border-white/55 bg-transparent px-3.5 py-2.5 shadow-[0_12px_26px_-14px_rgba(79,70,229,0.18)] backdrop-blur-[6px] -rotate-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/18 text-sky-700">
              <Building2 className="h-4 w-4" />
            </div>
            <div>
              <p className="font-display text-xs font-bold text-[#0F172A]">Recruiters</p>
              <p className="text-[10px] font-medium text-[#475569]">Trusted Hiring</p>
            </div>
          </div>

          <p className="font-script absolute right-[4%] bottom-[12%] z-10 -rotate-6 text-center text-xl font-bold leading-tight text-[#1E1B4B]/85">
            One Platform
            <br />
            Endless Possibilities
          </p>
        </div>

        <div className="relative z-10 p-6 sm:p-8 lg:p-12">
          <div className="max-w-xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/55 bg-transparent px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#334155] backdrop-blur-md shadow-xs">
              <Sparkles className="h-3 w-3 text-[#6D28D9]" /> ABOUT US
            </span>
            <h1 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-[#0F172A] sm:text-5xl">
              Connecting talent.
              <br />
              <span className="font-brush bg-gradient-to-r from-[#C026D3] via-[#7C3AED] to-[#2563EB] bg-clip-text pr-2 font-normal text-transparent">
                Building better tomorrows.
              </span>
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-[#475569] sm:text-[15px]">
              THIRAN X is a Job and Internship Portal designed to connect students, freshers, job seekers and recruiters through a centralized platform.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('jobs')}
                className="btn-press inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#0EA5E9] px-6 py-2.5 text-xs font-semibold text-white shadow-[0_10px_24px_-6px_rgba(79,70,229,0.5)] hover:brightness-105 sm:text-sm"
              >
                Explore Opportunities <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('career-tools')}
                className="btn-secondary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold sm:text-sm"
              >
                Explore Career Tools
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* WHY THIRANX + HOW IT WORKS SPLIT PANEL */}
      <section className="grid grid-cols-1 gap-6 rounded-[28px] border border-white/50 bg-transparent p-6 shadow-[0_12px_28px_-18px_rgba(79,70,229,0.14)] backdrop-blur-[4px] sm:p-8 lg:grid-cols-[1.25fr_1fr] lg:divide-x lg:divide-indigo-200/60">
        <div className="space-y-4">
          <h2 className="inline-flex items-center gap-2 font-display text-lg font-extrabold text-[#0F172A]">
            <Sparkles className="h-4 w-4 text-[#4F46E5]" /> Why THIRAN X?
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            {[
              { icon: Search, label: 'Find Opportunities', sub: 'Reliable & verified listings' },
              { icon: Target, label: 'Get Matched', sub: 'Smart skill matching' },
              { icon: Radar, label: 'Track Applications', sub: 'Full transparency' },
              { icon: Briefcase, label: 'Build Skills', sub: 'Learn & grow' },
              { icon: TrendingUp, label: 'Grow Your Career', sub: 'Achieve your goals' },
            ].map(({ icon: Icon, label, sub }) => (
              <div key={label} className="space-y-2 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-indigo-200/60 bg-transparent text-[#4F46E5] ring-1 ring-inset ring-indigo-200/70">
                  <Icon className="h-4 w-4" />
                </div>
                <p className="text-xs font-bold leading-tight text-[#0F172A]">{label}</p>
                <p className="text-[10px] leading-snug text-[#64748B]">{sub}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4 lg:pl-8">
          <h2 className="inline-flex items-center gap-2 font-display text-lg font-extrabold text-[#0F172A]">
            <Sparkles className="h-4 w-4 text-[#7C3AED]" /> How It Works
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { num: '1', label: 'Create Profile', sub: 'Sign up and complete your profile' },
              { num: '2', label: 'Find Opportunities', sub: 'Browse jobs & internships' },
              { num: '3', label: 'Get Matched', sub: 'Smart match with right roles' },
              { num: '4', label: 'Grow', sub: 'Track, learn and build future' },
            ].map((step) => (
              <div key={step.num} className="space-y-2 text-center">
                <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#7C3AED] to-[#2563EB] text-xs font-extrabold text-white shadow-sm">
                  {step.num}
                </div>
                <p className="text-xs font-bold leading-tight text-[#0F172A]">{step.label}</p>
                <p className="text-[10px] leading-snug text-[#64748B]">{step.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRESERVED MISSION, VISION, GUARANTEE & AUDIENCE PILLARS */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-3xl border border-white/50 bg-transparent p-6 shadow-sm backdrop-blur-xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
            Our Mission
          </span>
          <h2 className="mt-1.5 font-display text-xl font-extrabold text-[#0F172A]">
            Eliminate opaque hiring for students &amp; freshers
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#475569] sm:text-sm">
            Empower early-career talent with verified employers, automated expiry detection, transparent stipend terms, and honest skill-match clarity on every opening.
          </p>
        </div>
        <div className="rounded-3xl border border-white/50 bg-transparent p-6 shadow-sm backdrop-blur-xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#9333EA]">
            Our Vision
          </span>
          <h2 className="mt-1.5 font-display text-xl font-extrabold text-[#0F172A]">
            A trusted career launchpad powered by skill truth
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#475569] sm:text-sm">
            Connect campuses, emerging engineering hubs, and high-growth companies on one accountable portal where skill readiness—not luck—drives interviews.
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {[
          {
            icon: GraduationCap,
            title: 'For Students & Freshers',
            body: 'Check CGPA and batch eligibility upfront, close skill gaps with guided learning suggestions, track live hiring stages, and explore nearby city & district opportunities.',
          },
          {
            icon: Briefcase,
            title: 'For Recruiters & Companies',
            body: 'Publish structured openings with clear compensation, review skill-matched candidate profiles, and manage 5-stage hiring pipelines in one ATS workspace.',
          },
          {
            icon: ShieldCheck,
            title: 'Admin Trust & Compliance',
            body: 'Audit employer corporate domains, automatically archive expired listings, monitor community reports, and curate verified opportunity categories.',
          },
        ].map(({ icon: Icon, title, body }) => (
          <div
            key={title}
            className="rounded-2xl border border-white/50 bg-transparent p-6 shadow-sm backdrop-blur-xl"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-indigo-200/60 bg-transparent text-[#4F46E5]">
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-base font-bold text-[#0F172A]">{title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">{body}</p>
          </div>
        ))}
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/50 bg-transparent p-6 shadow-sm backdrop-blur-xl">
        <div className="flex flex-wrap gap-4 text-xs font-medium text-[#334155]">
          {[
            'Zero registration-fee scams',
            'Automatic expired job closure',
            'Explicit stipend & unpaid labels',
            'Live 5-stage application tracker',
          ].map((item) => (
            <span key={item} className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" /> {item}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onNavigate('contact')}
          className="btn-secondary rounded-full px-5 py-2 text-xs font-semibold"
        >
          Contact Support
        </button>
      </section>
    </div>
  );
}
