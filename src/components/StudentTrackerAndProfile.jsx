import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  Pencil,
  Plus,
  Sparkles,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import {
  ApplicationStatusPill,
  CompanyVerificationBadge,
  LocationChip,
  MatchRing,
  WorkModeBadge,
} from './Badges';
import { evaluateJobMatch } from '../utils/matching';

const PIPELINE_STEPS = ['Applied', 'Shortlisted', 'Interview', 'Offer'];

export function StudentApplicationTracker({
  student,
  applications,
  jobs,
  companies,
  onBrowseClick,
}) {
  const [stageFilter, setStageFilter] = useState('All');

  const companyMap = useMemo(() => {
    const map = {};
    for (const c of companies) map[c.company_id] = c;
    return map;
  }, [companies]);

  const jobMap = useMemo(() => {
    const map = {};
    for (const j of jobs) map[j.job_id] = j;
    return map;
  }, [jobs]);

  const myApps = useMemo(() => {
    return applications
      .filter((a) => a.student_id === student.student_id)
      .map((app) => {
        const job = jobMap[app.job_id];
        const company = job ? companyMap[job.company_id] : null;
        return { ...app, job, company };
      });
  }, [applications, student.student_id, jobMap, companyMap]);

  const filteredApps = useMemo(() => {
    if (stageFilter === 'All') return myApps;
    return myApps.filter((a) => a.status === stageFilter);
  }, [myApps, stageFilter]);

  return (
    <div className="space-y-6 pb-8">
      {/* Editorial Banner + Pipeline Metrics */}
      <section className="panel-enter glass-panel relative grid grid-cols-1 gap-6 overflow-hidden rounded-3xl p-6 sm:p-8 lg:grid-cols-[1.5fr_1fr] lg:items-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#1677FF]/20 blur-3xl"
        />
        <div className="relative space-y-2.5">
          <span className="status-accent inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
            <Clock className="h-3.5 w-3.5 text-[#00BFFF]" /> Real-Time Candidate Pipeline
          </span>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            <span className="text-[var(--text-main)]">Application </span>
            <span className="text-gradient-brand">Tracker</span>
          </h1>
          <p className="max-w-xl text-sm text-[var(--text-secondary)]">
            Track live recruitment stage updates across Applied, Shortlisted, Interview, Offer, and Rejected with recruiter notes.
          </p>
        </div>

        <div className="relative grid grid-cols-4 gap-2.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4 text-center">
          {[
            { label: 'Total', val: myApps.length, accent: false },
            {
              label: 'Shortlisted',
              val: myApps.filter((a) => a.status === 'Shortlisted').length,
              accent: false,
            },
            {
              label: 'Interview',
              val: myApps.filter((a) => a.status === 'Interview').length,
              accent: true,
            },
            { label: 'Offer', val: myApps.filter((a) => a.status === 'Offer').length, accent: true },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl bg-[var(--bg-secondary)] px-2 py-2.5">
              <p
                className={`font-mono-num font-display text-xl font-extrabold ${
                  stat.accent ? 'text-[var(--accent-text)]' : 'text-[var(--text-main)]'
                }`}
              >
                {stat.val}
              </p>
              <p className="mt-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Stage Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5 shadow-xs">
        <span className="text-xs font-semibold text-[var(--text-secondary)]">
          Showing <strong className="font-mono-num text-[var(--text-main)]">{filteredApps.length}</strong> application{filteredApps.length === 1 ? '' : 's'}
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {['All', 'Applied', 'Shortlisted', 'Interview', 'Offer', 'Rejected'].map((stage) => (
            <button
              key={stage}
              type="button"
              onClick={() => setStageFilter(stage)}
              className={`btn-press rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                stageFilter === stage
                  ? 'btn-accent text-white'
                  : 'btn-secondary text-[var(--text-secondary)] hover:text-[var(--text-main)]'
              }`}
            >
              {stage}
            </button>
          ))}
        </div>
      </div>

      {filteredApps.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-card)] p-12 text-center">
          <Clock className="mx-auto h-8 w-8 text-[var(--text-secondary)]" />
          <h3 className="mt-3 font-display text-base font-bold text-[var(--text-main)]">
            No applications in &ldquo;{stageFilter}&rdquo;
          </h3>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Explore verified opportunities and apply with instant eligibility checks.
          </p>
          <button
            type="button"
            onClick={onBrowseClick}
            className="btn-accent mt-4 rounded-xl px-4 py-2 text-xs font-bold"
          >
            Explore Opportunities
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApps.map((app) => {
            const isRejected = app.status === 'Rejected';
            const normalizedStatus = app.status === 'Selected' ? 'Offer' : app.status;
            const activeStepIndex = PIPELINE_STEPS.indexOf(normalizedStatus);

            return (
              <div
                key={app.application_id}
                className="panel-enter rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 shadow-xs"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-color)] pb-4 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-bold shadow-xs ${
                        app.company?.logo_color || 'bg-[var(--bg-input)] text-[var(--text-main)]'
                      }`}
                    >
                      {app.company?.logo_initials}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-[var(--text-secondary)]">
                          {app.company?.name}
                        </span>
                        <CompanyVerificationBadge status={app.company?.verified_status} compact />
                      </div>
                      <h2 className="mt-0.5 font-display text-base font-bold text-[var(--text-main)]">
                        {app.job?.title}
                      </h2>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2.5 text-xs text-[var(--text-secondary)]">
                        {app.job && <WorkModeBadge mode={app.job.work_mode} />}
                        {app.job && <LocationChip city={app.job.city} district={app.job.district} />}
                        <span className="font-mono-num">Applied {app.applied_date}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <ApplicationStatusPill status={app.status} />
                  </div>
                </div>

                {/* 5-Stage Visual Stepper */}
                <div className="mt-5">
                  {isRejected ? (
                    <div className="status-red flex items-center gap-3 rounded-xl px-4 py-3 text-xs">
                      <XCircle className="h-5 w-5 shrink-0" />
                      <div>
                        <span className="font-bold">Application Closed (Rejected):</span>{' '}
                        {app.recruiter_note}
                      </div>
                    </div>
                  ) : (
                    <div className="relative rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-4">
                      <div className="grid grid-cols-4 gap-2">
                        {PIPELINE_STEPS.map((step, idx) => {
                          const completed = idx <= activeStepIndex;
                          const isCurrent = idx === activeStepIndex;
                          return (
                            <div key={step} className="relative flex flex-col items-center text-center">
                              {idx < PIPELINE_STEPS.length - 1 && (
                                <span
                                  aria-hidden="true"
                                  className={`absolute top-4 left-1/2 h-0.5 w-full ${
                                    idx < activeStepIndex
                                      ? 'bg-[var(--accent)]'
                                      : 'bg-[var(--border-color)]'
                                  }`}
                                />
                              )}
                              <span
                                className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold transition-all ${
                                  isCurrent
                                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] ring-4 ring-[var(--accent-soft-bg)]'
                                    : completed
                                      ? 'border-[var(--badge-emerald-border)] bg-[var(--badge-emerald-bg)] text-[var(--badge-emerald-text)]'
                                      : 'border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
                                }`}
                              >
                                {completed && !isCurrent ? (
                                  <Check className="h-4 w-4" />
                                ) : (
                                  idx + 1
                                )}
                              </span>
                              <span
                                className={`mt-2 text-xs font-bold ${
                                  isCurrent
                                    ? 'text-[var(--accent-text)]'
                                    : completed
                                      ? 'text-[var(--text-main)]'
                                      : 'text-[var(--text-secondary)]'
                                }`}
                              >
                                {step}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Latest Recruiter Update + Audit Trail */}
                <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5 md:grid-cols-12">
                  <div className="md:col-span-5">
                    <div className="text-[11px] font-bold tracking-wide text-[var(--text-secondary)] uppercase">
                      Latest Recruiter Update
                    </div>
                    <p className="mt-1 text-xs leading-relaxed font-medium text-[var(--text-main)]">
                      {app.recruiter_note}
                    </p>
                  </div>
                  <div className="border-t border-[var(--border-color)] pt-3 md:col-span-7 md:border-t-0 md:border-l md:pt-0 md:pl-4">
                    <div className="text-[11px] font-bold tracking-wide text-[var(--text-secondary)] uppercase">
                      Stage Timeline
                    </div>
                    <div className="mt-1.5 space-y-1.5">
                      {(app.timeline || []).map((event, idx) => (
                        <div key={idx} className="flex items-start justify-between gap-3 text-xs">
                          <span className="text-[var(--text-secondary)]">
                            <strong className="font-semibold text-[var(--text-main)]">{event.stage}:</strong>{' '}
                            {event.note || 'Status recorded.'}
                          </span>
                          <span className="font-mono-num shrink-0 text-[11px] text-[var(--text-secondary)]">
                            {event.date}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const SUGGESTED_SKILLS = ['Vector DBs', 'PostgreSQL', 'Docker', 'Next.js', 'Kubernetes', 'Figma', 'Cloud Security', 'Tailwind CSS'];

export function StudentProfileLab({ student, onUpdateStudent, jobs = [], companies = [], onNotify }) {
  const [newSkill, setNewSkill] = useState('');
  const [targetJobId, setTargetJobId] = useState(jobs[0]?.job_id || '');
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(student?.name || '');
  const [savingName, setSavingName] = useState(false);
  const [nameError, setNameError] = useState('');

  useEffect(() => {
    if (!editingName) {
      setNameDraft(student?.name || '');
    }
  }, [student?.name, editingName]);

  if (!student) {
    return (
      <div className="mx-auto my-8 max-w-lg rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-8 text-center">
        <h2 className="font-display text-xl font-bold text-[var(--text-main)]">Please sign in</h2>
        <p className="mt-2 text-xs text-[var(--text-secondary)]">
          Sign in to view and edit your student profile, name, and skills.
        </p>
      </div>
    );
  }

  const handleSaveName = async () => {
    const clean = nameDraft.trim();
    if (clean.length < 2) {
      setNameError('Full name must be at least 2 characters.');
      onNotify?.('Full name must be at least 2 characters.');
      return;
    }
    setNameError('');
    if (clean === student.name) {
      setEditingName(false);
      return;
    }
    setSavingName(true);
    try {
      await onUpdateStudent({ ...student, name: clean });
      setEditingName(false);
    } catch (err) {
      const msg = err?.message || 'Unable to save your name.';
      setNameError(msg);
      onNotify?.(msg);
    } finally {
      setSavingName(false);
    }
  };

  const handleAddSkill = (skillToAdd) => {
    const clean = skillToAdd.trim();
    if (!clean) return;
    if (student.skills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      onNotify(`${clean} is already in your skill profile.`);
      return;
    }
    onUpdateStudent({ ...student, skills: [...student.skills, clean] });
    setNewSkill('');
    onNotify(`Added "${clean}" — Smart Match scores recalculated.`);
  };

  const handleRemoveSkill = (skillToRemove) => {
    onUpdateStudent({
      ...student,
      skills: student.skills.filter((s) => s !== skillToRemove),
    });
  };

  const targetJob = jobs.find((j) => j.job_id === targetJobId) || jobs[0];
  const targetCompany = companies.find((c) => c.company_id === targetJob?.company_id);
  const analysis = targetJob ? evaluateJobMatch(student, targetJob) : null;

  return (
    <div className="space-y-6 pb-8">
      <section className="panel-enter glass-panel relative grid grid-cols-1 gap-6 overflow-hidden rounded-3xl p-6 sm:p-8 lg:grid-cols-[1.5fr_1fr] lg:items-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#812BFF]/20 blur-3xl"
        />
        <div className="relative space-y-2.5">
          <span className="status-accent inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
            <Sparkles className="h-3.5 w-3.5 text-[#00BFFF]" /> Interactive Skill &amp; Resume Optimizer
          </span>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            <span className="text-[var(--text-main)]">Skill Gap &amp; </span>
            <span className="text-gradient-brand">Profile Lab</span>
          </h1>
          <p className="max-w-xl text-sm text-[var(--text-secondary)]">
            Compare your skills against target roles, get micro-learning recommendations, and tune your CGPA or batch live.
          </p>
        </div>

        <div className="relative grid grid-cols-3 gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4 text-center">
          <div>
            <p className="font-mono-num font-display text-2xl font-extrabold text-[var(--accent-text)]">
              {student.skills.length}
            </p>
            <p className="text-[11px] font-medium text-[var(--text-secondary)]">Indexed Skills</p>
          </div>
          <div>
            <p className="font-mono-num font-display text-2xl font-extrabold text-[var(--text-main)]">
              {student.cgpa.toFixed(1)}
            </p>
            <p className="text-[11px] font-medium text-[var(--text-secondary)]">Current CGPA</p>
          </div>
          <div>
            <p className="font-mono-num font-display text-2xl font-extrabold text-[var(--text-main)]">
              {analysis ? `${analysis.matchPercentage}%` : '—'}
            </p>
            <p className="text-[11px] font-medium text-[var(--text-secondary)]">Target Match</p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Editable Student Academic & Skills Profile */}
        <div className="space-y-5 lg:col-span-6">
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 shadow-xs sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
                  Academic Profile &amp; Preferences
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Changes update your Eligibility &amp; Smart Match % across all live opportunities.
                </p>
              </div>
              <span className="status-accent rounded-full px-2.5 py-1 text-xs font-semibold">
                Live Sync
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-[var(--text-secondary)]">Full Name</label>
                  {!editingName && (
                    <button
                      type="button"
                      onClick={() => {
                        setNameDraft(student.name || '');
                        setEditingName(true);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--accent-text)] hover:underline"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                  )}
                </div>
                {editingName ? (
                  <div className="mt-1 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        autoFocus
                        disabled={savingName}
                        value={nameDraft}
                        onChange={(e) => {
                          setNameDraft(e.target.value);
                          setNameError('');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleSaveName();
                          } else if (e.key === 'Escape') {
                            setNameDraft(student.name || '');
                            setNameError('');
                            setEditingName(false);
                          }
                        }}
                        className="min-w-0 flex-1 rounded-xl border border-[var(--accent)] bg-[var(--bg-card)] px-3 py-2 text-sm text-[var(--text-main)] focus:outline-none disabled:opacity-60"
                      />
                      <button
                        type="button"
                        disabled={savingName}
                        onClick={handleSaveName}
                        aria-label="Save full name"
                        className="btn-accent rounded-xl px-2.5 py-2 text-xs font-bold disabled:opacity-60"
                      >
                        {savingName ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        type="button"
                        disabled={savingName}
                        onClick={() => {
                          setNameDraft(student.name || '');
                          setNameError('');
                          setEditingName(false);
                        }}
                        aria-label="Cancel name edit"
                        className="btn-secondary rounded-xl px-2 py-2 text-xs font-semibold disabled:opacity-60"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {nameError && (
                      <p className="text-[11px] font-semibold text-rose-600">{nameError}</p>
                    )}
                  </div>
                ) : (
                  <div className="mt-1 flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm font-semibold text-[var(--text-main)]">
                    <span className="truncate">{student.name}</span>
                  </div>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">Degree &amp; Branch</label>
                <input
                  type="text"
                  value={student.degree}
                  onChange={(e) => onUpdateStudent({ ...student, degree: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)] focus:border-[var(--accent)] focus:bg-[var(--bg-card)] focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-[var(--text-secondary)]">Current CGPA</label>
                  <span className="font-mono-num text-xs font-bold text-[var(--accent-text)]">
                    {student.cgpa.toFixed(1)} / 10.0
                  </span>
                </div>
                <input
                  type="range"
                  min="5.0"
                  max="10.0"
                  step="0.1"
                  value={student.cgpa}
                  onChange={(e) =>
                    onUpdateStudent({ ...student, cgpa: parseFloat(e.target.value) })
                  }
                  className="mt-2 w-full accent-[var(--accent)]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">Graduating Batch</label>
                <select
                  value={student.batch}
                  onChange={(e) =>
                    onUpdateStudent({ ...student, batch: parseInt(e.target.value, 10) })
                  }
                  className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)] focus:border-[var(--accent)] focus:bg-[var(--bg-card)] focus:outline-none"
                >
                  {[2025, 2026, 2027, 2028].map((b) => (
                    <option key={b} value={b}>
                      Batch of {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">Preferred City</label>
                <div className="relative mt-1">
                  <MapPin className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <input
                    type="text"
                    value={student.city}
                    onChange={(e) => onUpdateStudent({ ...student, city: e.target.value })}
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] py-2 pr-3 pl-8 text-sm text-[var(--text-main)] focus:border-[var(--accent)] focus:bg-[var(--bg-card)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">District</label>
                <input
                  type="text"
                  value={student.district}
                  onChange={(e) => onUpdateStudent({ ...student, district: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)] focus:border-[var(--accent)] focus:bg-[var(--bg-card)] focus:outline-none"
                />
              </div>
            </div>

            {/* Skills Manager */}
            <div className="mt-6 border-t border-[var(--border-color)] pt-5">
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">Verified Skills</label>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {student.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-color)] bg-[var(--bg-input)] px-2.5 py-1 text-xs font-semibold text-[var(--text-main)]"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      aria-label={`Remove ${skill}`}
                      className="rounded p-0.5 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-main)]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAddSkill(newSkill);
                }}
                className="mt-3 flex gap-2"
              >
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Add a skill (e.g. TypeScript, PostgreSQL)"
                  className="flex-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent)] focus:bg-[var(--bg-card)] focus:outline-none"
                />
                <button
                  type="submit"
                  className="btn-accent inline-flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-bold"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </form>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-[var(--text-secondary)]">Quick add:</span>
                {SUGGESTED_SKILLS.filter((s) => !student.skills.includes(s)).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleAddSkill(s)}
                    className="btn-press rounded-md border border-[var(--border-color)] bg-[var(--bg-secondary)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-main)] transition-colors hover:border-[var(--accent)]"
                  >
                    + {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Resume Upload Card */}
            <div className="mt-6 flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--bg-input)] text-[var(--accent-text)]">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[var(--text-main)]">
                    {student.resume_filename || 'No resume PDF attached'}
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    {student.resume_filename
                      ? `Attached locally · Updated ${student.resume_updated || 'recently'} (matching uses profile skills)`
                      : 'Attach a filename for reference (matching uses profile skills)'}
                  </div>
                </div>
              </div>
              <label className="btn-press inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-1.5 text-xs font-semibold text-[var(--text-main)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--bg-card)]">
                <Upload className="h-3.5 w-3.5" />
                {student.resume_filename ? 'Replace PDF' : 'Attach PDF'}
                <input
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const today = new Date().toISOString().slice(0, 10);
                      onUpdateStudent({
                        ...student,
                        resume_filename: file.name,
                        resume_updated: today,
                      });
                      onNotify(`Attached "${file.name}" locally. Keep your profile skills updated for accurate matching.`);
                    }
                  }}
                />
              </label>
            </div>
          </div>
        </div>

        {/* Right: Interactive Skill Gap & Resume Optimizer */}
        <div className="space-y-5 lg:col-span-6">
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[var(--accent-text)]" />
              <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
                Role-Targeted Resume &amp; Skill Gap Lab
              </h2>
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Select any open role to benchmark your resume and simulate adding missing skills.
            </p>

            <div className="mt-4">
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">Target Role</label>
              <select
                value={targetJob?.job_id || ''}
                onChange={(e) => setTargetJobId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-input)] px-3 py-2 text-sm font-medium text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
              >
                {jobs
                  .filter((j) => !j.is_archived)
                  .map((j) => {
                    const comp = companies.find((c) => c.company_id === j.company_id);
                    return (
                      <option key={j.job_id} value={j.job_id}>
                        {j.title} — {comp?.name}
                      </option>
                    );
                  })}
              </select>
            </div>

            {analysis && targetJob && (
              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
                  <div>
                    <div className="text-xs font-semibold text-[var(--text-secondary)]">
                      {targetCompany?.name} · {targetJob.title}
                    </div>
                    <div className="mt-1 text-sm font-bold text-[var(--text-main)]">
                      {analysis.isEligible ? 'Eligible to Apply' : 'Eligibility Threshold Not Met'}
                    </div>
                    <div className="mt-1 text-xs text-[var(--text-secondary)]">
                      Min CGPA {targetJob.eligibility_criteria.min_cgpa} · Batches{' '}
                      {targetJob.eligibility_criteria.eligible_batches.join(', ')}
                    </div>
                  </div>
                  <MatchRing percentage={analysis.matchPercentage} size={56} />
                </div>

                {/* Visual Side-by-Side Skill Comparison */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--badge-emerald-text)]">
                      Matched Skills ({analysis.matchedSkills.length})
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {analysis.matchedSkills.length > 0 ? (
                        analysis.matchedSkills.map((skill) => (
                          <span
                            key={skill}
                            className="status-emerald rounded-md px-2 py-0.5 text-[11px] font-semibold"
                          >
                            ✓ {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-[var(--text-secondary)]">None matched yet</span>
                      )}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--badge-amber-text)]">
                      Skills To Add ({analysis.missingSkills.length})
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {analysis.missingSkills.length > 0 ? (
                        analysis.missingSkills.map((skill) => (
                          <span
                            key={skill}
                            className="status-amber rounded-md px-2 py-0.5 text-[11px] font-semibold"
                          >
                            + {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs font-semibold text-[var(--badge-emerald-text)]">
                          100% aligned!
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold tracking-wide text-[var(--text-secondary)] uppercase">
                    Recommended Learning Actions ({analysis.missingSkills.length})
                  </h3>
                  {analysis.missingSkills.length === 0 ? (
                    <div className="status-emerald mt-2 flex items-center gap-2 rounded-xl p-3 text-xs font-medium">
                      <Check className="h-4 w-4" />
                      You match every required skill for this posting!
                    </div>
                  ) : (
                    <div className="mt-2 space-y-2">
                      {analysis.learningSuggestions.map((item) => (
                        <div
                          key={item.skill}
                          className="status-amber flex items-center justify-between gap-3 rounded-xl p-3"
                        >
                          <div className="flex items-start gap-2.5">
                            <BookOpen className="mt-0.5 h-4 w-4 shrink-0" />
                            <div>
                              <div className="text-xs font-bold text-[var(--text-main)]">
                                {item.skill}{' '}
                                <span className="font-mono-num font-normal text-[var(--text-secondary)]">
                                  ({item.duration})
                                </span>
                              </div>
                              <div className="text-xs text-[var(--text-secondary)]">{item.resource}</div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleAddSkill(item.skill)}
                            className="btn-accent shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold"
                          >
                            + Mark Learned
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="text-xs font-bold tracking-wide text-[var(--text-secondary)] uppercase">
                    Recommended Resume Bullet Keywords
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {analysis.resumeKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] px-2.5 py-1 text-xs font-medium text-[var(--text-main)]"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
