import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  CalendarClock,
  CheckCircle2,
  Globe,
  Heart,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Monitor,
  Play,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Target,
  Users,
  X,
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

const AVATARS = [
  { src: '/images/linen-avatar-1.webp', alt: 'THIRAN X member Priya' },
  { src: '/images/linen-avatar-2.webp', alt: 'THIRAN X member Arjun' },
  { src: '/images/linen-avatar-3.webp', alt: 'THIRAN X member Meera' },
  { src: '/images/linen-avatar-4.webp', alt: 'THIRAN X member Rohan' },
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
}) {
  const [query, setQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [workMode, setWorkMode] = useState('all');
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const companyMap = useMemo(
    () => Object.fromEntries(companies.map((c) => [c.company_id, c])),
    [companies]
  );

  const featuredJobs = useMemo(() => {
    const priority = { 'comp-google': 1, 'comp-microsoft': 2, 'comp-amazon': 3, 'comp-tcs': 4 };
    return jobs
      .filter((j) => !j.is_archived && !j.is_internship && !isJobExpired(j.expiry_date))
      .map((j) => ({ ...j, company: companyMap[j.company_id] }))
      .sort((a, b) => (priority[a.company_id] || 99) - (priority[b.company_id] || 99))
      .slice(0, 4);
  }, [jobs, companyMap]);

  const featuredInternships = useMemo(() => {
    const priority = { 'comp-google': 1, 'comp-microsoft': 2, 'comp-amazon': 3, 'comp-tcs': 4 };
    return jobs
      .filter((j) => !j.is_archived && j.is_internship && !isJobExpired(j.expiry_date))
      .map((j) => ({ ...j, company: companyMap[j.company_id] }))
      .sort((a, b) => (priority[a.company_id] || 99) - (priority[b.company_id] || 99))
      .slice(0, 4);
  }, [jobs, companyMap]);

  const featuredCompanies = useMemo(() => {
    const priority = { 'comp-google': 1, 'comp-microsoft': 2, 'comp-amazon': 3, 'comp-tcs': 4 };
    return [...companies]
      .sort((a, b) => (priority[a.company_id] || 99) - (priority[b.company_id] || 99))
      .slice(0, 4);
  }, [companies]);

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
    <div className="relative min-h-screen w-full overflow-x-hidden bg-transparent text-[#0F172A]">
      {/* Full-bleed viewport corner 3D glossy bubbles + orbital arcs & sparkles matching reference image */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none">
        {/* Iridescent ambient cloud blooms */}
        <div
          className="absolute top-[-12%] right-[-6%] h-[460px] w-[540px] rounded-full opacity-55 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(56,189,248,0.34) 0%, rgba(99,102,241,0.22) 48%, transparent 76%)',
          }}
        />
        <div
          className="absolute bottom-[-16%] right-[10%] h-[460px] w-[600px] rounded-full opacity-55 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(232,121,249,0.34) 0%, rgba(139,92,246,0.28) 46%, rgba(56,189,248,0.16) 72%, transparent 84%)',
          }}
        />
        {/* Delicate orbital curves */}
        <svg viewBox="0 0 1440 900" fill="none" preserveAspectRatio="none" className="absolute inset-0 h-full w-full opacity-55">
          <defs>
            <linearGradient id="home-orb-arc-1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="48%" stopColor="#a78bfa" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.18" />
            </linearGradient>
            <linearGradient id="home-orb-arc-2" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#e879f9" stopOpacity="0.45" />
              <stop offset="55%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#60a5fa" stopOpacity="0.28" />
            </linearGradient>
          </defs>
          <path d="M 880 -40 C 1020 260, 1280 280, 1480 180" stroke="url(#home-orb-arc-1)" strokeWidth="1.6" />
          <path d="M 520 960 C 810 710, 1180 680, 1500 840" stroke="url(#home-orb-arc-2)" strokeWidth="1.8" />
        </svg>
        {/* Crisp 4-point star sparkles */}
        <svg viewBox="0 0 24 24" className="absolute top-[11%] right-[24%] h-4 w-4 text-white/90 drop-shadow-xs">
          <path d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 24 24" className="absolute bottom-[16%] right-[22%] h-4 w-4 text-white/90 drop-shadow-xs">
          <path d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 24 24" className="absolute bottom-[28%] left-[18%] h-3 w-3 text-white/85 drop-shadow-xs">
          <path d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z" fill="currentColor" />
        </svg>
        {/* Top-left airy lavender bubble */}
        <span
          className="hero-float-b absolute -top-12 -left-10 h-36 w-36 rounded-full opacity-60 sm:h-44 sm:w-44"
          style={{
            background:
              'radial-gradient(circle at 32% 30%, rgba(255,255,255,0.92) 0%, rgba(216,180,254,0.52) 38%, rgba(165,180,252,0.34) 72%, rgba(129,140,248,0.18) 100%)',
            boxShadow:
              'inset 2px 3px 14px rgba(255,255,255,0.9), inset -6px -10px 22px rgba(124,58,237,0.16), 0 14px 36px -12px rgba(99,102,241,0.2)',
          }}
        />
        {/* Top-right glossy sky-blue / electric-blue corner sphere */}
        <span
          className="hero-float-a absolute -top-14 -right-12 h-48 w-48 rounded-full sm:h-64 sm:w-64"
          style={{
            background:
              'radial-gradient(circle at 30% 28%, rgba(224,242,254,0.95) 0%, rgba(96,165,250,0.82) 34%, rgba(79,70,229,0.72) 74%, rgba(124,58,237,0.45) 100%)',
            boxShadow:
              'inset 4px 6px 20px rgba(255,255,255,0.85), inset -10px -14px 28px rgba(49,46,129,0.26), 0 18px 44px -14px rgba(37,99,235,0.32)',
          }}
        />
        {/* Mid-right soft violet-rose orb */}
        <span
          className="hero-float-b absolute top-[44%] -right-10 h-28 w-28 rounded-full opacity-80 sm:h-40 sm:w-40"
          style={{
            background:
              'radial-gradient(circle at 28% 28%, rgba(255,255,255,0.9) 0%, rgba(232,121,249,0.52) 36%, rgba(139,92,246,0.52) 74%, rgba(79,70,229,0.28) 100%)',
            boxShadow:
              'inset 2px 4px 14px rgba(255,255,255,0.82), inset -6px -8px 20px rgba(109,40,217,0.22), 0 16px 38px -12px rgba(147,51,234,0.24)',
          }}
        />
        {/* Bottom-left luminous blue-violet corner sphere */}
        <span
          className="hero-float-a absolute -bottom-16 -left-14 h-52 w-52 rounded-full sm:h-68 sm:w-68"
          style={{
            background:
              'radial-gradient(circle at 32% 28%, rgba(240,249,255,0.95) 0%, rgba(147,197,253,0.78) 32%, rgba(129,140,248,0.68) 68%, rgba(168,85,247,0.42) 100%)',
            boxShadow:
              'inset 4px 6px 20px rgba(255,255,255,0.9), inset -10px -14px 26px rgba(67,56,202,0.24), 0 18px 46px -14px rgba(79,70,229,0.28)',
          }}
        />
        {/* Bottom center-right huge iridescent magenta-violet dome bubble */}
        <span
          className="hero-float-b absolute -bottom-28 right-[8%] h-72 w-72 rounded-full opacity-85 sm:-bottom-36 sm:h-96 sm:w-96"
          style={{
            background:
              'radial-gradient(circle at 46% 24%, rgba(255,255,255,0.88) 0%, rgba(240,171,252,0.66) 28%, rgba(168,85,247,0.62) 56%, rgba(99,102,241,0.52) 82%, rgba(59,130,246,0.28) 100%)',
            boxShadow:
              'inset 0 8px 26px rgba(255,255,255,0.9), inset 0 -18px 34px rgba(91,33,182,0.24), 0 -10px 44px -10px rgba(192,38,211,0.25)',
          }}
        />
        {/* Delicate floating micro-bubbles */}
        <span
          className="hero-float-a absolute top-[14%] left-[12%] h-7 w-7 rounded-full opacity-70 sm:h-9 sm:w-9"
          style={{
            background:
              'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.95) 0%, rgba(196,181,253,0.62) 55%, rgba(129,140,248,0.35) 100%)',
            boxShadow: 'inset 1px 2px 6px rgba(255,255,255,0.95)',
          }}
        />
        <span
          className="hero-float-b absolute bottom-[22%] right-[16%] h-5 w-5 rounded-full opacity-75 sm:h-6 sm:w-6"
          style={{
            background:
              'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.95) 0%, rgba(232,121,249,0.6) 55%, rgba(99,102,241,0.4) 100%)',
            boxShadow: 'inset 1px 2px 5px rgba(255,255,255,0.92)',
          }}
        />
      </div>

      {/* True full-bleed portal stage across ALL viewports (never stacks the artwork below) */}
      <div className="relative z-10 flex min-h-[100svh] w-full flex-col justify-between overflow-hidden lg:block lg:h-screen lg:min-h-[680px]">
        {/* High-resolution 2K isolated 3D Portal Scene — ALWAYS visible behind content */}
        <img
          src="/images/linen-hero-portal.webp"
          alt="Young seeker running up glowing EXPLORE LEARN APPLY GROW steps into a futuristic THIRAN X portal"
          aria-hidden="true"
          loading="eager"
          decoding="sync"
          fetchpriority="high"
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-[74%_26%] sm:object-[70%_center] lg:object-[68%_center]"
        />

        {/* Adaptive atmospheric wash for razor-sharp typography while keeping runner & portal vivid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(108deg,rgba(244,240,253,0.86)_0%,rgba(238,240,254,0.58)_52%,rgba(232,236,254,0.18)_100%)] sm:bg-[linear-gradient(96deg,rgba(243,239,254,0.84)_0%,rgba(238,240,254,0.56)_44%,rgba(238,240,254,0.14)_68%,transparent_86%)] lg:inset-auto lg:top-0 lg:bottom-20 lg:left-0 lg:w-[46%] lg:bg-gradient-to-r lg:from-[#F3EFFE]/74 lg:via-[#EEF0FE]/42 lg:to-transparent"
        />

        {/* 1. TRANSPARENT NAVIGATION BAR (No round border, no underline active on Home) */}
        <header className="relative z-30 shrink-0 px-3 pt-2.5 sm:px-6 sm:pt-3.5 lg:absolute lg:top-[2.15%] lg:right-[2.5%] lg:left-[2.5%] lg:p-0">
          <div className="flex items-center justify-between bg-transparent px-2 py-2.5 sm:px-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="btn-press flex items-center text-left focus:outline-none"
            >
              <span className="font-display text-xl font-extrabold tracking-tight text-[#0F172A] sm:text-[22px]">
                THIRAN{' '}
                <span className="bg-gradient-to-br from-[#812BFF] via-[#4F46E5] to-[#06B6D4] bg-clip-text text-transparent">
                  X
                </span>
              </span>
            </button>

            <nav
              aria-label="Primary navigation"
              className="hidden items-center text-sm font-medium text-[#334155] md:flex"
            >
              <button
                type="button"
                onClick={() => onNavigate('jobs')}
                className="px-4 py-1 transition-colors hover:text-[#0F172A] lg:px-5"
              >
                Jobs
              </button>
              <span aria-hidden="true" className="h-4 w-px bg-slate-300/85" />
              <button
                type="button"
                onClick={() => onNavigate('internships')}
                className="px-4 py-1 transition-colors hover:text-[#0F172A] lg:px-5"
              >
                Internships
              </button>
              <span aria-hidden="true" className="h-4 w-px bg-slate-300/85" />
              <button
                type="button"
                onClick={() => onNavigate('companies')}
                className="px-4 py-1 transition-colors hover:text-[#0F172A] lg:px-5"
              >
                Companies
              </button>
              <span aria-hidden="true" className="h-4 w-px bg-slate-300/85" />
              <button
                type="button"
                onClick={() => onNavigate('career-tools')}
                className="px-4 py-1 transition-colors hover:text-[#0F172A] lg:px-5"
              >
                Explore Tools
              </button>
              <span aria-hidden="true" className="h-4 w-px bg-slate-300/85" />
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="px-4 py-1 transition-colors hover:text-[#0F172A] lg:px-5"
              >
                About Us
              </button>
            </nav>

            <div className="flex items-center gap-3 sm:gap-5">
              {session ? (
                <div className="flex items-center gap-2 sm:gap-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigate(`${session.role}-portal`)}
                    className="btn-press inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#06B6D4] px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-[0_8px_22px_-6px_rgba(79,70,229,0.5)] sm:px-4 sm:py-2 sm:text-xs"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    <span className="capitalize">{session.role} Portal</span>
                  </button>
                  <button
                    type="button"
                    onClick={onLogout}
                    title="Logout"
                    className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/50 bg-transparent text-slate-700 backdrop-blur-[2px] transition-colors hover:border-red-300 hover:bg-white/15 hover:text-red-500 sm:inline-flex"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <>
                  <div className="hidden items-center gap-4 sm:flex lg:gap-5">
                    <button
                      type="button"
                      onClick={() => onNavigate('login')}
                      className="text-sm font-medium text-[#1E293B] transition-colors hover:text-[#4F46E5]"
                    >
                      Log in
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('signup')}
                      className="btn-press inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#8B2CF5] via-[#4F46E5] to-[#06B6D4] px-5 py-2 text-xs font-semibold text-white shadow-[0_10px_26px_-6px_rgba(79,70,229,0.56),inset_0_1px_0_rgba(255,255,255,0.4)] transition-all hover:brightness-105 sm:text-sm"
                    >
                      Create profile <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('signup')}
                    className="btn-press inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#8B2CF5] via-[#4F46E5] to-[#06B6D4] px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-[0_8px_20px_-6px_rgba(79,70,229,0.52)] sm:hidden"
                  >
                    Create profile <ArrowRight className="h-3 w-3" />
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="Toggle navigation menu"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/60 bg-white/25 text-[#0F172A] backdrop-blur-md md:hidden"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="mt-2 rounded-3xl border border-white/50 bg-white/10 p-4 shadow-lg backdrop-blur-lg md:hidden">
              <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-[#0F172A]">
                {[
                  { id: 'jobs', label: 'Jobs' },
                  { id: 'internships', label: 'Internships' },
                  { id: 'companies', label: 'Companies' },
                  { id: 'career-tools', label: 'Explore Tools' },
                  { id: 'about', label: 'About Us' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`rounded-xl border border-white/45 bg-transparent px-3 py-2.5 text-left transition-colors hover:bg-white/15 ${
                      item.id === 'about' ? 'col-span-2' : ''
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              {!session && (
                <div className="mt-3 flex gap-2 border-t border-white/40 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('login');
                      setMobileMenuOpen(false);
                    }}
                    className="flex-1 rounded-full border border-white/55 bg-transparent py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-white/15"
                  >
                    Log in
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('signup');
                      setMobileMenuOpen(false);
                    }}
                    className="flex-1 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#0EA5E9] py-2 text-xs font-semibold text-white"
                  >
                    Create profile →
                  </button>
                </div>
              )}
            </div>
          )}
        </header>

        {/* Crisp Interactive Glass Floating Cards & Handwritten Captions (Tablet & Desktop overlay on live scene) */}
        <div className="pointer-events-none hidden sm:block">
          {/* Card 1: Dream Job Loading... */}
          <button
            type="button"
            onClick={() => onNavigate('jobs')}
            className="hero-float-a pointer-events-auto absolute top-[13.5%] right-[4%] z-20 w-[168px] rotate-[5deg] cursor-pointer rounded-2xl border border-white/60 bg-white/18 p-2.5 text-left shadow-[0_14px_32px_-16px_rgba(79,70,229,0.2)] backdrop-blur-md transition-all hover:scale-[1.03] hover:bg-white/28 lg:top-[12.2%] lg:right-auto lg:left-[50.5%] lg:w-[212px] lg:rotate-[6deg] lg:border-white/50 lg:bg-white/10 lg:p-3.5"
          >
            <div className="flex items-center gap-2.5 lg:gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#4F46E5] text-white shadow-sm lg:h-10 lg:w-10">
                <Briefcase className="h-4 w-4 lg:h-5 lg:w-5" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-xs font-bold text-[#0F172A] lg:text-sm">Dream Job</p>
                <p className="text-[10px] font-medium text-[#475569] lg:text-[11px]">Loading...</p>
              </div>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/40 lg:mt-3">
              <div className="h-full w-[62%] rounded-full bg-gradient-to-r from-[#C026D3] via-[#7C3AED] to-[#2563EB] shadow-[0_0_10px_rgba(124,58,237,0.45)]" />
            </div>
          </button>

          {/* Portal script: A Brighter You ♥ */}
          <div className="absolute top-[22.2%] left-[78.2%] z-20 hidden -rotate-6 text-center lg:block">
            <p className="font-script text-[28px] font-bold leading-[0.95] text-[#1E1B4B]/90">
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
            className="hero-float-b pointer-events-auto absolute top-[31%] right-[3%] z-20 flex w-[144px] -rotate-[8deg] cursor-pointer items-center gap-2 rounded-2xl border border-white/60 bg-white/18 px-3 py-2.5 text-left shadow-[0_14px_32px_-16px_rgba(79,70,229,0.2)] backdrop-blur-md transition-all hover:scale-[1.04] hover:bg-white/28 lg:top-[21.5%] lg:right-[2.2%] lg:w-[166px] lg:-rotate-[12deg] lg:gap-2.5 lg:border-white/50 lg:bg-white/10 lg:px-3.5 lg:py-3"
          >
            <BarChart3 className="h-5 w-5 shrink-0 text-[#4F46E5] lg:h-6 lg:w-6" />
            <div className="leading-tight">
              <p className="font-display text-[11px] font-bold text-[#0F172A] lg:text-xs">Skill Up</p>
              <p className="text-[10px] font-medium text-[#475569] lg:text-[11px]">Every Day</p>
            </div>
          </button>

          {/* Card 3: Grow without Limits */}
          <button
            type="button"
            onClick={() => onNavigate('internships')}
            className="hero-float-a pointer-events-auto absolute top-[46%] right-[5%] z-20 flex w-[156px] rotate-[3deg] cursor-pointer items-center gap-2 rounded-2xl border border-white/60 bg-white/18 px-3 py-2.5 text-left shadow-[0_14px_32px_-16px_rgba(79,70,229,0.2)] backdrop-blur-md transition-all hover:scale-[1.04] hover:bg-white/28 lg:top-[49.5%] lg:right-[3%] lg:w-[176px] lg:rotate-[4deg] lg:gap-2.5 lg:border-white/50 lg:bg-white/10 lg:px-4 lg:py-3"
          >
            <Star className="h-5 w-5 shrink-0 fill-[#FACC15] text-[#F59E0B] drop-shadow-xs lg:h-6 lg:w-6" />
            <div className="leading-tight">
              <p className="font-display text-[11px] font-bold text-[#0F172A] lg:text-xs">Grow</p>
              <p className="text-[10px] font-medium text-[#475569] lg:text-[11px]">without Limits</p>
            </div>
          </button>

          {/* Handwritten caption: Same You Bigger Opportunities ↗ */}
          <div className="absolute top-[41%] left-[44.4%] z-20 hidden -rotate-12 text-center lg:block">
            <p className="font-script text-[22px] font-bold leading-[0.95] text-[#1E1B4B]/85">
              Same You
              <br />
              Bigger Opportunities
            </p>
            <svg viewBox="0 0 40 24" className="absolute -top-3 -right-7 h-6 w-9 text-[#334155]" fill="none" aria-hidden="true">
              <path d="M4 18 Q22 4 36 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M30 4 L37 8 L31 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          {/* Handwritten caption bottom-right: Your Next Chapter Starts Here */}
          <div className="absolute right-[3.4%] bottom-[2%] z-20 hidden -rotate-12 text-center lg:block">
            <svg viewBox="0 0 46 26" className="absolute top-6 -left-11 h-6 w-11 text-[#334155]" fill="none" aria-hidden="true">
              <path d="M42 6 Q20 8 5 19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M12 19 L4 20 L8 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p className="font-script text-[25px] font-bold leading-[0.96] text-[#1E1B4B]/90">
              Your
              <br />
              Next Chapter
              <br />
              Starts Here
            </p>
          </div>
        </div>

        {/* 2. LEFT HERO CONTENT */}
        <section className="relative z-20 my-auto px-4 pt-5 pb-3 sm:w-[60%] sm:px-7 sm:py-6 md:w-[56%] lg:my-0 lg:w-[44%] lg:p-0 lg:absolute lg:top-[12%] lg:left-[4.5%]">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/65 bg-white/30 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-[#334155] backdrop-blur-md sm:px-4 sm:py-1.5 sm:text-[11px] lg:border-white/55 lg:bg-transparent lg:backdrop-blur-[2px]">
            <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
              <path
                d="M10 1.5 L11.9 7.4 L17.8 9.2 L11.9 11 L10 17 L8.1 11 L2.2 9.2 L8.1 7.4 Z"
                fill="#6D28D9"
              />
              <circle cx="15.8" cy="4.2" r="1.4" fill="#0EA5E9" />
            </svg>
            <span>MORE THAN JOBS</span>
          </div>

          <h1 className="mt-2.5 font-display text-[2.25rem] font-extrabold leading-[1.04] tracking-[-0.03em] text-[#0F172A] sm:mt-3 sm:text-[2.65rem] md:text-[3rem] xl:mt-4 xl:text-[3.55rem]">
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

          <p className="font-serif-editorial mt-2.5 max-w-[38ch] text-[14px] leading-[1.52] text-[#1E293B] sm:mt-3 sm:max-w-[44ch] sm:text-[15px] lg:text-[#334155] xl:mt-4 xl:text-[17px]">
            Discover jobs and internships from trusted companies,
            <br className="hidden xl:inline" /> check your eligibility, and track your applications —
            <br className="hidden xl:inline" /> all in one place.
          </p>

          <div className="mt-3.5 grid grid-cols-3 gap-2 text-[11px] font-medium text-[#1E293B] sm:mt-4 sm:flex sm:flex-wrap sm:items-center sm:gap-0 sm:divide-x sm:divide-slate-300/85 sm:text-[12.5px] lg:text-[13px] xl:mt-5">
            <div className="flex items-center gap-1.5 sm:gap-2.5 sm:pr-4 lg:pr-5">
              <Zap className="h-4 w-4 shrink-0 fill-[#7C3AED] text-[#7C3AED]" />
              <span className="leading-tight">
                Real
                <br />
                Opportunities
              </span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2.5 sm:px-4 lg:px-5">
              <Users className="h-4 w-4 shrink-0 text-[#1E293B]" />
              <span className="leading-tight">
                Verified
                <br />
                Employers
              </span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2.5 sm:pl-4 lg:pl-5">
              <BarChart3 className="h-4 w-4 shrink-0 text-[#1E293B]" />
              <span className="leading-tight">
                Track
                <br />
                Your Growth
              </span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:gap-3.5 xl:mt-5">
            <button
              type="button"
              onClick={() => onNavigate('jobs')}
              className="btn-press inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0EA5E9] via-[#4F46E5] to-[#9333EA] px-5 py-2.5 text-[13px] font-semibold text-white shadow-[0_12px_30px_-8px_rgba(79,70,229,0.56),inset_0_1px_0_rgba(255,255,255,0.4)] transition-all hover:brightness-105 sm:gap-2.5 sm:px-6 sm:py-3 sm:text-sm"
            >
              Explore opportunities <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>

            <button
              type="button"
              onClick={() => setHowItWorksOpen(true)}
              className="btn-press inline-flex items-center justify-center gap-2 rounded-full border border-white/65 bg-white/25 px-4 py-2.5 text-[13px] font-semibold text-[#0F172A] backdrop-blur-md transition-colors hover:border-indigo-300/80 hover:bg-white/35 sm:gap-2.5 sm:px-5 sm:py-3 sm:text-sm lg:border-white/60 lg:bg-transparent lg:backdrop-blur-[2px] lg:hover:bg-white/15"
            >
              <Play className="h-3 w-3 fill-[#4F46E5] text-[#4F46E5] sm:h-3.5 sm:w-3.5" />
              How it works
            </button>
          </div>

          {/* 4 Standalone High-Res Linen Portrait Avatars + 10K+ Pill */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2.5 sm:mt-4 sm:gap-3 xl:mt-5">
            <div className="flex items-center">
              {AVATARS.map((av) => (
                <img
                  key={av.src}
                  src={av.src}
                  alt={av.alt}
                  className="-ml-2.5 h-8 w-8 rounded-full object-cover ring-2 ring-white first:ml-0 shadow-xs sm:h-10 sm:w-10"
                />
              ))}
              <span className="-ml-2 inline-flex h-8 items-center justify-center rounded-full bg-gradient-to-r from-[#FBCFE8] to-[#E9D5FF] px-2.5 text-[11px] font-extrabold text-[#1E1B4B] ring-2 ring-white shadow-xs sm:h-10 sm:px-3 sm:text-xs">
                10K+
              </span>
            </div>
            <p className="text-[11px] leading-snug font-medium text-[#334155] sm:text-xs sm:text-[#475569]">
              Trusted by 10,000+
              <br />
              job seekers worldwide
            </p>
          </div>
        </section>

        {/* Mobile compact floating glass chips overlaid directly over the live portal scene (no stacked card below) */}
        <div className="relative z-20 flex flex-wrap items-center gap-2 px-4 pb-3 sm:hidden">
          <button
            type="button"
            onClick={() => onNavigate('jobs')}
            className="hero-float-a flex items-center gap-2 rounded-2xl border border-white/65 bg-white/24 px-2.5 py-1.5 text-left backdrop-blur-md hover:bg-white/35"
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
            className="hero-float-b flex items-center gap-1.5 rounded-2xl border border-white/65 bg-white/24 px-2.5 py-1.5 text-left backdrop-blur-md hover:bg-white/35"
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
            className="hero-float-a flex items-center gap-1.5 rounded-full border border-white/65 bg-white/24 px-2.5 py-1.5 text-left backdrop-blur-md hover:bg-white/35"
          >
            <Star className="h-3 w-3 fill-[#FACC15] text-[#F59E0B]" />
            <span className="font-display text-[10px] font-bold text-[#0F172A]">
              Grow without Limits
            </span>
          </button>
        </div>

        {/* BOTTOM SEARCH BAR + TAGLINE */}
        <div className="relative z-30 shrink-0 px-3 pb-3 sm:px-6 sm:pb-5 lg:static lg:p-0">
          <div className="lg:absolute lg:right-[3.6%] lg:bottom-[8.5%] lg:left-[3.6%]">
            <form
              onSubmit={handleHeroSearch}
              className="rounded-[22px] border border-white/70 bg-white/26 px-3.5 py-3 shadow-[0_18px_40px_-18px_rgba(79,70,229,0.2)] backdrop-blur-md sm:rounded-[26px] sm:px-5 sm:py-3.5 lg:px-6"
            >
              <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 sm:gap-4 lg:grid-cols-[1.28fr_1.05fr_1.35fr_auto] lg:items-center lg:gap-0">
                <label className="col-span-1 flex cursor-text items-center gap-2 sm:gap-3.5 lg:pr-5">
                  <div className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/70 bg-white/40 text-[#6D28D9] min-[460px]:flex sm:h-10 sm:w-10">
                    <Briefcase className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="flex items-center gap-1 truncate text-[9px] font-bold uppercase tracking-[0.1em] text-[#475569] sm:text-[10px] sm:tracking-[0.14em]">
                      <Briefcase className="h-3 w-3 shrink-0 text-[#6D28D9] min-[460px]:hidden" />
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

                <label className="col-span-1 flex cursor-text items-center gap-2 border-l border-white/50 pl-3 sm:gap-3.5 sm:border-l-0 sm:pl-0 lg:border-l lg:border-white/55 lg:px-6">
                  <div className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/70 bg-white/40 text-[#6D28D9] min-[460px]:flex sm:h-10 sm:w-10">
                    <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="flex items-center gap-1 truncate text-[9px] font-bold uppercase tracking-[0.1em] text-[#475569] sm:text-[10px] sm:tracking-[0.14em]">
                      <MapPin className="h-3 w-3 shrink-0 text-[#6D28D9] min-[460px]:hidden" />
                      CITY OR DISTRICT
                    </span>
                    <input
                      type="text"
                      value={locationFilter}
                      onChange={(e) => setLocationFilter(e.target.value)}
                      placeholder="New York, London"
                      className="mt-0.5 w-full bg-transparent text-[11px] font-medium text-[#0F172A] placeholder-[#475569] focus:outline-none sm:text-[13px]"
                    />
                  </div>
                </label>

                <div className="col-span-2 flex items-center justify-between gap-2.5 sm:gap-3.5 lg:col-span-1 lg:border-l lg:border-white/55 lg:px-6">
                  <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3.5">
                    <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/70 bg-white/40 text-[#6D28D9] sm:flex">
                      <SlidersHorizontal className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block text-[9px] font-bold uppercase tracking-[0.12em] text-[#475569] sm:text-[10px] sm:tracking-[0.14em]">
                        WORK MODE
                      </span>
                      <div className="mt-1 flex flex-wrap items-center gap-1 sm:mt-1.5 sm:gap-1.5">
                        {WORK_MODES.map(({ id, label, icon: Icon }) => {
                          const active = workMode === id;
                          return (
                            <button
                              key={id}
                              type="button"
                              onClick={() => setWorkMode((prev) => (prev === id ? 'all' : id))}
                              className={`inline-flex items-center gap-1 rounded-xl px-2 py-1 text-[10px] font-semibold transition-all sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-[11px] ${
                                active
                                  ? 'bg-gradient-to-r from-[#7C3AED] via-[#5B3DF5] to-[#2563EB] text-white shadow-[0_6px_16px_-4px_rgba(79,70,229,0.5)]'
                                  : 'border border-white/70 bg-white/35 text-[#1E293B] hover:border-indigo-400/80 hover:bg-white/55'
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
                    className="btn-press inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#2563EB] px-7 py-3.5 text-[15px] font-semibold text-white shadow-[0_12px_28px_-8px_rgba(79,70,229,0.52)] transition-all hover:brightness-105"
                  >
                    <Search className="h-4 w-4" />
                    <span>Search</span>
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Bottom Tagline Strip */}
          <div className="mt-2.5 text-center lg:absolute lg:bottom-[2.8%] lg:left-[4.5%] lg:mt-0 lg:text-left">
            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#334155] sm:text-[10.5px] sm:tracking-[0.22em] lg:text-[11px] lg:text-[#475569]">
              OPPORTUNITY <span className="mx-1.5 text-slate-400 sm:mx-2.5">•</span> SKILLS{' '}
              <span className="mx-1.5 text-slate-400 sm:mx-2.5">•</span> PEOPLE{' '}
              <span className="mx-1.5 text-slate-400 sm:mx-2.5">•</span> A BRIGHTER TOMORROW
            </p>
          </div>
        </div>
      </div>

      {/* Featured Jobs, Internships & Verified Companies Showcase */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] space-y-12 px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
        {/* FEATURED JOBS */}
        {featuredJobs.length > 0 && (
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
          </section>
        )}

        {/* POPULAR INTERNSHIPS */}
        {featuredInternships.length > 0 && (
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
                Thiran X is a career portal built for students and job seekers offering verified job
                and internship listings, fake company verification checks, resume-based skill-gap
                analysis, and end-to-end application tracking.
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
          className="rounded-3xl border border-white/60 bg-white/25 p-6 shadow-[0_14px_34px_-18px_rgba(79,70,229,0.16)] backdrop-blur-md sm:p-8"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl space-y-2">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#4F46E5]">
                <ShieldCheck className="h-4 w-4" />
                <span id="google-data-notice-title">Sign-In &amp; Google User Data Transparency</span>
              </div>
              <p className="text-xs leading-relaxed text-[#334155] sm:text-sm">
                Thiran X uses Google Sign-In to verify your identity and requests access only to
                your basic profile information (name, email address, and profile picture) to create
                your candidate account, personalize job and internship matches, and manage your
                applications. Your data is stored securely via Supabase and is never sold or shared
                with third parties.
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
                className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/40 px-4 py-2.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-indigo-400 hover:bg-white/65 hover:text-[#4F46E5]"
              >
                Privacy Policy
              </a>
            </div>
          </div>
        </section>
      </div>

      {/* Public Landing Page Footer */}
      <footer className="relative z-10 border-t border-white/50 bg-white/15 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-7 text-xs text-[#475569] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <div className="space-y-1">
            <p className="font-display text-sm font-extrabold text-[#0F172A]">
              THIRAN{' '}
              <span className="bg-gradient-to-br from-[#812BFF] via-[#4F46E5] to-[#06B6D4] bg-clip-text text-transparent">
                X
              </span>
            </p>
            <p className="text-[11px] text-[#475569]">
              © 2026 Thiran X · Verified jobs, internships, skill-gap analysis &amp; application tracking.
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
              className="transition-colors hover:text-[#4F46E5]"
            >
              Terms of Service
            </a>
          </nav>
        </div>
      </footer>

      {/* How It Works Modal */}
      {howItWorksOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="How THIRAN X works"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
          onClick={() => setHowItWorksOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl border border-white/60 bg-white/24 p-6 text-[#0F172A] shadow-2xl backdrop-blur-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/70 bg-transparent px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                  <Sparkles className="h-3.5 w-3.5" /> THIRAN X Platform Guide
                </span>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-[#0F172A]">
                  How THIRAN X Moves Your Career Forward
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setHowItWorksOpen(false)}
                aria-label="Close guide"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/60 bg-transparent text-slate-700 hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {[
                {
                  step: '01 · EXPLORE',
                  title: 'Verified Employers Only',
                  desc: 'Browse full-time roles and transparent stipends audited by the THIRAN X trust team.',
                  icon: ShieldCheck,
                },
                {
                  step: '02 · CHECK FIT',
                  title: 'Smart Eligibility & Match',
                  desc: 'Instantly view CGPA, batch compatibility, and 0–100% skill fit scores.',
                  icon: Target,
                },
                {
                  step: '03 · UPSKILL',
                  title: 'Skill Gap & Expiry Shield',
                  desc: 'Get resume keyword advice and automatic protection against expired listings.',
                  icon: CalendarClock,
                },
                {
                  step: '04 · TRACK',
                  title: 'Live 5-Stage Tracker',
                  desc: 'Follow every application across Applied, Shortlisted, Interview, and Offer.',
                  icon: CheckCircle2,
                },
              ].map(({ step, title, desc, icon: Icon }) => (
                <div
                  key={step}
                  className="rounded-2xl border border-white/55 bg-white/8 p-4 backdrop-blur-md"
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-indigo-600">
                    <span>{step}</span>
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="mt-1.5 font-display text-sm font-bold text-[#0F172A]">
                    {title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setHowItWorksOpen(false);
                  onNavigate('career-tools');
                }}
                className="rounded-full border border-white/70 bg-transparent px-5 py-2.5 text-xs font-semibold text-[#0F172A] hover:bg-white/30"
              >
                Explore Tools
              </button>
              <button
                type="button"
                onClick={() => {
                  setHowItWorksOpen(false);
                  onNavigate('jobs');
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#0EA5E9] px-5 py-2.5 text-xs font-semibold text-white shadow"
              >
                Explore Open Roles <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
