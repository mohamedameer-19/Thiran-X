import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpDown,
  Award,
  Briefcase,
  Building2,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileCheck2,
  IndianRupee,
  Linkedin,
  Loader2,
  MapPin,
  Monitor,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Users,
  XCircle,
} from 'lucide-react';
import {
  DOMAIN_FILTERS,
  OPPORTUNITY_TYPES,
  SORT_OPTIONS,
  WORK_MODE_FILTERS,
  computeSkillMatch,
  formatDeadline,
  getCompanyRating,
  getCompanyTrustScore,
  getCountdownLabel,
  getDaysFromToday,
  isOpportunityEligibleForDisplay,
  isTopRecommendedOpportunity,
  normalizeSkillList,
  sanitizeExternalUrl,
} from '../services/thiranSupabaseService';

function WorkModeIcon({ mode }) {
  if (mode === 'Remote') return <Monitor className="h-3 w-3" />;
  if (mode === 'Hybrid') return <Users className="h-3 w-3" />;
  return <Building2 className="h-3 w-3" />;
}

function VerificationCheckRow({ label, passed }) {
  return (
    <div className="flex items-center justify-between gap-2 text-xs">
      <span className="text-[#334155]">{label}</span>
      {passed ? (
        <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5" /> Verified
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 font-semibold text-slate-400">
          <XCircle className="h-3.5 w-3.5" /> Not Listed
        </span>
      )}
    </div>
  );
}

