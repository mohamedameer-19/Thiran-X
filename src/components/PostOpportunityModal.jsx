import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  IndianRupee,
  Loader2,
  MapPin,
  Plus,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  DOMAIN_FILTERS,
  createVerifiedOpportunity,
  getCompanyTrustScore,
  getTodayDateString,
  normalizeSkillList,
} from '../services/thiranSupabaseService';

const POST_DOMAINS = DOMAIN_FILTERS.filter((d) => d !== 'All');
const OPPORTUNITY_TYPE_OPTIONS = ['Internship', 'Job'];
const WORK_MODE_OPTIONS = ['Remote', 'Hybrid', 'On-site'];

function getDefaultFutureDate(daysAhead) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function PostOpportunityModal({
  open,
  onClose,
  verifiedCompanies = [],
  companiesLoading = false,
  onRefreshCompanies,
  onCreated,
}) {
  const today = useMemo(() => getTodayDateString(), []);

  const [companyId, setCompanyId] = useState('');
  const [title, setTitle] = useState('');
  const [opportunityType, setOpportunityType] = useState('Internship');
  const [workMode, setWorkMode] = useState('Hybrid');
  const [domain, setDomain] = useState('Frontend & UI/UX');
  const [location, setLocation] = useState('');
  const [stipendOrSalary, setStipendOrSalary] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [openInterviewDate, setOpenInterviewDate] = useState('');
  const [deadline, setDeadline] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSuccess(null);
    setTitle('');
    setOpportunityType('Internship');
    setWorkMode('Hybrid');
    setDomain('Frontend & UI/UX');
    setLocation('Chennai, TN');
    setStipendOrSalary('');
    setSkillsText('');
    setOpenInterviewDate(getDefaultFutureDate(10));
    setDeadline(getDefaultFutureDate(30));
    if (verifiedCompanies.length > 0) {
      setCompanyId(verifiedCompanies[0].id);
    } else {
      onRefreshCompanies?.();
    }
  }, [open]);

  useEffect(() => {
    if (open && !companyId && verifiedCompanies.length > 0) {
      setCompanyId(verifiedCompanies[0].id);
    }
  }, [open, companyId, verifiedCompanies]);

  const parsedSkills = useMemo(
    () => normalizeSkillList(skillsText.split(',')),
    [skillsText]
  );

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const created = await createVerifiedOpportunity(
        {
          company_id: companyId,
          title,
          opportunity_type: opportunityType,
          work_mode: workMode,
          domain,
          location,
          stipend_or_salary: stipendOrSalary,
          required_skills: parsedSkills,
          open_interview_date: openInterviewDate,
          deadline,
        },
        verifiedCompanies
      );
      setSuccess(`Published "${created?.title || title}" to the live verified feed.`);
      await onCreated?.(created);
      window.setTimeout(() => {
        onClose?.();
      }, 650);
    } catch (err) {
      setError(err?.message || 'Unable to publish opportunity.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Post Verified Opportunity"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/70 bg-[linear-gradient(155deg,rgba(248,245,255,0.97)_0%,rgba(239,243,255,0.96)_100%)] text-[#0F172A] shadow-2xl backdrop-blur-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-indigo-100/90 px-5 py-4 sm:px-7 sm:py-5">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#4F46E5]">
              <ShieldCheck className="h-3.5 w-3.5" /> Recruiter &amp; Verification Demo
            </span>
            <h2 className="font-display text-lg font-extrabold text-[#0F172A] sm:text-xl">
              + Post Opportunity
            </h2>
            <p className="text-xs text-[#475569]">
              Only verified employers can publish active roles to the public Thiran X feed.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close post opportunity modal"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-indigo-200/70 bg-white/70 text-[#334155] transition-colors hover:bg-white hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-7">
          {success && (
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-2.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}
          {error && (
            <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-2.5 text-xs font-semibold text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Verified Company */}
          <div className="space-y-1.5">
            <label
              htmlFor="post-opp-company"
              className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#334155]"
            >
              <Building2 className="h-3.5 w-3.5 text-[#4F46E5]" /> Verified Company
            </label>
            <select
              id="post-opp-company"
              required
              value={companyId}
              onChange={(e) => setCompanyId(e.target.value)}
              disabled={companiesLoading || verifiedCompanies.length === 0}
              className="w-full rounded-xl border border-indigo-200/80 bg-white/85 px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] focus:border-[#4F46E5] focus:outline-none disabled:opacity-60 sm:text-sm"
            >
              {companiesLoading && <option value="">Loading verified companies...</option>}
              {!companiesLoading && verifiedCompanies.length === 0 && (
                <option value="">No verified companies found</option>
              )}
              {verifiedCompanies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — Trust {getCompanyTrustScore(c)}/100 (Verified)
                </option>
              ))}
            </select>
          </div>

          {/* Title */}
          <div className="space-y-1.5">
            <label
              htmlFor="post-opp-title"
              className="block text-xs font-bold uppercase tracking-wider text-[#334155]"
            >
              Role Title
            </label>
            <input
              id="post-opp-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Junior Full-Stack Developer"
              className="w-full rounded-xl border border-indigo-200/80 bg-white/85 px-3.5 py-2.5 text-xs font-medium text-[#0F172A] placeholder-slate-400 focus:border-[#4F46E5] focus:outline-none sm:text-sm"
            />
          </div>

          {/* Opportunity Type, Work Mode, Domain */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label
                htmlFor="post-opp-type"
                className="block text-xs font-bold uppercase tracking-wider text-[#334155]"
              >
                Opportunity Type
              </label>
              <select
                id="post-opp-type"
                value={opportunityType}
                onChange={(e) => setOpportunityType(e.target.value)}
                className="w-full rounded-xl border border-indigo-200/80 bg-white/85 px-3 py-2.5 text-xs font-semibold text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
              >
                {OPPORTUNITY_TYPE_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="post-opp-mode"
                className="block text-xs font-bold uppercase tracking-wider text-[#334155]"
              >
                Work Mode
              </label>
              <select
                id="post-opp-mode"
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value)}
                className="w-full rounded-xl border border-indigo-200/80 bg-white/85 px-3 py-2.5 text-xs font-semibold text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
              >
                {WORK_MODE_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="post-opp-domain"
                className="block text-xs font-bold uppercase tracking-wider text-[#334155]"
              >
                Domain
              </label>
              <select
                id="post-opp-domain"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full rounded-xl border border-indigo-200/80 bg-white/85 px-3 py-2.5 text-xs font-semibold text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
              >
                {POST_DOMAINS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Location & Stipend/Salary */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="post-opp-location"
                className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#334155]"
              >
                <MapPin className="h-3.5 w-3.5 text-[#4F46E5]" /> Location
              </label>
              <input
                id="post-opp-location"
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Chennai, TN / Remote"
                className="w-full rounded-xl border border-indigo-200/80 bg-white/85 px-3.5 py-2.5 text-xs font-medium text-[#0F172A] placeholder-slate-400 focus:border-[#4F46E5] focus:outline-none sm:text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="post-opp-stipend"
                className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#334155]"
              >
                <IndianRupee className="h-3.5 w-3.5 text-[#4F46E5]" /> Stipend / Salary
              </label>
              <input
                id="post-opp-stipend"
                type="text"
                required
                value={stipendOrSalary}
                onChange={(e) => setStipendOrSalary(e.target.value)}
                placeholder={opportunityType === 'Internship' ? 'e.g. ₹20,000/month' : 'e.g. ₹8 LPA'}
                className="w-full rounded-xl border border-indigo-200/80 bg-white/85 px-3.5 py-2.5 text-xs font-medium text-[#0F172A] placeholder-slate-400 focus:border-[#4F46E5] focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          {/* Required Skills */}
          <div className="space-y-1.5">
            <label
              htmlFor="post-opp-skills"
              className="block text-xs font-bold uppercase tracking-wider text-[#334155]"
            >
              Required Skills (comma-separated)
            </label>
            <input
              id="post-opp-skills"
              type="text"
              required
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="e.g. React, TypeScript, Tailwind CSS, SQL"
              className="w-full rounded-xl border border-indigo-200/80 bg-white/85 px-3.5 py-2.5 text-xs font-medium text-[#0F172A] placeholder-slate-400 focus:border-[#4F46E5] focus:outline-none sm:text-sm"
            />
            {parsedSkills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {parsedSkills.map((sk) => (
                  <span
                    key={sk}
                    className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200/80"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Open Interview Date & Deadline */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="post-opp-interview"
                className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#334155]"
              >
                <CalendarCheck className="h-3.5 w-3.5 text-[#4F46E5]" /> Open Interview Date
              </label>
              <input
                id="post-opp-interview"
                type="date"
                min={today}
                value={openInterviewDate}
                onChange={(e) => setOpenInterviewDate(e.target.value)}
                className="w-full rounded-xl border border-indigo-200/80 bg-white/85 px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="post-opp-deadline"
                className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#334155]"
              >
                <CalendarClock className="h-3.5 w-3.5 text-[#4F46E5]" /> Application Deadline
              </label>
              <input
                id="post-opp-deadline"
                type="date"
                required
                min={today}
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full rounded-xl border border-indigo-200/80 bg-white/85 px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap justify-end gap-2 border-t border-indigo-100/80 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-indigo-200 bg-white/75 px-5 py-2.5 text-xs font-semibold text-[#334155] hover:bg-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !companyId}
              className="btn-press inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#0EA5E9] px-6 py-2.5 text-xs font-semibold text-white shadow-[0_10px_22px_-6px_rgba(79,70,229,0.5)] disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              {submitting ? 'Publishing...' : 'Publish Opportunity'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
