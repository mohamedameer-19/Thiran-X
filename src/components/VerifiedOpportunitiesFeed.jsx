import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  Briefcase,
  Building2,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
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
} from 'lucide-react';
import {
  OPPORTUNITY_TYPES,
  WORK_MODE_FILTERS,
  computeSkillMatch,
  formatDeadline,
  isDeadlineExpired,
  normalizeSkillList,
  sanitizeExternalUrl,
} from '../services/thiranSupabaseService';

function WorkModeIcon({ mode }) {
  if (mode === 'Remote') return <Monitor className="h-3 w-3" />;
  if (mode === 'Hybrid') return <Users className="h-3 w-3" />;
  return <Building2 className="h-3 w-3" />;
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

  const userSkills = useMemo(
    () => normalizeSkillList(profile?.skills || []),
    [profile?.skills]
  );

  const applicationByOppId = useMemo(() => {
    const map = {};
    for (const app of applications) {
      if (app?.opportunity_id) {
        map[app.opportunity_id] = app;
      }
    }
    return map;
  }, [applications]);

  const activeOpportunities = useMemo(() => {
    return opportunities.filter((opp) => {
      if (typeFilter !== 'All' && (opp.opportunity_type || '').toLowerCase() !== typeFilter.toLowerCase()) {
        return false;
      }
      if (workModeFilter !== 'All' && (opp.work_mode || '').toLowerCase() !== workModeFilter.toLowerCase()) {
        return false;
      }
      return true;
    });
  }, [opportunities, typeFilter, workModeFilter]);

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
            <ShieldCheck className="h-3.5 w-3.5" /> Live Verified Feed
          </span>
          <h2
            id="verified-opportunities-heading"
            className="font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl"
          >
            Verified Jobs &amp; Internships
          </h2>
          <p className="max-w-2xl text-xs leading-relaxed text-[#475569] sm:text-sm">
            Real openings synced directly from verified employers with ISO certification, StartupTN
            registration, LinkedIn profiles, and live skill-gap matching.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {authUser && (
            <button
              type="button"
              onClick={onOpenProfile}
              className="btn-press inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-white/50 px-4 py-2 text-xs font-semibold text-[#3730A3] backdrop-blur-md transition-colors hover:border-indigo-400 hover:bg-white/75"
            >
              <Target className="h-3.5 w-3.5" />
              {userSkills.length > 0
                ? `${userSkills.length} Skills Matched`
                : 'Add Skills for Match %'}
            </button>
          )}
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="btn-press inline-flex items-center gap-1.5 rounded-full border border-white/65 bg-white/35 px-3.5 py-2 text-xs font-semibold text-[#0F172A] backdrop-blur-md transition-colors hover:bg-white/60 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-white/60 bg-white/30 p-3.5 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:p-4">
        {/* Opportunity Type */}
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
                      : 'border border-white/70 bg-white/45 text-[#1E293B] hover:border-indigo-300 hover:bg-white/70'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>

        {/* Work Mode */}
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
                      : 'border border-white/70 bg-white/45 text-[#1E293B] hover:border-indigo-300 hover:bg-white/70'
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

      {/* Loading State */}
      {loading && opportunities.length === 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-3xl border border-white/60 bg-white/30 p-6 backdrop-blur-md"
            >
              <div className="h-4 w-32 rounded bg-indigo-200/50" />
              <div className="mt-4 h-6 w-2/3 rounded bg-indigo-200/60" />
              <div className="mt-3 h-4 w-1/2 rounded bg-slate-200/60" />
              <div className="mt-6 flex gap-2">
                <div className="h-6 w-16 rounded-full bg-indigo-100/70" />
                <div className="h-6 w-20 rounded-full bg-indigo-100/70" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/80 p-4 text-xs text-rose-800 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="rounded-full border border-rose-300 bg-white px-3 py-1 font-semibold text-rose-700 hover:bg-rose-50"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && activeOpportunities.length === 0 && (
        <div className="rounded-3xl border border-dashed border-indigo-300/70 bg-white/25 p-10 text-center backdrop-blur-md">
          <Briefcase className="mx-auto h-8 w-8 text-[#4F46E5]/70" />
          <p className="mt-3 font-display text-base font-bold text-[#0F172A]">
            No opportunities match your selected filters
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            Try switching Opportunity Type or Work Mode back to All.
          </p>
          {(typeFilter !== 'All' || workModeFilter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setTypeFilter('All');
                setWorkModeFilter('All');
              }}
              className="btn-press mt-4 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#2563EB] px-5 py-2 text-xs font-semibold text-white"
            >
              Show All Opportunities
            </button>
          )}
        </div>
      )}

      {/* Opportunities Grid */}
      {activeOpportunities.length > 0 && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {activeOpportunities.map((opp) => {
            const company = opp.companies || {};
            const companyName = company.name || 'Verified Employer';
            const linkedinUrl = sanitizeExternalUrl(company.linkedin_url);
            const rating =
              company.review_rating !== null && company.review_rating !== undefined
                ? Number(company.review_rating).toFixed(1)
                : null;
            const requiredSkills = normalizeSkillList(opp.required_skills);
            const expired = isDeadlineExpired(opp.deadline);
            const application = applicationByOppId[opp.id] || null;
            const isApplying = applyingId === opp.id;

            const showSkillMatch = Boolean(authUser);
            const match = showSkillMatch
              ? computeSkillMatch(userSkills, requiredSkills)
              : null;

            return (
              <article
                key={opp.id}
                className="card-interactive flex h-full flex-col justify-between rounded-3xl border border-white/60 bg-white/35 p-5 shadow-[0_14px_34px_-18px_rgba(79,70,229,0.2)] backdrop-blur-md hover:border-indigo-300/90 hover:bg-white/50 sm:p-6"
              >
                <div className="space-y-4">
                  {/* Top Company Row & Verification Badges */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7C3AED] via-[#4F46E5] to-[#0EA5E9] font-display text-sm font-extrabold text-white shadow-sm">
                        {companyName.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="truncate font-display text-sm font-extrabold text-[#0F172A]">
                            {companyName}
                          </h3>
                          {company.is_verified && (
                            <span
                              title="Verified Employer"
                              className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-700"
                            >
                              <ShieldCheck className="h-3.5 w-3.5 fill-emerald-100 text-emerald-600" />
                            </span>
                          )}
                          {rating && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50/90 px-2 py-0.5 text-[11px] font-bold text-amber-700 ring-1 ring-amber-200/80">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                              {rating}
                            </span>
                          )}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                          {company.iso_certified && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50/90 px-2 py-0.5 font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                              <Award className="h-3 w-3" /> ISO Certified
                            </span>
                          )}
                          {company.startuptn_registered && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50/90 px-2 py-0.5 font-semibold text-indigo-700 ring-1 ring-indigo-200/80">
                              <Sparkles className="h-3 w-3" /> StartupTN Registered
                            </span>
                          )}
                          {linkedinUrl && (
                            <a
                              href={linkedinUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1 rounded-full bg-sky-50/90 px-2 py-0.5 font-semibold text-sky-700 ring-1 ring-sky-200/80 transition-colors hover:bg-sky-100"
                            >
                              <Linkedin className="h-3 w-3" /> LinkedIn
                              <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Type & Mode badges */}
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          opp.opportunity_type === 'Internship'
                            ? 'bg-violet-100/90 text-violet-700'
                            : 'bg-blue-100/90 text-blue-700'
                        }`}
                      >
                        {opp.opportunity_type || 'Opportunity'}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/75 bg-white/55 px-2.5 py-0.5 text-[11px] font-semibold text-[#334155]">
                        <WorkModeIcon mode={opp.work_mode} />
                        {opp.work_mode || 'Flexible'}
                      </span>
                    </div>
                  </div>

                  {/* Role Title & Core Metadata */}
                  <div className="space-y-2">
                    <h4 className="font-display text-lg font-extrabold leading-snug text-[#0F172A] sm:text-xl">
                      {opp.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-[#334155]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#6366F1]" />
                        {opp.location || 'India'}
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-[#0F172A]">
                        <IndianRupee className="h-3.5 w-3.5 text-[#4F46E5]" />
                        {(opp.stipend_or_salary || 'Competitive').replace(/^₹\s*/, '')}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 ${
                          expired ? 'font-bold text-rose-600' : 'text-[#475569]'
                        }`}
                      >
                        <CalendarClock className="h-3.5 w-3.5" />
                        {expired
                          ? `Closed ${formatDeadline(opp.deadline)}`
                          : `Deadline: ${formatDeadline(opp.deadline)}`}
                      </span>
                    </div>
                  </div>

                  {/* Required Skills */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                      {requiredSkills.map((skill) => {
                        const isMatched =
                          showSkillMatch && match?.matchedSkills.includes(skill);
                        const isMissing =
                          showSkillMatch &&
                          userSkills.length > 0 &&
                          match?.missingSkills.includes(skill);
                        return (
                          <span
                            key={skill}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                              isMatched
                                ? 'bg-emerald-50/95 text-emerald-700 ring-1 ring-emerald-200/80'
                                : isMissing
                                  ? 'bg-amber-50/95 text-amber-800 ring-1 ring-amber-200/80'
                                  : 'border border-indigo-200/70 bg-white/55 text-[#3730A3]'
                            }`}
                          >
                            {isMatched ? `✓ ${skill}` : isMissing ? `+ ${skill}` : skill}
                          </span>
                        );
                      })}
                    </div>

                    {/* Skill-Gap Match Bar for Signed-In Candidates */}
                    {showSkillMatch && match && (
                      <div className="rounded-2xl border border-white/70 bg-white/45 p-3">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-semibold text-[#334155]">
                            Skill-Gap Match
                          </span>
                          <span
                            className={`font-bold ${
                              match.matchPercent >= 70
                                ? 'text-emerald-700'
                                : match.matchPercent >= 40
                                  ? 'text-indigo-700'
                                  : 'text-amber-700'
                            }`}
                          >
                            {match.matchPercent}% match
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-indigo-100/80">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              match.matchPercent >= 70
                                ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                                : 'bg-gradient-to-r from-[#7C3AED] to-[#2563EB]'
                            }`}
                            style={{ width: `${match.matchPercent}%` }}
                          />
                        </div>
                        <p className="mt-1.5 text-[11px] text-[#475569]">
                          {userSkills.length === 0 ? (
                            <>
                              Add your skills in{' '}
                              <button
                                type="button"
                                onClick={onOpenProfile}
                                className="font-bold text-[#4F46E5] underline-offset-2 hover:underline"
                              >
                                Profile
                              </button>{' '}
                              to calculate your personalized skill gap.
                            </>
                          ) : match.missingSkills.length === 0 ? (
                            <span className="font-semibold text-emerald-700">
                              All required skills matched! Ready to apply.
                            </span>
                          ) : (
                            <>
                              Missing skills:{' '}
                              <strong className="text-amber-800">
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
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-indigo-100/80 pt-4">
                  {!authUser ? (
                    <span className="text-[11px] font-medium text-[#475569]">
                      Sign in with Google to see your Skill-Gap Match % &amp; apply.
                    </span>
                  ) : application ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      Status:{' '}
                      <strong className="rounded-full bg-emerald-50 px-2.5 py-0.5 ring-1 ring-emerald-200/80">
                        {application.status || 'Applied'}
                      </strong>
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium text-[#475569]">
                      One-click apply with your Thiran X profile
                    </span>
                  )}

                  {application ? (
                    <button
                      type="button"
                      disabled
                      className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/90 px-5 py-2 text-xs font-bold text-emerald-700 opacity-90"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Applied
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={expired || isApplying}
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
                      {expired ? 'Closed' : isApplying ? 'Applying...' : 'Apply'}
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
