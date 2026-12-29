import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  Check,
  CheckCircle2,
  ClipboardList,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Target,
  User,
  Wand2,
  X,
} from 'lucide-react';
import {
  DOMAIN_FILTERS,
  WORK_MODE_FILTERS,
  computeSkillMatch,
  extractSkillsFromResumeText,
  getAvatarFromUser,
  getDisplayNameFromUser,
  inferDomainFromSkills,
  isOpportunityEligibleForDisplay,
  normalizeSkillList,
} from '../services/thiranSupabaseService';

const SUGGESTED_SKILLS = [
  'React',
  'TypeScript',
  'Tailwind CSS',
  'JavaScript',
  'Python',
  'Machine Learning',
  'SQL',
  'Node.js',
  'Java',
  'Git',
  'Figma',
  'Data Structures',
];

export default function CandidateProfileModal({
  open,
  onClose,
  authUser,
  profile,
  opportunities = [],
  applications = [],
  onSaveProfile,
  onUpdateDisplayName,
  initialTab = 'profile',
}) {
  const [tab, setTab] = useState(initialTab);
  const [fullName, setFullName] = useState('');
  const [editingHeaderName, setEditingHeaderName] = useState(false);
  const [headerNameDraft, setHeaderNameDraft] = useState('');
  const [savingHeaderName, setSavingHeaderName] = useState(false);
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [preferredDomain, setPreferredDomain] = useState('All');
  const [preferredWorkMode, setPreferredWorkMode] = useState('All');
  const [extractMessage, setExtractMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    const justOpened = open && !wasOpenRef.current;
    wasOpenRef.current = open;
    if (justOpened) {
      const currentName = getDisplayNameFromUser(authUser, profile);
      setTab(initialTab);
      setFullName(currentName);
      setHeaderNameDraft(currentName);
      setEditingHeaderName(false);
      setSkills(normalizeSkillList(profile?.skills || []));
      setResumeText(profile?.resume_text || '');
      setPreferredDomain(profile?.preferred_domain || 'All');
      setPreferredWorkMode(profile?.preferred_work_mode || 'All');
      setSkillInput('');
      setExtractMessage(null);
      setFeedback(null);
      setError(null);
    }
  }, [open, initialTab, profile, authUser]);

  useEffect(() => {
    if (open && !editingHeaderName && !saving && !savingHeaderName) {
      const currentName = getDisplayNameFromUser(authUser, profile);
      if (currentName) {
        setHeaderNameDraft(currentName);
      }
    }
  }, [open, profile, authUser, editingHeaderName, saving, savingHeaderName]);

  const activeOpportunities = useMemo(
    () => opportunities.filter((o) => isOpportunityEligibleForDisplay(o).visible),
    [opportunities]
  );

  const oppById = useMemo(
    () => Object.fromEntries(opportunities.map((o) => [o.id, o])),
    [opportunities]
  );

  // Dynamic keyword pool combining standard tech/domain skills + all live required_skills
  const extraOppKeywords = useMemo(() => {
    const list = [];
    for (const opp of opportunities) {
      if (Array.isArray(opp.required_skills)) {
        list.push(...opp.required_skills);
      }
    }
    return normalizeSkillList(list);
  }, [opportunities]);

  const matchPreviews = useMemo(() => {
    return activeOpportunities.map((opp) => ({
      opp,
      match: computeSkillMatch(skills, opp.required_skills || []),
    }));
  }, [activeOpportunities, skills]);

  if (!open) return null;

  if (!authUser) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Sign in required"
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-sm rounded-3xl border border-white/70 bg-white/95 p-6 text-center shadow-2xl"
        >
          <User className="mx-auto h-10 w-10 text-[#4F46E5]" />
          <h2 className="mt-3 font-display text-lg font-extrabold text-[#0F172A]">
            Please sign in
          </h2>
          <p className="mt-1.5 text-xs text-[#475569]">
            Sign in to view and edit your profile, skills, and saved applications.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-5 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#0EA5E9] px-5 py-2 text-xs font-semibold text-white shadow"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  const avatarUrl = getAvatarFromUser(authUser);
  const displayName = getDisplayNameFromUser(authUser, profile);
  const roleLabel = profile?.role
    ? profile.role.charAt(0).toUpperCase() + profile.role.slice(1)
    : null;

  const handleSaveHeaderName = async () => {
    const clean = headerNameDraft.trim();
    if (clean.length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    setSavingHeaderName(true);
    setError(null);
    setFeedback(null);
    try {
      if (onUpdateDisplayName) {
        await onUpdateDisplayName(clean);
      } else {
        await onSaveProfile({
          full_name: clean,
          skills,
          resume_text: resumeText,
          preferred_domain: preferredDomain,
          preferred_work_mode: preferredWorkMode,
        });
      }
      setFullName(clean);
      setEditingHeaderName(false);
      setFeedback('Name updated across your profile and account.');
    } catch (err) {
      if (err?.code === 'PROFILE_DELETED') {
        return;
      }
      setError(err?.message || 'Unable to update your name.');
    } finally {
      setSavingHeaderName(false);
    }
  };

  const addSkillsFromText = (text) => {
    const parsed = normalizeSkillList(
      String(text || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    );
    if (parsed.length === 0) return;
    setSkills((prev) => normalizeSkillList([...prev, ...parsed]));
    setSkillInput('');
    setFeedback(null);
  };

  const handleExtractFromResume = () => {
    const extracted = extractSkillsFromResumeText(resumeText, extraOppKeywords);
    if (extracted.length === 0) {
      setExtractMessage('No matching technical keywords found yet. Try pasting more skills or project text.');
      return;
    }
    const merged = normalizeSkillList([...skills, ...extracted]);
    const addedCount = merged.length - skills.length;
    setSkills(merged);
    if (preferredDomain === 'All') {
      const inferred = inferDomainFromSkills(merged);
      if (inferred) setPreferredDomain(inferred);
    }
    setFeedback(null);
    setExtractMessage(
      `Extracted ${extracted.length} keyword${extracted.length === 1 ? '' : 's'} (${addedCount} new added to your skills). Click Save Profile to sync.`
    );
  };

  const handleToggleSkill = (skill) => {
    setFeedback(null);
    setSkills((prev) => {
      const exists = prev.some((s) => s.toLowerCase() === skill.toLowerCase());
      if (exists) {
        return prev.filter((s) => s.toLowerCase() !== skill.toLowerCase());
      }
      return [...prev, skill];
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      const cleanName = fullName.trim();
      if (cleanName && cleanName.length < 2) {
        setError('Full name must be at least 2 characters.');
        setSaving(false);
        return;
      }
      const extracted = resumeText.trim()
        ? extractSkillsFromResumeText(resumeText, extraOppKeywords)
        : [];
      const typedSkills = skillInput.trim() ? skillInput.split(',') : [];
      const finalSkills = normalizeSkillList([...skills, ...extracted, ...typedSkills]);
      setSkills(finalSkills);
      setSkillInput('');

      await onSaveProfile({
        full_name: cleanName || displayName,
        skills: finalSkills,
        resume_text: resumeText,
        preferred_domain: preferredDomain,
        preferred_work_mode: preferredWorkMode,
      });
      setHeaderNameDraft(cleanName || displayName);
      setEditingHeaderName(false);
      setExtractMessage(null);
      setFeedback('Profile saved! Name, recommendations, Skill-Gap scores, and filters are now synced.');
    } catch (err) {
      if (err?.code === 'PROFILE_DELETED') {
        return;
      }
      setError(err?.message || 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Candidate Profile and Applications"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/70 bg-[linear-gradient(155deg,rgba(248,245,255,0.97)_0%,rgba(239,243,255,0.96)_100%)] text-[#0F172A] shadow-2xl backdrop-blur-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-indigo-100/90 px-5 py-4 sm:px-7 sm:py-5">
          <div className="flex min-w-0 items-center gap-3.5">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-white shadow-sm"
              />
            ) : (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7C3AED] to-[#2563EB] font-display text-sm font-extrabold text-white shadow-sm">
                {displayName.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              {editingHeaderName ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  <input
                    type="text"
                    autoFocus
                    value={headerNameDraft}
                    onChange={(e) => setHeaderNameDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleSaveHeaderName();
                      } else if (e.key === 'Escape') {
                        setHeaderNameDraft(displayName);
                        setEditingHeaderName(false);
                      }
                    }}
                    placeholder="Enter full name"
                    className="min-w-[160px] flex-1 rounded-lg border border-indigo-300 bg-white px-2.5 py-1 text-sm font-bold text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={savingHeaderName}
                    onClick={handleSaveHeaderName}
                    aria-label="Save name"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#4F46E5] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#4338CA] disabled:opacity-60"
                  >
                    {savingHeaderName ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Check className="h-3.5 w-3.5" />
                    )}
                    Save
                  </button>
                  <button
                    type="button"
                    disabled={savingHeaderName}
                    onClick={() => {
                      setHeaderNameDraft(displayName);
                      setEditingHeaderName(false);
                    }}
                    aria-label="Cancel edit"
                    className="inline-flex items-center rounded-lg border border-indigo-200 bg-white px-2 py-1 text-xs font-semibold text-[#475569] hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <h2 className="truncate font-display text-lg font-extrabold text-[#0F172A] sm:text-xl">
                    {displayName}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setHeaderNameDraft(displayName);
                      setEditingHeaderName(true);
                      setError(null);
                      setFeedback(null);
                    }}
                    className="btn-press inline-flex shrink-0 items-center gap-1 rounded-full border border-indigo-200/90 bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#4F46E5] transition-colors hover:border-indigo-400 hover:bg-white"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                </div>
              )}
              <div className="mt-0.5 flex flex-wrap items-center gap-2">
                <p className="truncate text-xs text-[#475569]">{authUser.email}</p>
                {roleLabel && (
                  <span className="rounded-full bg-indigo-100/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-indigo-700">
                    {roleLabel}
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-indigo-200/70 bg-white/70 text-[#334155] transition-colors hover:bg-white hover:text-[#0F172A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="flex items-center gap-2 border-b border-indigo-100/80 px-5 py-3 sm:px-7">
          <button
            type="button"
            onClick={() => setTab('profile')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              tab === 'profile'
                ? 'bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white shadow-sm'
                : 'border border-indigo-200/70 bg-white/60 text-[#334155] hover:bg-white'
            }`}
          >
            <User className="h-3.5 w-3.5" /> Resume &amp; Skills
          </button>
          <button
            type="button"
            onClick={() => setTab('applications')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              tab === 'applications'
                ? 'bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white shadow-sm'
                : 'border border-indigo-200/70 bg-white/60 text-[#334155] hover:bg-white'
            }`}
          >
            <ClipboardList className="h-3.5 w-3.5" /> My Applications ({applications.length})
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7">
          {tab === 'profile' ? (
            <form onSubmit={handleSave} className="space-y-5">
              {feedback && (
                <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-2.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{feedback}</span>
                </div>
              )}
              {error && (
                <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-2.5 text-xs font-semibold text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Full Name */}
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-full-name"
                  className="block text-xs font-bold uppercase tracking-wider text-[#334155]"
                >
                  Full Name
                </label>
                <input
                  id="profile-full-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    setFeedback(null);
                  }}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-indigo-200/80 bg-white/85 px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] placeholder-slate-400 focus:border-[#4F46E5] focus:outline-none sm:text-sm"
                />
              </div>

              {/* Paste Resume Text + Keyword Extractor (PoC #2) */}
              <div className="space-y-2 rounded-2xl border border-indigo-200/80 bg-white/65 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="resume-text-area"
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#334155]"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#4F46E5]" />
                    Paste Resume Text
                  </label>
                  <button
                    type="button"
                    onClick={handleExtractFromResume}
                    disabled={!resumeText.trim()}
                    className="btn-press inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#2563EB] px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-xs disabled:opacity-50"
                  >
                    <Wand2 className="h-3 w-3" /> Extract Skills
                  </button>
                </div>
                <textarea
                  id="resume-text-area"
                  rows={4}
                  value={resumeText}
                  onChange={(e) => {
                    setResumeText(e.target.value);
                    setExtractMessage(null);
                  }}
                  placeholder="Paste your resume summary, skills, or project experience here (e.g. Built web apps with React, TypeScript, Tailwind CSS, Python, Machine Learning, SQL)..."
                  className="w-full resize-y rounded-xl border border-indigo-200/80 bg-white/85 px-3.5 py-2.5 text-xs leading-relaxed text-[#0F172A] placeholder-slate-400 focus:border-[#4F46E5] focus:outline-none sm:text-[13px]"
                />
                {extractMessage && (
                  <p className="text-[11px] font-semibold text-[#4F46E5]">{extractMessage}</p>
                )}
              </div>

              {/* Skills Chips & Manual Add */}
              <div className="space-y-2.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#334155]">
                  Extracted &amp; Saved Skills ({skills.length})
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkillsFromText(skillInput);
                      }
                    }}
                    placeholder="Add skill (e.g. React, Python, SQL)"
                    className="min-w-0 flex-1 rounded-xl border border-indigo-200/80 bg-white/80 px-3.5 py-2.5 text-xs font-medium text-[#0F172A] placeholder-slate-400 focus:border-[#4F46E5] focus:outline-none sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => addSkillsFromText(skillInput)}
                    className="btn-press inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-white px-3.5 py-2 text-xs font-bold text-[#4F46E5] hover:bg-indigo-50"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </div>

                {skills.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-50/95 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/90"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => handleToggleSkill(skill)}
                          aria-label={`Remove ${skill}`}
                          className="ml-0.5 rounded-full p-0.5 text-emerald-600 hover:bg-emerald-200/60 hover:text-emerald-900"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#64748B]">
                    Paste your resume above or tap quick suggestions below.
                  </p>
                )}

                <div className="pt-1">
                  <p className="mb-1.5 text-[11px] font-semibold text-[#64748B]">Quick Add:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTED_SKILLS.map((sk) => {
                      const active = skills.some((s) => s.toLowerCase() === sk.toLowerCase());
                      return (
                        <button
                          key={sk}
                          type="button"
                          onClick={() => handleToggleSkill(sk)}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                            active
                              ? 'bg-[#4F46E5] text-white'
                              : 'border border-indigo-200/70 bg-white/70 text-[#334155] hover:border-indigo-400 hover:bg-white'
                          }`}
                        >
                          {active ? `✓ ${sk}` : `+ ${sk}`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Preferred Domain (PoC #6) */}
              <div className="space-y-2">
                <label
                  htmlFor="profile-preferred-domain"
                  className="block text-xs font-bold uppercase tracking-wider text-[#334155]"
                >
                  Preferred Domain
                </label>
                <select
                  id="profile-preferred-domain"
                  value={preferredDomain}
                  onChange={(e) => {
                    setPreferredDomain(e.target.value);
                    setFeedback(null);
                  }}
                  className="w-full rounded-xl border border-indigo-200/80 bg-white/85 px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] focus:border-[#4F46E5] focus:outline-none sm:text-sm"
                >
                  {DOMAIN_FILTERS.map((domain) => (
                    <option key={domain} value={domain}>
                      {domain}
                    </option>
                  ))}
                </select>
              </div>

              {/* Preferred Work Mode (PoC #7) */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#334155]">
                  Preferred Work Mode
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {WORK_MODE_FILTERS.map((mode) => {
                    const active = preferredWorkMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          setPreferredWorkMode(mode);
                          setFeedback(null);
                        }}
                        className={`rounded-xl py-2 text-xs font-semibold transition-all ${
                          active
                            ? 'bg-gradient-to-r from-[#7C3AED] to-[#2563EB] text-white shadow-sm'
                            : 'border border-indigo-200/80 bg-white/70 text-[#334155] hover:bg-white'
                        }`}
                      >
                        {mode}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Skill-Gap Preview */}
              {matchPreviews.length > 0 && (
                <div className="space-y-2.5 rounded-2xl border border-indigo-100 bg-white/60 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#4F46E5]">
                    <Target className="h-3.5 w-3.5" /> Live Skill-Gap Preview
                  </div>
                  <div className="space-y-2.5">
                    {matchPreviews.slice(0, 4).map(({ opp, match }) => (
                      <div
                        key={opp.id}
                        className="rounded-xl border border-indigo-100/90 bg-white/80 p-3"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="truncate font-bold text-[#0F172A]">
                            {opp.title}{' '}
                            <span className="font-medium text-[#64748B]">
                              · {opp.companies?.name || 'Company'}
                            </span>
                          </span>
                          <span
                            className={`shrink-0 font-bold ${
                              match.matchPercent >= 70
                                ? 'text-emerald-700'
                                : match.matchPercent >= 40
                                  ? 'text-indigo-700'
                                  : 'text-rose-700'
                            }`}
                          >
                            {match.matchPercent}%
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-indigo-100">
                          <div
                            className={`h-full rounded-full ${
                              match.matchPercent >= 70
                                ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                                : 'bg-gradient-to-r from-[#7C3AED] to-[#2563EB]'
                            }`}
                            style={{ width: `${match.matchPercent}%` }}
                          />
                        </div>
                        {match.missingSkills.length > 0 ? (
                          <p className="mt-1 text-[11px] text-[#475569]">
                            Missing:{' '}
                            <strong className="text-rose-700">
                              {match.missingSkills.join(', ')}
                            </strong>
                          </p>
                        ) : (
                          <p className="mt-1 text-[11px] font-semibold text-emerald-700">
                            Full skill match!
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-indigo-200 bg-white/75 px-5 py-2.5 text-xs font-semibold text-[#334155] hover:bg-white"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-press inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#0EA5E9] px-6 py-2.5 text-xs font-semibold text-white shadow-[0_10px_22px_-6px_rgba(79,70,229,0.5)] disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  {saving ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3">
              {applications.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-indigo-200 bg-white/60 p-8 text-center">
                  <Briefcase className="mx-auto h-8 w-8 text-[#4F46E5]/60" />
                  <p className="mt-3 font-display text-sm font-bold text-[#0F172A]">
                    No applications submitted yet
                  </p>
                  <p className="mt-1 text-xs text-[#475569]">
                    Click <strong>Apply</strong> on any verified opportunity to track it here.
                  </p>
                </div>
              ) : (
                applications.map((app) => {
                  const opp = app.opportunities || oppById[app.opportunity_id] || null;
                  const companyName = opp?.companies?.name || 'Verified Employer';
                  const statusText = app.status || 'Applied';
                  return (
                    <div
                      key={app.id || `${app.user_id}-${app.opportunity_id}`}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-white/80 p-4"
                    >
                      <div className="min-w-0 space-y-1">
                        <h3 className="truncate font-display text-sm font-extrabold text-[#0F172A]">
                          {opp?.title || `Opportunity ${String(app.opportunity_id || '').slice(0, 8)}`}
                        </h3>
                        <p className="text-xs text-[#475569]">
                          {companyName}
                          {opp?.work_mode ? ` · ${opp.work_mode}` : ''}
                          {opp?.stipend_or_salary ? ` · ${opp.stipend_or_salary}` : ''}
                        </p>
                        {app.created_at && (
                          <p className="text-[11px] text-[#64748B]">
                            Applied on{' '}
                            {new Date(app.created_at).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </p>
                        )}
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 ring-1 ring-indigo-200/80">
                        <Sparkles className="h-3 w-3" />
                        {statusText}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
