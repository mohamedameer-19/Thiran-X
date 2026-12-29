import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  Globe,
  Heart,
  MapPin,
  Monitor,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Users,
  Zap,
} from 'lucide-react';
import PastelBrandLogo from './PastelBrandLogo';
import { CompanyVerificationBadge } from './Badges';
import { isJobExpired } from '../utils/matching';

const WORK_MODES = [
  { id: 'Remote', label: 'Remote', icon: Monitor },
  { id: 'Hybrid', label: 'Hybrid', icon: Users },
  { id: 'On-site', label: 'On-site', icon: Building2 },
];

export default function LandingHome({
  session,
  onLogout,
  companies = [],
  jobs = [],
  onNavigate,
  onOpenOpportunity,
  onOpenCompany,
  onLaunchSearch,
  authUser,
  onGoogleSignIn,
  onOpenProfile,
  onPostOpportunity,
  onSignOut,
  liveOpportunities = [],
  liveOpportunitiesLoading = false,
  liveOpportunitiesError = null,
  onRefreshOpportunities,
  candidateProfile,
  userApplications = [],
  applyingOpportunityId = null,
  onApplyOpportunity,
}) {
  const [query, setQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [workMode, setWorkMode] = useState('all');

  const companyMap = useMemo(
    () => Object.fromEntries(companies.map((c) => [c.company_id, c])),
    [companies]
  );

  const isVisibleOpportunity = (j) => {
    const titleLower = String(j?.title || '').toLowerCase();
    if (titleLower.includes('expired') || titleLower.includes('scam')) return false;
    if (j?.expiry_date && isJobExpired(j.expiry_date)) return false;
    return !j?.is_archived;
  };

  const featuredJobs = useMemo(() => {
    const priority = { 'comp-google': 1, 'comp-microsoft': 2, 'comp-amazon': 3, 'comp-tcs': 4 };
    return jobs
      .filter(
        (j) =>
          isVisibleOpportunity(j) &&
          !j.is_internship &&
          (j.opportunity_type ? String(j.opportunity_type).toLowerCase() === 'job' : true)
      )
      .map((j) => ({ ...j, company: companyMap[j.company_id] || j.company_ui || null }))
      .sort((a, b) => {
        const pDiff = (priority[a.company_id] || 99) - (priority[b.company_id] || 99);
        if (pDiff !== 0) return pDiff;
        return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      })
      .slice(0, 4);
  }, [jobs, companyMap]);

  const featuredInternships = useMemo(() => {
    const priority = { 'comp-google': 1, 'comp-microsoft': 2, 'comp-amazon': 3, 'comp-tcs': 4 };
    return jobs
      .filter(
        (j) =>
          isVisibleOpportunity(j) &&
          (j.is_internship || String(j.opportunity_type || '').toLowerCase() === 'internship')
      )
      .map((j) => ({ ...j, company: companyMap[j.company_id] || j.company_ui || null }))
      .sort((a, b) => {
        const pDiff = (priority[a.company_id] || 99) - (priority[b.company_id] || 99);
        if (pDiff !== 0) return pDiff;
        return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      })
      .slice(0, 4);
  }, [jobs, companyMap]);

  const featuredCompanies = useMemo(() => {
    const priority = { 'comp-google': 1, 'comp-microsoft': 2, 'comp-amazon': 3, 'comp-tcs': 4 };
    return [...companies]
      .sort((a, b) => {
        const pDiff = (priority[a.company_id] || 99) - (priority[b.company_id] || 99);
        if (pDiff !== 0) return pDiff;
        const countA =
          jobs.filter((j) => j.company_id === a.company_id && !j.is_archived && !isJobExpired(j.expiry_date)).length ||
          a.active_opportunity_count ||
          0;
        const countB =
          jobs.filter((j) => j.company_id === b.company_id && !j.is_archived && !isJobExpired(j.expiry_date)).length ||
          b.active_opportunity_count ||
          0;
        if (countB !== countA) return countB - countA;
        return String(a.name || '').localeCompare(String(b.name || ''));
      })
      .slice(0, 4);
  }, [companies, jobs]);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    onLaunchSearch({
      query: query.trim(),
      location: locationFilter.trim(),
      category: 'all',
      type: query.toLowerCase().includes('intern') ? 'internship' : 'job',
      workMode: workMode || 'all',
    });
  };

  return (
    <div className="space-y-10 pb-10 text-[#0F172A]">
      {/* Framed Hero Banner — Unified Jobs / Internships / Companies Theme */}
      <section className="relative overflow-hidden rounded-[32px] border border-white/50 bg-transparent shadow-[0_22px_50px_-24px_rgba(79,70,229,0.28)]">
        {/* High-resolution 2K 3D Portal Scene */}
        <img
          src="/images/linen-hero-portal.webp"
          alt="Young seeker running up glowing EXPLORE LEARN APPLY GROW steps into a futuristic THIRAN X portal"
          aria-hidden="true"
          loading="eager"
          decoding="sync"
          fetchpriority="high"
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-[74%_26%] opacity-90 sm:object-[72%_center] lg:object-[72%_center] lg:opacity-100"
        />

        {/* Crisp light gradient wash matching Jobs, Internships & Companies heroes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[85%] bg-gradient-to-r from-[#F4F0FD]/78 via-[#EEF0FE]/48 to-transparent lg:w-[42%] lg:from-[#F4F0FD]/30 lg:via-[#EEF0FE]/10"
        />

        {/* Crisp Interactive Transparent Glass Floating Cards & Handwritten Captions (Desktop) */}
        <div className="pointer-events-none hidden lg:block">
          {/* Card 1: Dream Job Loading... */}
          <button
            type="button"
            onClick={() => onNavigate('jobs')}
            className="hero-float-a pointer-events-auto absolute top-[7%] right-[29%] z-20 w-[198px] rotate-[5deg] cursor-pointer rounded-2xl border border-white/55 bg-white/10 p-3 text-left shadow-[0_14px_32px_-16px_rgba(79,70,229,0.2)] backdrop-blur-md transition-all hover:scale-[1.03] hover:bg-white/18"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#4F46E5] text-white shadow-sm">
                <Briefcase className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-xs font-bold text-[#0F172A]">Dream Job</p>
                <p className="text-[10px] font-medium text-[#475569]">Loading...</p>
              </div>
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/40">
              <div className="h-full w-[62%] rounded-full bg-gradient-to-r from-[#C026D3] via-[#7C3AED] to-[#2563EB] shadow-[0_0_10px_rgba(124,58,237,0.45)]" />
            </div>
          </button>

          {/* Portal script: A Brighter You ♥ */}
          <div className="absolute top-[19%] right-[12%] z-20 -rotate-6 text-center">
            <p className="font-script text-[24px] font-bold leading-[0.95] text-[#1E1B4B]/90">
              A Brighter
              <br />
              You
            </p>
            <Heart className="mx-auto mt-1 h-4 w-4 text-[#9333EA]" strokeWidth={2.2} />
          </div>

          {/* Card 2: Skill Up Every Day */}
          <button
            type="button"
            onClick={() => onNavigate('career-tools')}
            className="hero-float-b pointer-events-auto absolute top-[18%] right-[2.5%] z-20 flex w-[154px] -rotate-[8deg] cursor-pointer items-center gap-2.5 rounded-2xl border border-white/55 bg-white/10 px-3 py-2.5 text-left shadow-[0_14px_32px_-16px_rgba(79,70,229,0.2)] backdrop-blur-md transition-all hover:scale-[1.04] hover:bg-white/18"
          >
            <BarChart3 className="h-5 w-5 shrink-0 text-[#4F46E5]" />
            <div className="leading-tight">
              <p className="font-display text-xs font-bold text-[#0F172A]">Skill Up</p>
              <p className="text-[10px] font-medium text-[#475569]">Every Day</p>
            </div>
          </button>

          {/* Card 3: Grow without Limits */}
          <button
            type="button"
            onClick={() => onNavigate('internships')}
            className="hero-float-a pointer-events-auto absolute top-[46%] right-[3%] z-20 flex w-[166px] rotate-[4deg] cursor-pointer items-center gap-2.5 rounded-2xl border border-white/55 bg-white/10 px-3.5 py-2.5 text-left shadow-[0_14px_32px_-16px_rgba(79,70,229,0.2)] backdrop-blur-md transition-all hover:scale-[1.04] hover:bg-white/18"
          >
            <Star className="h-5 w-5 shrink-0 fill-[#FACC15] text-[#F59E0B] drop-shadow-xs" />
            <div className="leading-tight">
              <p className="font-display text-xs font-bold text-[#0F172A]">Grow</p>
              <p className="text-[10px] font-medium text-[#475569]">without Limits</p>
            </div>
          </button>

          {/* Handwritten caption: Same You Bigger Opportunities ↗ */}
          <div className="absolute top-[33%] right-[44%] z-20 -rotate-12 text-center">
            <p className="font-script text-[20px] font-bold leading-[0.95] text-[#1E1B4B]/85">
              Same You
              <br />
              Bigger Opportunities
            </p>
            <svg viewBox="0 0 40 24" className="absolute -top-3 -right-7 h-6 w-9 text-[#334155]" fill="none" aria-hidden="true">
              <path d="M4 18 Q22 4 36 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M30 4 L37 8 L31 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        {/* Hero Foreground Content */}
        <div className="relative z-10 p-6 sm:p-8 lg:p-10">
          <div className="max-w-xl space-y-3.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/55 bg-transparent px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#334155] backdrop-blur-md shadow-xs">
              <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
                <path
                  d="M10 1.5 L11.9 7.4 L17.8 9.2 L11.9 11 L10 17 L8.1 11 L2.2 9.2 L8.1 7.4 Z"
                  fill="#6D28D9"
                />
                <circle cx="15.8" cy="4.2" r="1.4" fill="#0EA5E9" />
              </svg>
              <span>MORE THAN JOBS</span>
            </div>

            <h1 className="font-display text-3xl font-extrabold leading-[1.06] tracking-[-0.03em] text-[#0F172A] sm:text-5xl xl:text-[3.35rem]">
              <span className="relative inline-block">
                Find work that
                <svg
                  viewBox="0 0 28 28"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-1 -right-6 h-5 w-5 sm:-right-8 sm:h-6 sm:w-6"
                >
                  <path d="M5 17 L16 5" stroke="#3B82F6" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M10 22 L23 19" stroke="#2563EB" strokeWidth="2.8" strokeLinecap="round" />
                </svg>
              </span>
              <br />
              <span className="relative mr-3 inline-block pb-2 align-baseline">
                <span className="font-brush bg-gradient-to-r from-[#C026D3] via-[#7C3AED] to-[#2563EB] bg-clip-text pr-1 font-normal text-transparent">
                  moves you
                </span>
                <svg
                  viewBox="0 0 260 18"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 bottom-0 left-0 h-3.5 w-full"
                >
                  <defs>
                    <linearGradient id="moves-you-stroke" x1="0" y1="0" x2="260" y2="0" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#D946EF" />
                      <stop offset="50%" stopColor="#7C3AED" />
                      <stop offset="100%" stopColor="#2563EB" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M4 13 C72 4, 175 2, 254 8"
                    stroke="url(#moves-you-stroke)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M150 14 C188 12, 215 12, 232 14"
                    stroke="url(#moves-you-stroke)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span>forward.</span>
            </h1>

            <p className="font-serif-editorial max-w-md text-sm leading-relaxed text-[#334155] sm:text-[15px]">
              Discover jobs and internships from trusted companies, check your eligibility, and track your applications — all in one place.
            </p>

            <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] font-medium text-[#1E293B] sm:flex sm:flex-wrap sm:items-center sm:gap-0 sm:divide-x sm:divide-slate-300/85 sm:text-[12.5px]">
              <div className="flex items-center gap-1.5 sm:gap-2 sm:pr-4">
                <Zap className="h-4 w-4 shrink-0 fill-[#7C3AED] text-[#7C3AED]" />
                <span className="leading-tight">
                  Real
                  <br />
                  Opportunities
                </span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 sm:px-4">
                <Users className="h-4 w-4 shrink-0 text-[#1E293B]" />
                <span className="leading-tight">
                  Verified
                  <br />
                  Employers
                </span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 sm:pl-4">
                <BarChart3 className="h-4 w-4 shrink-0 text-[#1E293B]" />
                <span className="leading-tight">
                  Track
                  <br />
                  Your Growth
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('jobs')}
                className="btn-press inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0EA5E9] via-[#4F46E5] to-[#9333EA] px-5 py-2.5 text-[13px] font-semibold text-white shadow-[0_12px_30px_-8px_rgba(79,70,229,0.56),inset_0_1px_0_rgba(255,255,255,0.4)] transition-all hover:brightness-105 sm:px-6 sm:py-3 sm:text-sm"
              >
                Explore opportunities <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Mobile compact floating glass chips */}
          <div className="mt-5 flex flex-wrap items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => onNavigate('jobs')}
              className="hero-float-a flex items-center gap-2 rounded-2xl border border-white/55 bg-white/10 px-2.5 py-1.5 text-left backdrop-blur-md hover:bg-white/18"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-[#7C3AED] to-[#4F46E5] text-white">
                <Briefcase className="h-3 w-3" />
              </div>
              <div className="leading-tight">
                <p className="font-display text-[10px] font-bold text-[#0F172A]">Dream Job</p>
                <p className="text-[8.5px] font-medium text-[#475569]">Loading...</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('career-tools')}
              className="hero-float-b flex items-center gap-1.5 rounded-2xl border border-white/55 bg-white/10 px-2.5 py-1.5 text-left backdrop-blur-md hover:bg-white/18"
            >
              <BarChart3 className="h-3.5 w-3.5 text-[#4F46E5]" />
              <div className="leading-tight">
                <p className="font-display text-[10px] font-bold text-[#0F172A]">Skill Up</p>
                <p className="text-[8.5px] font-medium text-[#475569]">Every Day</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('internships')}
              className="hero-float-a flex items-center gap-1.5 rounded-full border border-white/55 bg-white/10 px-2.5 py-1.5 text-left backdrop-blur-md hover:bg-white/18"
            >
              <Star className="h-3 w-3 fill-[#FACC15] text-[#F59E0B]" />
              <span className="font-display text-[10px] font-bold text-[#0F172A]">
                Grow without Limits
              </span>
            </button>
          </div>

          {/* Transparent Search Dock matching Jobs, Internships & Companies Tabs */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-7 max-w-4xl rounded-[26px] border border-white/50 bg-transparent px-4 py-3.5 shadow-[0_14px_34px_-14px_rgba(79,70,229,0.14)] backdrop-blur-[4px] sm:px-5 sm:py-4"
          >
            <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 sm:gap-4 lg:grid-cols-[1.25fr_1fr_1.35fr_auto] lg:items-center lg:gap-0">
              <label className="col-span-1 flex cursor-text items-center gap-2 sm:gap-3 lg:pr-4">
                <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/55 bg-transparent text-[#6D28D9] sm:flex">
                  <Briefcase className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="flex items-center gap-1 truncate text-[9px] font-bold uppercase tracking-[0.1em] text-[#475569] sm:text-[10px] sm:tracking-[0.14em]">
                    <Briefcase className="h-3 w-3 shrink-0 text-[#6D28D9] sm:hidden" />
                    JOB OR INTERNSHIP
                  </span>
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Software Engineer..."
                    className="mt-0.5 w-full bg-transparent text-[11px] font-medium text-[#0F172A] placeholder-[#475569] focus:outline-none sm:text-[13px]"
                  />
                </div>
              </label>

              <label className="col-span-1 flex cursor-text items-center gap-2 border-l border-white/50 pl-3 sm:gap-3 sm:border-l-0 sm:pl-0 lg:border-l lg:border-white/55 lg:px-5">
                <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/55 bg-transparent text-[#6D28D9] sm:flex">
                  <MapPin className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="flex items-center gap-1 truncate text-[9px] font-bold uppercase tracking-[0.1em] text-[#475569] sm:text-[10px] sm:tracking-[0.14em]">
                    <MapPin className="h-3 w-3 shrink-0 text-[#6D28D9] sm:hidden" />
                    CITY OR DISTRICT
                  </span>
                  <input
                    type="text"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    placeholder="Chennai, Bengaluru, Remote"
                    className="mt-0.5 w-full bg-transparent text-[11px] font-medium text-[#0F172A] placeholder-[#475569] focus:outline-none sm:text-[13px]"
                  />
                </div>
              </label>

              <div className="col-span-2 flex items-center justify-between gap-2.5 sm:gap-3 lg:col-span-1 lg:border-l lg:border-white/55 lg:px-5">
                <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
                  <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/55 bg-transparent text-[#6D28D9] sm:flex">
                    <SlidersHorizontal className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-[9px] font-bold uppercase tracking-[0.12em] text-[#475569] sm:text-[10px] sm:tracking-[0.14em]">
                      WORK MODE
                    </span>
                    <div className="mt-1 flex flex-wrap items-center gap-1 sm:gap-1.5">
                      {WORK_MODES.map(({ id, label, icon: Icon }) => {
                        const active = workMode === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setWorkMode((prev) => (prev === id ? 'all' : id))}
                            className={`inline-flex items-center gap-1 rounded-xl px-2 py-1 text-[10px] font-semibold transition-all sm:px-2.5 sm:py-1 sm:text-[11px] ${
                              active
                                ? 'bg-gradient-to-r from-[#7C3AED] via-[#5B3DF5] to-[#2563EB] text-white shadow-[0_6px_16px_-4px_rgba(79,70,229,0.5)]'
                                : 'border border-white/55 bg-transparent text-[#1E293B] hover:border-indigo-400/70 hover:bg-white/15'
                            }`}
                          >
                            <Icon className="h-3 w-3" />
                            <span>{label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-press inline-flex shrink-0 items-center justify-center gap-1.5 self-end rounded-2xl bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-[0_12px_28px_-8px_rgba(79,70,229,0.52)] transition-all hover:brightness-105 lg:hidden"
                >
                  <Search className="h-3.5 w-3.5" />
                  <span>Search</span>
                </button>
              </div>

              <div className="hidden lg:block lg:pl-2">
                <button
                  type="submit"
                  className="btn-press inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_-8px_rgba(79,70,229,0.52)] transition-all hover:brightness-105"
                >
                  <Search className="h-4 w-4" />
                  <span>Search</span>
                </button>
              </div>
            </div>
          </form>

          {/* Subtle Bottom Tagline Strip */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#475569] sm:text-[10.5px]">
            <p>
              OPPORTUNITY <span className="mx-1.5 text-slate-400 sm:mx-2.5">•</span> SKILLS{' '}
              <span className="mx-1.5 text-slate-400 sm:mx-2.5">•</span> PEOPLE{' '}
              <span className="mx-1.5 text-slate-400 sm:mx-2.5">•</span> A BRIGHTER TOMORROW
            </p>
            <p className="font-script hidden text-lg font-bold normal-case tracking-normal text-[#1E1B4B]/85 lg:block">
              Your Next Chapter Starts Here
            </p>
          </div>
        </div>
      </section>

      {/* Featured Showcase */}
      <div className="space-y-12">
        {/* FEATURED JOBS */}
        {(featuredJobs.length > 0 || liveOpportunitiesLoading) && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="inline-flex items-center gap-2 font-display text-xl font-extrabold text-[#0F172A] sm:text-2xl">
                <Star className="h-5 w-5 fill-[#C026D3] text-[#C026D3]" />
                Featured Job Opportunities
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('jobs')}
                className="btn-press inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-transparent px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-indigo-400/70 hover:bg-white/15 hover:text-[#4F46E5]"
              >
                View all jobs <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            {featuredJobs.length === 0 ? (
              <div className="rounded-2xl border border-white/50 bg-transparent p-8 text-center text-xs font-medium text-[#64748B] backdrop-blur-[3px]">
                Loading live verified job opportunities from Supabase...
              </div>
            ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {featuredJobs.map((job) => (
                <article
                  key={job.job_id}
                  onClick={() => onOpenOpportunity?.(job)}
                  className="card-interactive flex h-full cursor-pointer flex-col justify-between rounded-2xl border border-white/50 bg-transparent p-5 shadow-[0_10px_24px_-16px_rgba(79,70,229,0.12)] backdrop-blur-[3px] hover:border-indigo-300/70 hover:bg-white/12"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <PastelBrandLogo company={job.company} size="sm" />
                        <span className="truncate text-sm font-bold text-[#0F172A]">
                          {job.company?.name}
                        </span>
                      </div>
                      <CompanyVerificationBadge status={job.company?.verified_status} compact />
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
                          className="rounded-lg border border-indigo-300/55 bg-transparent px-2 py-0.5 text-[11px] font-medium text-[#3730A3]"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs text-[#475569]">
                    <span>
                      {job.work_mode || 'Full-time'} ·{' '}
                      <strong className="text-[#0F172A]">{job.experience_level || '0–2 yrs exp'}</strong>
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#4F46E5]" />
                  </div>
                </article>
              ))}
            </div>
            )}
          </section>
        )}

        {/* POPULAR INTERNSHIPS */}
        {(featuredInternships.length > 0 || liveOpportunitiesLoading) && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="inline-flex items-center gap-2 font-display text-xl font-extrabold text-[#0F172A] sm:text-2xl">
                <Star className="h-5 w-5 fill-[#7C3AED] text-[#7C3AED]" />
                Popular Internship Opportunities
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('internships')}
                className="btn-press inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-transparent px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-indigo-400/70 hover:bg-white/15 hover:text-[#4F46E5]"
              >
                View all internships <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            {featuredInternships.length === 0 ? (
              <div className="rounded-2xl border border-white/50 bg-transparent p-8 text-center text-xs font-medium text-[#64748B] backdrop-blur-[3px]">
                Loading live verified internship opportunities from Supabase...
              </div>
            ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {featuredInternships.map((intern) => (
                <article
                  key={intern.job_id}
                  onClick={() => onOpenOpportunity?.(intern)}
                  className="card-interactive flex h-full cursor-pointer flex-col justify-between rounded-2xl border border-white/50 bg-transparent p-5 shadow-[0_10px_24px_-16px_rgba(79,70,229,0.12)] backdrop-blur-[3px] hover:border-indigo-300/70 hover:bg-white/12"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <PastelBrandLogo company={intern.company} size="sm" />
                        <span className="truncate text-sm font-bold text-[#0F172A]">
                          {intern.company?.name}
                        </span>
                      </div>
                      <CompanyVerificationBadge status={intern.company?.verified_status} compact />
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
                    <div className="flex flex-wrap gap-1.5">
                      {(intern.skills_required || []).slice(0, 3).map((sk) => (
                        <span
                          key={sk}
                          className="rounded-lg border border-indigo-300/55 bg-transparent px-2 py-0.5 text-[11px] font-medium text-[#3730A3]"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs text-[#475569]">
                    <span className="truncate">
                      <strong className="text-[#0F172A]">{intern.stipend || 'Paid'}</strong> · {intern.duration || '12 weeks'}
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#4F46E5]" />
                  </div>
                </article>
              ))}
            </div>
            )}
          </section>
        )}

        {/* TOP VERIFIED COMPANIES */}
        {featuredCompanies.length > 0 && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="inline-flex items-center gap-2 font-display text-xl font-extrabold text-[#0F172A] sm:text-2xl">
                <Sparkles className="h-5 w-5 text-[#4F46E5]" />
                Featured Verified Companies
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('companies')}
                className="btn-press inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-transparent px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-indigo-400/70 hover:bg-white/15 hover:text-[#4F46E5]"
              >
                View all companies <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {featuredCompanies.map((c) => {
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
                    onClick={() => onOpenCompany?.(c.company_id)}
                    className="card-interactive flex h-full flex-col justify-between rounded-2xl border border-white/50 bg-transparent p-5 text-left shadow-[0_10px_24px_-16px_rgba(79,70,229,0.12)] backdrop-blur-[3px] hover:border-indigo-300/70 hover:bg-white/12"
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
                              {(c.industry || '').split('·')[0].trim()}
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
                    <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs font-semibold text-[#334155]">
                      <span>
                        {jobCount} Jobs <span className="mx-1 text-slate-400">·</span> {internCount} Internships
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#4F46E5]" />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* WHAT THIRAN X DOES & SMART CAREER TOOLS */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="inline-flex items-center gap-2 font-display text-xl font-extrabold text-[#0F172A] sm:text-2xl">
                <Zap className="h-5 w-5 text-[#7C3AED]" />
                What Thiran X Does for Students &amp; Job Seekers
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#475569] sm:text-sm">
                Thiran X is a skill-matching and verified job and internship portal connecting
                students and job seekers with verified employers—offering fake company verification
                checks, resume-based skill-gap analysis, and end-to-end application tracking.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('career-tools')}
              className="btn-press inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-transparent px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-indigo-400/70 hover:bg-white/15 hover:text-[#4F46E5]"
            >
              Explore Tools <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: 'Fake Company Verification Checks',
                desc: 'Every employer is domain-screened and trust-audited to protect candidates from fraudulent or deposit-seeking postings.',
                action: () => onNavigate('companies'),
              },
              {
                icon: Briefcase,
                title: 'Verified Job & Internship Listings',
                desc: 'Browse real full-time roles and transparent stipends across remote, hybrid, and on-site locations with expiry shielding.',
                action: () => onNavigate('jobs'),
              },
              {
                icon: BarChart3,
                title: 'Resume-Based Skill-Gap Analysis',
                desc: 'Compare your resume and skills against job requirements to spot missing skills and improve eligibility match scores.',
                action: () => onNavigate('career-tools'),
              },
              {
                icon: CheckCircle2,
                title: 'Application Tracking',
                desc: 'Track every application from submission through shortlisting, interview scheduling, and final offer updates in one dashboard.',
                action: () => onNavigate('login'),
              },
            ].map(({ icon: Icon, title, desc, action }) => (
              <button
                key={title}
                type="button"
                onClick={action}
                className="card-interactive flex h-full flex-col justify-between rounded-2xl border border-white/50 bg-transparent p-5 text-left shadow-[0_10px_24px_-16px_rgba(79,70,229,0.12)] backdrop-blur-[3px] hover:border-indigo-300/70 hover:bg-white/12"
              >
                <div className="space-y-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#4F46E5] text-white shadow-xs">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-base font-extrabold text-[#0F172A]">{title}</h3>
                  <p className="text-xs leading-relaxed text-[#475569]">{desc}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5]">
                  Open <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* GOOGLE USER DATA TRANSPARENCY NOTICE */}
        <section
          aria-labelledby="google-data-notice-title"
          className="rounded-3xl border border-white/50 bg-transparent p-6 shadow-[0_10px_24px_-16px_rgba(79,70,229,0.12)] backdrop-blur-[4px] sm:p-8"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl space-y-2">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#4F46E5]">
                <ShieldCheck className="h-4 w-4" />
                <span id="google-data-notice-title">Sign-In &amp; Google User Data Transparency</span>
              </div>
              <p className="text-xs leading-relaxed text-[#334155] sm:text-sm">
                Thiran X uses Google Sign-In strictly for secure user authentication and profile
                identification. Thiran X complies with the Google APIs Terms of Service and Google
                API Services User Data Policy, and does not generate, process, or facilitate
                non-consensual intimate imagery (NCII) or harmful AI content.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate(session ? `${session.role}-portal` : 'login')}
                className="btn-press inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#06B6D4] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_8px_22px_-6px_rgba(79,70,229,0.45)]"
              >
                {session ? `Open ${session.role} Portal` : 'Sign In to Thiran X'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <a
                href="/privacy"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('privacy');
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-transparent px-4 py-2.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-indigo-400/70 hover:bg-white/15 hover:text-[#4F46E5]"
              >
                Privacy Policy
              </a>
            </div>
          </div>
        </section>
      </div>

      {/* Public Landing Page Footer */}
      <footer className="space-y-4 rounded-3xl border border-white/45 bg-transparent px-5 py-6 backdrop-blur-[3px] sm:px-8">
        {/* Google APIs Compliance & Data Use Disclosure */}
        <div className="rounded-2xl border border-indigo-200/55 bg-white/10 p-4 text-xs text-[#334155]">
          <p className="font-display text-[11px] font-bold uppercase tracking-wider text-[#4F46E5]">
            Google APIs Compliance &amp; Data Use
          </p>
          <p className="mt-1.5 leading-relaxed">
            Thiran X uses Google Sign-In strictly to authenticate your account (name, email, and
            profile photo) for skill matching, application tracking, and verified opportunity
            posting.
          </p>
          <p className="mt-1.5 leading-relaxed">
            Thiran X uses Google Sign-In strictly for secure user authentication and profile
            identification. Thiran X complies with the Google APIs Terms of Service and Google API
            Services User Data Policy, and does not generate, process, or facilitate non-consensual
            intimate imagery (NCII) or harmful AI content.
          </p>
        </div>

        <div className="flex flex-col gap-4 text-xs text-[#475569] sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <img
                src="/assets/aistudio/Logo_35f6bb7e.png"
                alt="THIRAN X logo"
                className="h-7 w-7 shrink-0 rounded-full object-cover shadow-[0_3px_10px_-3px_rgba(124,58,237,0.35)]"
              />
              <p className="font-display text-sm font-extrabold text-[#0F172A]">
                THIRAN{' '}
                <span className="bg-gradient-to-br from-[#812BFF] via-[#4F46E5] to-[#06B6D4] bg-clip-text text-transparent">
                  X
                </span>
              </p>
            </div>
            <p className="text-[11px] text-[#475569]">
              © 2026 Thiran X · Skill-matching &amp; verified job/internship portal connecting students and job seekers with verified employers.
            </p>
          </div>
          <nav aria-label="Footer legal and info links" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[#334155]">
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('about');
              }}
              className="transition-colors hover:text-[#4F46E5]"
            >
              About Us
            </a>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('contact');
              }}
              className="transition-colors hover:text-[#4F46E5]"
            >
              Contact
            </a>
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('privacy');
              }}
              className="font-bold text-[#4F46E5] underline-offset-2 hover:underline"
            >
              Privacy Policy
            </a>
            <a
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('terms');
              }}
              className="font-bold text-[#4F46E5] underline-offset-2 hover:underline"
            >
              Terms of Service
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