export default function VerifiedOpportunitiesFeed({
  opportunities = [],
  loading = false,
  error = null,
  onRefresh,
  authUser,
  profile,
  applications = [],
  applyingId = null,
  onApply,
  onOpenProfile,
  onPromptGoogleSignIn,
}) {
  const [typeFilter, setTypeFilter] = useState('All');
  const [workModeFilter, setWorkModeFilter] = useState('All');
  const [domainFilter, setDomainFilter] = useState('All');
  const [sortBy, setSortBy] = useState('best-match');
  const [openReportId, setOpenReportId] = useState(null);

  // Sync initial filters with saved candidate profile preferences (domain & work mode)
  useEffect(() => {
    if (!profile) {
      setWorkModeFilter('All');
      setDomainFilter('All');
      return;
    }
    if (profile.preferred_work_mode && WORK_MODE_FILTERS.includes(profile.preferred_work_mode)) {
      setWorkModeFilter(profile.preferred_work_mode);
    }
    if (profile.preferred_domain && DOMAIN_FILTERS.includes(profile.preferred_domain)) {
      setDomainFilter(profile.preferred_domain);
    }
  }, [profile?.id, profile?.preferred_work_mode, profile?.preferred_domain]);

  const userSkills = useMemo(
    () => normalizeSkillList(profile?.skills || []),
    [profile?.skills]
  );

  const preferredDomain = profile?.preferred_domain || 'All';

  const applicationByOppId = useMemo(() => {
    const map = {};
    for (const app of applications) {
      if (app?.opportunity_id) {
        map[app.opportunity_id] = app;
      }
    }
    return map;
  }, [applications]);

  // Apply PoC #3 (Verified companies only) & PoC #5 (Hide inactive/expired postings)
  const { eligibleItems, shieldedUnverifiedCount, shieldedExpiredCount } = useMemo(() => {
    const items = [];
    let unverified = 0;
    let expired = 0;

    for (const opp of opportunities) {
      const check = isOpportunityEligibleForDisplay(opp);
      if (!check.visible) {
        if (check.reason === 'unverified') unverified += 1;
        else if (check.reason === 'expired' || check.reason === 'inactive') expired += 1;
        continue;
      }
      const requiredSkills = normalizeSkillList(opp.required_skills);
      const match = computeSkillMatch(userSkills, requiredSkills);
      const trustScore = getCompanyTrustScore(opp.companies);
      const topRecommended = authUser
        ? isTopRecommendedOpportunity({
            opp,
            matchPercent: match.matchPercent,
            userSkills,
            preferredDomain,
          })
        : false;
      items.push({ opp, requiredSkills, match, trustScore, topRecommended });
    }

    return {
      eligibleItems: items,
      shieldedUnverifiedCount: unverified,
      shieldedExpiredCount: expired,
    };
  }, [opportunities, userSkills, authUser, preferredDomain]);

  // Filter & Sort (PoC #6 Domain, PoC #7 Work Mode Shortlist & Sort Dropdown)
  const displayedItems = useMemo(() => {
    const filtered = eligibleItems.filter(({ opp }) => {
      if (
        typeFilter !== 'All' &&
        String(opp.opportunity_type || '').toLowerCase() !== typeFilter.toLowerCase()
      ) {
        return false;
      }
      if (
        workModeFilter !== 'All' &&
        String(opp.work_mode || '').toLowerCase() !== workModeFilter.toLowerCase()
      ) {
        return false;
      }
      if (
        domainFilter !== 'All' &&
        String(opp.domain || '').toLowerCase() !== domainFilter.toLowerCase()
      ) {
        return false;
      }
      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'best-match') {
        if (a.topRecommended !== b.topRecommended) return a.topRecommended ? -1 : 1;
        if (b.match.matchPercent !== a.match.matchPercent) {
          return b.match.matchPercent - a.match.matchPercent;
        }
        return b.trustScore - a.trustScore;
      }
      if (sortBy === 'highest-trust') {
        if (b.trustScore !== a.trustScore) return b.trustScore - a.trustScore;
        return b.match.matchPercent - a.match.matchPercent;
      }
      if (sortBy === 'closing-soon') {
        const daysA = getDaysFromToday(a.opp.deadline) ?? 99999;
        const daysB = getDaysFromToday(b.opp.deadline) ?? 99999;
        return daysA - daysB;
      }
      // Latest
      const dateA = new Date(a.opp.created_at || a.opp.deadline || 0).getTime();
      const dateB = new Date(b.opp.created_at || b.opp.deadline || 0).getTime();
      return dateB - dateA;
    });

    return sorted;
  }, [eligibleItems, typeFilter, workModeFilter, domainFilter, sortBy]);

  const recommendedCount = eligibleItems.filter((i) => i.topRecommended).length;

  return (
    <section
      id="verified-opportunities"
      aria-labelledby="verified-opportunities-heading"
      className="space-y-5"
    >
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#4F46E5]">
            <ShieldCheck className="h-3.5 w-3.5" /> Verified &amp; Smart Suggestion Feed
          </span>
          <h2
            id="verified-opportunities-heading"
            className="font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl"
          >
            Verified Jobs &amp; Internships
          </h2>
          <p className="max-w-2xl text-xs leading-relaxed text-[#475569] sm:text-sm">
            Showing active roles only from verified employers with trust reports, open interview
            countdowns, automatic expiry shielding, and resume-based skill-gap analysis.
          </p>
          {(shieldedUnverifiedCount > 0 || shieldedExpiredCount > 0) && (
            <p className="text-[11px] font-medium text-[#64748B]">
              Auto-shielded:{' '}
              {shieldedUnverifiedCount > 0 && `${shieldedUnverifiedCount} unverified/flagged`}
              {shieldedUnverifiedCount > 0 && shieldedExpiredCount > 0 && ' · '}
              {shieldedExpiredCount > 0 && `${shieldedExpiredCount} expired/inactive`}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {authUser && recommendedCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-300/55 bg-indigo-500/[0.08] px-3.5 py-2 text-xs font-bold text-[#4F46E5] backdrop-blur-[3px]">
              <Sparkles className="h-3.5 w-3.5" />
              {recommendedCount} Top Recommended
            </span>
          )}
          {authUser && (
            <button
              type="button"
              onClick={onOpenProfile}
              className="btn-press inline-flex items-center gap-1.5 rounded-full border border-white/55 bg-transparent px-4 py-2 text-xs font-semibold text-[#3730A3] backdrop-blur-[3px] transition-colors hover:border-indigo-400/70 hover:bg-white/15"
            >
              <Target className="h-3.5 w-3.5" />
              {userSkills.length > 0
                ? `${userSkills.length} Skills · Resume Match`
                : 'Paste Resume / Add Skills'}
            </button>
          )}
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="btn-press inline-flex items-center gap-1.5 rounded-full border border-white/55 bg-transparent px-3.5 py-2 text-xs font-semibold text-[#0F172A] backdrop-blur-[3px] transition-colors hover:border-indigo-300/70 hover:bg-white/15 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Filter & Sort Panel */}
      <div className="space-y-3 rounded-[28px] border border-white/50 bg-transparent p-3.5 shadow-[0_10px_24px_-16px_rgba(79,70,229,0.12)] backdrop-blur-[4px] sm:p-4">
        {/* Row 1: Opportunity Type + Work Mode Shortlist Pills */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
              Type
            </span>
            <div className="flex flex-wrap gap-1.5">
              {OPPORTUNITY_TYPES.map((type) => {
                const active = typeFilter === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setTypeFilter(type)}
                    className={`btn-press rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      active
                        ? 'bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#2563EB] text-white shadow-[0_6px_16px_-4px_rgba(79,70,229,0.45)]'
                        : 'border border-white/55 bg-transparent text-[#334155] backdrop-blur-md hover:border-indigo-300/70 hover:bg-white/15 hover:text-[#0F172A]'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
              Work Mode
            </span>
            <div className="flex flex-wrap gap-1.5">
              {WORK_MODE_FILTERS.map((mode) => {
                const active = workModeFilter === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setWorkModeFilter(mode)}
                    className={`btn-press inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      active
                        ? 'bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#0EA5E9] text-white shadow-[0_6px_16px_-4px_rgba(79,70,229,0.45)]'
                        : 'border border-white/55 bg-transparent text-[#334155] backdrop-blur-md hover:border-indigo-300/70 hover:bg-white/15 hover:text-[#0F172A]'
                    }`}
                  >
                    {mode !== 'All' && <WorkModeIcon mode={mode} />}
                    {mode}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Row 2: Domain Filter + Sort Dropdown */}
        <div className="flex flex-col gap-3 border-t border-white/45 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="poc-domain-filter"
              className="text-[11px] font-bold uppercase tracking-wider text-[#475569]"
            >
              Domain
            </label>
            <div className="relative">
              <select
                id="poc-domain-filter"
                value={domainFilter}
                onChange={(e) => setDomainFilter(e.target.value)}
                className="appearance-none rounded-full border border-white/55 bg-transparent py-1.5 pr-8 pl-3.5 text-xs font-semibold text-[#0F172A] backdrop-blur-sm transition-colors hover:bg-white/12 focus:border-[#4F46E5] focus:outline-none"
              >
                {DOMAIN_FILTERS.map((domain) => (
                  <option key={domain} value={domain} className="bg-white text-[#0F172A]">
                    {domain}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#475569]" />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="poc-sort-select"
              className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#475569]"
            >
              <ArrowUpDown className="h-3 w-3" /> Sort
            </label>
            <div className="relative">
              <select
                id="poc-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none rounded-full border border-white/55 bg-transparent py-1.5 pr-8 pl-3.5 text-xs font-semibold text-[#0F172A] backdrop-blur-sm transition-colors hover:bg-white/12 focus:border-[#4F46E5] focus:outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id} className="bg-white text-[#0F172A]">
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#475569]" />
            </div>
            <span className="text-[11px] font-semibold text-[#475569]">
              {displayedItems.length} active
            </span>
          </div>
        </div>
      </div>

      {/* Live Auto-Hide & Verification Shield Banner */}
      <div
        role="region"
        aria-label="Verification and expiry shield status"
        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/[0.06] px-4 py-2.5 text-xs font-semibold text-emerald-800 backdrop-blur-[4px]"
      >
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>Verified Companies Only • Expired &amp; Flagged Listings Auto-Hidden</span>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
          {displayedItems.length} Active Verified
          {(shieldedUnverifiedCount > 0 || shieldedExpiredCount > 0) && (
            <span className="rounded-full border border-emerald-400/45 bg-transparent px-2 py-0.5 text-[10px] font-bold text-emerald-800">
              {shieldedUnverifiedCount + shieldedExpiredCount} Auto-Hidden
            </span>
          )}
        </span>
      </div>

      {/* Loading State */}
      {loading && opportunities.length === 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-3xl border border-white/50 bg-transparent p-6 backdrop-blur-[4px]"
            >
              <div className="h-4 w-32 rounded bg-indigo-200/40" />
              <div className="mt-4 h-6 w-2/3 rounded bg-indigo-200/50" />
              <div className="mt-3 h-4 w-1/2 rounded bg-slate-200/50" />
              <div className="mt-6 flex gap-2">
                <div className="h-6 w-16 rounded-full bg-indigo-100/50" />
                <div className="h-6 w-20 rounded-full bg-indigo-100/50" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-400/45 bg-rose-500/[0.06] p-4 text-xs text-rose-800 backdrop-blur-[4px]">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="rounded-full border border-rose-400/60 bg-transparent px-3 py-1 font-semibold text-rose-700 hover:bg-rose-500/10"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && displayedItems.length === 0 && (
        <div className="rounded-3xl border border-dashed border-indigo-300/60 bg-transparent p-10 text-center backdrop-blur-[4px]">
          <Briefcase className="mx-auto h-8 w-8 text-[#4F46E5]/70" />
          <p className="mt-3 font-display text-base font-bold text-[#0F172A]">
            No active verified opportunities match your filters
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            Try resetting Type, Work Mode, or Domain filters to view all active openings.
          </p>
          {(typeFilter !== 'All' || workModeFilter !== 'All' || domainFilter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setTypeFilter('All');
                setWorkModeFilter('All');
                setDomainFilter('All');
              }}
              className="btn-press mt-4 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#2563EB] px-5 py-2 text-xs font-semibold text-white"
            >
              Show All Active Opportunities
            </button>
          )}
        </div>
      )}

      {/* Opportunities Grid */}
      {displayedItems.length > 0 && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {displayedItems.map(({ opp, requiredSkills, match, trustScore, topRecommended }) => {
            const company = opp.companies || {};
            const companyName = company.name || 'Verified Employer';
            const linkedinUrl = sanitizeExternalUrl(company.linkedin_url);
            const rating = getCompanyRating(company);
            const application = applicationByOppId[opp.id] || null;
            const isApplying = applyingId === opp.id;
            const isReportOpen = openReportId === opp.id;

            const deadlineCountdown = getCountdownLabel(opp.deadline, 'Closes');
            const interviewCountdown = opp.open_interview_date
              ? getCountdownLabel(opp.open_interview_date, 'Open Interview')
              : null;

            const deadlineDays = getDaysFromToday(opp.deadline);
            const interviewDays = opp.open_interview_date
              ? getDaysFromToday(opp.open_interview_date)
              : null;

            const domainMatches =
              Boolean(authUser) &&
              preferredDomain !== 'All' &&
              String(opp.domain || '').toLowerCase() === String(preferredDomain).toLowerCase();

            return (
              <article
                key={opp.id}
                className={`card-interactive flex h-full flex-col justify-between rounded-3xl border p-5 backdrop-blur-[4px] transition-all sm:p-6 ${
                  topRecommended
                    ? 'border-indigo-400/65 bg-indigo-500/[0.04] shadow-[0_14px_30px_-16px_rgba(79,70,229,0.22)] ring-1 ring-indigo-300/45 hover:bg-white/14'
                    : 'border-white/50 bg-transparent shadow-[0_10px_24px_-16px_rgba(79,70,229,0.12)] hover:border-indigo-300/70 hover:bg-white/14'
                }`}
              >
                <div className="space-y-4">
                  {/* Top Company Row + Trust Score + Top Recommended */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7C3AED] via-[#4F46E5] to-[#0EA5E9] font-display text-sm font-extrabold text-white shadow-sm">
                        {companyName.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="truncate font-display text-sm font-extrabold text-[#0F172A]">
                            {companyName}
                          </h3>
                          <span
                            title="Trust Score (0–100)"
                            className={`inline-flex items-center gap-1 rounded-lg border bg-transparent px-2 py-0.5 text-[10.5px] font-semibold ${
                              trustScore >= 85
                                ? 'border-emerald-400/50 text-emerald-700'
                                : trustScore >= 60
                                  ? 'border-indigo-300/60 text-indigo-700'
                                  : 'border-amber-400/55 text-amber-800'
                            }`}
                          >
                            <ShieldCheck className="h-3 w-3" />
                            Trust {trustScore}/100
                          </span>
                          {rating && (
                            <span
                              title="Company Rating"
                              className="inline-flex items-center gap-0.5 rounded-lg border border-amber-400/45 bg-transparent px-2 py-0.5 text-[10.5px] font-semibold text-amber-700"
                            >
                              <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                              {rating}/5
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                          {company.iso_certified && (
                            <span
                              title="ISO Certified"
                              className="inline-flex items-center gap-1 rounded-lg border border-indigo-300/55 bg-transparent px-2 py-0.5 font-medium text-[#3730A3]"
                            >
                              <Award className="h-3 w-3 text-emerald-600" /> ISO
                            </span>
                          )}
                          {company.startuptn_registered && (
                            <span
                              title="StartupTN Registered"
                              className="inline-flex items-center gap-1 rounded-lg border border-indigo-300/55 bg-transparent px-2 py-0.5 font-medium text-[#3730A3]"
                            >
                              <Sparkles className="h-3 w-3 text-indigo-600" /> StartupTN
                            </span>
                          )}
                          {company.govt_registered && (
                            <span
                              title="Government Registered"
                              className="inline-flex items-center gap-1 rounded-lg border border-indigo-300/55 bg-transparent px-2 py-0.5 font-medium text-[#3730A3]"
                            >
                              <CheckCircle2 className="h-3 w-3 text-sky-600" /> Govt
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => setOpenReportId(isReportOpen ? null : opp.id)}
                            title="View full company verification report"
                            className="inline-flex items-center gap-1 rounded-lg border border-indigo-300/55 bg-transparent px-2 py-0.5 font-medium text-[#4F46E5] transition-colors hover:border-indigo-400 hover:bg-white/15"
                          >
                            <FileCheck2 className="h-3 w-3" />
                            Report
                            {isReportOpen ? (
                              <ChevronUp className="h-3 w-3" />
                            ) : (
                              <ChevronDown className="h-3 w-3" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Right badges: Top Recommended, Type, Work Mode */}
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      {topRecommended && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#0EA5E9] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-xs">
                          <Sparkles className="h-2.5 w-2.5" /> Top Recommended
                        </span>
                      )}
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`rounded-lg border bg-transparent px-2 py-0.5 text-[10.5px] font-medium ${
                            opp.opportunity_type === 'Internship'
                              ? 'border-violet-400/50 text-violet-700'
                              : 'border-blue-400/50 text-blue-700'
                          }`}
                        >
                          {opp.opportunity_type || 'Role'}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-lg border border-white/55 bg-transparent px-2 py-0.5 text-[10.5px] font-medium text-[#334155]">
                          <WorkModeIcon mode={opp.work_mode} />
                          {opp.work_mode || 'Flexible'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Expandable Verification Report Popover Panel */}
                  {isReportOpen && (
                    <div className="space-y-2 rounded-2xl border border-emerald-400/40 bg-white/12 p-3.5 shadow-sm backdrop-blur-md">
                      <div className="flex items-center justify-between border-b border-emerald-300/40 pb-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Company Verification Report
                        </span>
                        <span className="text-[11px] font-extrabold text-[#0F172A]">
                          {trustScore}/100 Trust Score
                        </span>
                      </div>
                      <VerificationCheckRow label="ISO Certified" passed={Boolean(company.iso_certified)} />
                      <VerificationCheckRow
                        label="StartupTN Registered"
                        passed={Boolean(company.startuptn_registered)}
                      />
                      <VerificationCheckRow
                        label="Govt Registered"
                        passed={Boolean(company.govt_registered)}
                      />
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-[#334155]">Company Rating</span>
                        <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                          {rating ? `${rating} / 5` : 'Not Rated'}
                        </span>
                      </div>
                      {linkedinUrl && (
                        <div className="flex items-center justify-between gap-2 border-t border-emerald-300/40 pt-2 text-xs">
                          <span className="text-[#334155]">Verified LinkedIn</span>
                          <a
                            href={linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-bold text-sky-700 hover:underline"
                          >
                            <Linkedin className="h-3.5 w-3.5" />
                            View Profile
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Role Title, Domain & Core Metadata */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-display text-lg font-extrabold leading-snug text-[#0F172A] sm:text-xl">
                        {opp.title}
                      </h4>
                    </div>
                    {opp.domain && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            domainMatches
                              ? 'border-indigo-400/55 bg-indigo-500/10 text-indigo-800'
                              : 'border-white/55 bg-transparent text-[#475569]'
                          }`}
                        >
                          <Target className="h-3 w-3" />
                          {opp.domain}
                          {domainMatches && ' · Preferred'}
                        </span>
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-[#334155]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#6366F1]" />
                        {opp.location || 'India'}
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-[#0F172A]">
                        <IndianRupee className="h-3.5 w-3.5 text-[#4F46E5]" />
                        {(opp.stipend_or_salary || 'Competitive').replace(/^₹\s*/, '')}
                      </span>
                    </div>

                    {/* Open Interview Days & Deadline Countdown Badges */}
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      {opp.open_interview_date && interviewCountdown && (
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                            interviewDays !== null && interviewDays <= 7
                              ? 'border-violet-400/45 bg-violet-500/[0.08] text-violet-700'
                              : 'border-sky-400/45 bg-sky-500/[0.08] text-sky-700'
                          }`}
                        >
                          <CalendarCheck className="h-3.5 w-3.5" />
                          <span>{interviewCountdown}</span>
                          <span className="opacity-70">
                            ({formatDeadline(opp.open_interview_date)})
                          </span>
                        </span>
                      )}
                      {opp.deadline && deadlineCountdown && (
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                            deadlineDays !== null && deadlineDays <= 7
                              ? 'border-rose-400/45 bg-rose-500/[0.08] text-rose-700'
                              : 'border-amber-400/45 bg-amber-500/[0.08] text-amber-800'
                          }`}
                        >
                          <CalendarClock className="h-3.5 w-3.5" />
                          <span>{deadlineCountdown}</span>
                          <span className="opacity-70">({formatDeadline(opp.deadline)})</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Skill Match % + Matched (Green) / Missing (Amber/Red) Pills */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap gap-1.5">
                      {requiredSkills.map((skill) => {
                        const isMatched =
                          Boolean(authUser) && match.matchedSkills.includes(skill);
                        const isMissing =
                          Boolean(authUser) &&
                          userSkills.length > 0 &&
                          match.missingSkills.includes(skill);
                        return (
                          <span
                            key={skill}
                            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                              isMatched
                                ? 'border-emerald-400/45 bg-emerald-500/[0.08] text-emerald-700'
                                : isMissing
                                  ? 'border-rose-400/45 bg-rose-500/[0.08] text-rose-700'
                                  : 'border-indigo-300/55 bg-transparent text-[#3730A3]'
                            }`}
                          >
                            {isMatched ? `✓ ${skill}` : isMissing ? `✕ ${skill}` : skill}
                          </span>
                        );
                      })}
                    </div>

                    {authUser && (
                      <div className="rounded-2xl border border-white/50 bg-white/[0.06] p-3 backdrop-blur-[2px]">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-semibold text-[#334155]">
                            Skill-Gap Match ({match.matchedSkills.length}/{requiredSkills.length}{' '}
                            skills)
                          </span>
                          <span
                            className={`font-bold ${
                              match.matchPercent >= 70
                                ? 'text-emerald-700'
                                : match.matchPercent >= 40
                                  ? 'text-indigo-700'
                                  : 'text-rose-700'
                            }`}
                          >
                            {match.matchPercent}% match
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-indigo-500/15">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              match.matchPercent >= 70
                                ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                                : match.matchPercent >= 40
                                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#2563EB]'
                                  : 'bg-gradient-to-r from-amber-500 to-rose-500'
                            }`}
                            style={{ width: `${match.matchPercent}%` }}
                          />
                        </div>
                        <p className="mt-1.5 text-[11px] text-[#475569]">
                          {userSkills.length === 0 ? (
                            <>
                              Paste your resume or add skills in{' '}
                              <button
                                type="button"
                                onClick={onOpenProfile}
                                className="font-bold text-[#4F46E5] underline-offset-2 hover:underline"
                              >
                                Profile
                              </button>{' '}
                              to unlock personalized Match % and Skill Gap analysis.
                            </>
                          ) : match.missingSkills.length === 0 ? (
                            <span className="font-semibold text-emerald-700">
                              All required skills matched! Strong candidate fit.
                            </span>
                          ) : (
                            <>
                              Skill Gap:{' '}
                              <strong className="text-rose-700">
                                {match.missingSkills.join(', ')}
                              </strong>
                            </>
                          )}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Footer */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/45 pt-4">
                  {!authUser ? (
                    <span className="text-[11px] font-medium text-[#475569]">
                      Log in to see your Skill-Gap Match % &amp; apply.
                    </span>
                  ) : application ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      Status:{' '}
                      <strong className="rounded-full border border-emerald-400/45 bg-emerald-500/[0.08] px-2.5 py-0.5">
                        {application.status || 'Applied'}
                      </strong>
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium text-[#475569]">
                      One-click apply with your verified profile
                    </span>
                  )}

                  {application ? (
                    <button
                      type="button"
                      disabled
                      className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-500/[0.08] px-5 py-2 text-xs font-bold text-emerald-700 opacity-90"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Applied
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isApplying}
                      onClick={() => {
                        if (!authUser) {
                          onPromptGoogleSignIn?.();
                        } else {
                          onApply?.(opp);
                        }
                      }}
                      className="btn-press inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#0EA5E9] px-5 py-2 text-xs font-semibold text-white shadow-[0_10px_22px_-6px_rgba(79,70,229,0.5)] transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-55"
                    >
                      {isApplying && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      {isApplying ? 'Applying...' : 'Apply'}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
