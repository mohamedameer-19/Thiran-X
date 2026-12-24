import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  GraduationCap,
} from 'lucide-react';

const INTRO_CARDS = [
  { id: 'jobs', label: 'JOBS', icon: Briefcase, delayClass: 'splash-card-1', ring: 'border-sky-400/50 bg-sky-500/12 text-sky-600' },
  { id: 'internships', label: 'INTERNSHIPS', icon: GraduationCap, delayClass: 'splash-card-2', ring: 'border-emerald-400/50 bg-emerald-500/12 text-emerald-600' },
  { id: 'companies', label: 'COMPANIES', icon: Building2, delayClass: 'splash-card-3', ring: 'border-fuchsia-400/50 bg-fuchsia-500/12 text-fuchsia-600' },
];

export default function WelcomeSplash({ onEnter, onSelectTarget }) {
  const [phase, setPhase] = useState('entering'); // entering | revealing | exiting

  useEffect(() => {
    const revealTimer = setTimeout(() => {
      setPhase((prev) => (prev === 'exiting' ? prev : 'revealing'));
    }, 1700);

    return () => {
      clearTimeout(revealTimer);
    };
  }, []);

  const handleEnterNow = (target = 'home') => {
    if (phase === 'exiting') return;
    if (onSelectTarget) onSelectTarget(target);
    setPhase('exiting');
    setTimeout(() => {
      onEnter(target);
    }, 720);
  };

  const isRevealing = phase === 'revealing';
  const isExiting = phase === 'exiting';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Thiran X"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 text-[#0F172A] ${
        isExiting
          ? 'pointer-events-none scale-[1.06] bg-[#EEF0FD]/0 opacity-0'
          : isRevealing
          ? 'scale-100 bg-[#EEF0FD]/55 opacity-100'
          : 'scale-100 bg-[#EEF0FD]/92 opacity-100'
      }`}
      style={{
        transition: isExiting
          ? 'transform 720ms cubic-bezier(0.22, 1, 0.36, 1), opacity 680ms cubic-bezier(0.22, 1, 0.36, 1), background-color 680ms cubic-bezier(0.22, 1, 0.36, 1), backdrop-filter 680ms cubic-bezier(0.22, 1, 0.36, 1)'
          : 'background-color 1000ms ease-out, backdrop-filter 1000ms ease-out, opacity 600ms ease-out',
        backdropFilter: isExiting
          ? 'blur(0px) saturate(100%)'
          : isRevealing
          ? 'blur(10px) saturate(135%)'
          : 'blur(20px) saturate(140%)',
        WebkitBackdropFilter: isExiting
          ? 'blur(0px) saturate(100%)'
          : isRevealing
          ? 'blur(10px) saturate(135%)'
          : 'blur(20px) saturate(140%)',
        backgroundImage: isExiting
          ? 'none'
          : isRevealing
          ? 'radial-gradient(ellipse 65% 45% at 20% 10%, rgba(167, 139, 250, 0.16), transparent 60%), radial-gradient(ellipse 60% 45% at 85% 20%, rgba(96, 165, 250, 0.18), transparent 60%)'
          : 'radial-gradient(ellipse 65% 45% at 20% 10%, rgba(167, 139, 250, 0.24), transparent 60%), radial-gradient(ellipse 60% 45% at 85% 20%, rgba(96, 165, 250, 0.24), transparent 60%)',
      }}
    >
      {isExiting && (
        <span
          aria-hidden="true"
          className="portal-light-burst pointer-events-none fixed top-1/2 left-1/2 h-[380px] w-[380px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.68) 0%, rgba(167,139,250,0.22) 45%, rgba(96,165,250,0.10) 70%, transparent 100%)',
          }}
        />
      )}
      <div
        className={`mx-auto flex w-full max-w-5xl flex-col items-center text-center transition-all duration-[650ms] ${
          isExiting ? '-translate-y-2 scale-[1.08] opacity-0' : 'translate-y-0 scale-100 opacity-100'
        }`}
        style={{ transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
      >
        {/* Frame 2: THIRANX Logo Top Centre */}
        <div className="splash-logo mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#1677FF] via-[#812BFF] to-[#E02BFF] p-[2px] shadow-[0_8px_24px_-6px_rgba(129,43,255,0.55)] ring-4 ring-violet-400/20">
            <div className="flex h-full w-full items-center justify-center rounded-full bg-white/95 backdrop-blur-sm">
              <svg viewBox="0 0 36 36" className="h-6 w-6" aria-hidden="true">
                <defs>
                  <linearGradient id="thiranx-splash-mark" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#1677FF" />
                    <stop offset="52%" stopColor="#812BFF" />
                    <stop offset="100%" stopColor="#E02BFF" />
                  </linearGradient>
                </defs>
                <path
                  d="M5 7 L13 7 L18 14.5 L23 7 L31 7 L21.5 18 L31 29 L23 29 L18 21.5 L13 29 L5 29 L14.5 18 Z"
                  fill="url(#thiranx-splash-mark)"
                />
              </svg>
            </div>
          </div>
          <span className="font-display text-2xl font-extrabold tracking-[0.14em] text-[#0F172A] sm:text-3xl">
            THIRAN X
          </span>
        </div>

        {/* Frame 3: Headline — Word-by-word drop-down reveal */}
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl lg:text-[3.5rem]">
            {['FIND', 'THE', 'WORK', 'THAT'].map((word, idx) => (
              <span
                key={word}
                className="splash-word mr-[0.26em] last:mr-0"
                style={{ animationDelay: `${220 + idx * 110}ms` }}
              >
                {word}
              </span>
            ))}
          </h1>
          <p className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl lg:text-[3.5rem]">
            {['MOVES', 'YOU.'].map((word, idx) => (
              <span
                key={word}
                className="splash-word text-gradient-brand mr-[0.26em] last:mr-0"
                style={{ animationDelay: `${700 + idx * 120}ms` }}
              >
                {word}
              </span>
            ))}
          </p>
        </div>

        {/* Frame 4: Three Professional Cards Side by Side */}
        <div className="mt-10 grid w-full max-w-4xl grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-7">
          {INTRO_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleEnterNow(card.id)}
                className={`${card.delayClass} glass-panel splash-card-frosted group flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-white/60 bg-white/35 px-6 py-8 transition-all duration-500 ${
                  isRevealing
                    ? '-translate-y-1.5 shadow-[var(--card-hover-shadow)]'
                    : 'hover:-translate-y-1 hover:border-violet-400/60 hover:bg-white/55'
                }`}
                style={{
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                }}
              >
                <div className={`flex h-12 w-12 items-center justify-center rounded-full border ${card.ring}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <span className="mt-4 font-display text-lg font-extrabold tracking-wide text-[#0F172A]">
                  {card.label}
                </span>
                <div className="mt-4 flex flex-col items-center gap-1.5">
                  <span className="h-1.5 w-28 rounded-full bg-violet-500/25" />
                  <span
                    className={`h-1.5 w-16 rounded-full transition-colors duration-500 ${
                      isRevealing
                        ? 'bg-gradient-to-r from-sky-400 via-violet-400 to-fuchsia-400'
                        : 'bg-[#812BFF]/20'
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Frame 5 & 6: Prominent Gradient Pill CTA */}
        <div className="splash-btn mt-10">
          <button
            type="button"
            onClick={() => handleEnterNow('home')}
            className={`btn-accent-rim btn-press group inline-flex items-center gap-2.5 rounded-full px-8 py-3.5 text-sm font-bold tracking-wide text-white transition-all duration-300 ${
              isRevealing
                ? 'scale-[1.02] ring-2 ring-violet-400/35'
                : 'hover:scale-[1.01]'
            }`}
          >
            <span>EXPLORE THIRAN X</span>
            <ArrowRight
              className={`h-4 w-4 transition-transform duration-500 ${
                isRevealing ? 'translate-x-1' : 'group-hover:translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
