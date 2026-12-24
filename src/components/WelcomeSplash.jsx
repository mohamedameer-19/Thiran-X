import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  Compass,
  GraduationCap,
} from 'lucide-react';

const INTRO_CARDS = [
  {
    id: 'jobs',
    label: 'JOBS',
    enteringLabel: 'Opening Jobs',
    icon: Briefcase,
    delayClass: 'splash-card-1',
    ring: 'border-sky-400/50 bg-sky-500/12 text-sky-600',
    hoverBorder: 'hover:border-sky-400/70',
    hoverGlow: 'hover:shadow-[0_20px_44px_-16px_rgba(14,165,233,0.45)]',
    accentText: 'text-sky-600',
    orbGradient:
      'radial-gradient(circle, rgba(224,242,254,0.94) 0%, rgba(125,211,252,0.52) 32%, rgba(99,102,241,0.22) 62%, transparent 100%)',
    ringBorder: 'rgba(14, 165, 233, 0.72)',
    ringGlow: '0 0 42px rgba(14, 165, 233, 0.55), inset 0 0 28px rgba(99, 102, 241, 0.25)',
    activeGlow: '0 24px 60px -12px rgba(14, 165, 233, 0.55), 0 0 0 1px rgba(56, 189, 248, 0.75)',
    badgeGradient: 'from-sky-500 via-blue-500 to-indigo-500',
    barGradient: 'from-sky-400 via-blue-500 to-indigo-500',
    waveGradient:
      'linear-gradient(90deg, transparent 0%, rgba(125,211,252,0.22) 18%, rgba(56,189,248,0.62) 44%, rgba(255,255,255,0.92) 54%, rgba(99,102,241,0.5) 70%, transparent 100%)',
  },
  {
    id: 'internships',
    label: 'INTERNSHIPS',
    enteringLabel: 'Opening Internships',
    icon: GraduationCap,
    delayClass: 'splash-card-2',
    ring: 'border-emerald-400/50 bg-emerald-500/12 text-emerald-600',
    hoverBorder: 'hover:border-emerald-400/70',
    hoverGlow: 'hover:shadow-[0_20px_44px_-16px_rgba(16,185,129,0.42)]',
    accentText: 'text-emerald-600',
    orbGradient:
      'radial-gradient(circle, rgba(209,250,229,0.94) 0%, rgba(110,231,183,0.48) 32%, rgba(6,182,212,0.22) 62%, transparent 100%)',
    ringBorder: 'rgba(16, 185, 129, 0.72)',
    ringGlow: '0 0 42px rgba(16, 185, 129, 0.5), inset 0 0 28px rgba(6, 182, 212, 0.25)',
    activeGlow: '0 24px 60px -12px rgba(16, 185, 129, 0.52), 0 0 0 1px rgba(52, 211, 153, 0.78)',
    badgeGradient: 'from-emerald-500 via-teal-500 to-cyan-500',
    barGradient: 'from-emerald-400 via-teal-400 to-cyan-500',
    waveGradient:
      'linear-gradient(90deg, transparent 0%, rgba(110,231,183,0.24) 18%, rgba(16,185,129,0.56) 44%, rgba(255,255,255,0.92) 54%, rgba(6,182,212,0.5) 70%, transparent 100%)',
  },
  {
    id: 'companies',
    label: 'COMPANIES',
    enteringLabel: 'Opening Companies',
    icon: Building2,
    delayClass: 'splash-card-3',
    ring: 'border-fuchsia-400/50 bg-fuchsia-500/12 text-fuchsia-600',
    hoverBorder: 'hover:border-fuchsia-400/70',
    hoverGlow: 'hover:shadow-[0_20px_44px_-16px_rgba(192,38,211,0.42)]',
    accentText: 'text-fuchsia-600',
    orbGradient:
      'radial-gradient(circle, rgba(250,232,255,0.94) 0%, rgba(232,121,249,0.48) 32%, rgba(124,58,237,0.24) 62%, transparent 100%)',
    ringBorder: 'rgba(192, 38, 211, 0.72)',
    ringGlow: '0 0 42px rgba(192, 38, 211, 0.5), inset 0 0 28px rgba(124, 58, 237, 0.28)',
    activeGlow: '0 24px 60px -12px rgba(192, 38, 211, 0.52), 0 0 0 1px rgba(232, 121, 249, 0.78)',
    badgeGradient: 'from-fuchsia-500 via-purple-500 to-violet-600',
    barGradient: 'from-fuchsia-400 via-purple-400 to-violet-500',
    waveGradient:
      'linear-gradient(90deg, transparent 0%, rgba(240,171,252,0.24) 18%, rgba(192,38,211,0.56) 44%, rgba(255,255,255,0.92) 54%, rgba(124,58,237,0.52) 70%, transparent 100%)',
  },
];

const HOME_THEME = {
  id: 'home',
  label: 'THIRAN X',
  enteringLabel: 'Entering Thiran X',
  icon: Compass,
  orbGradient:
    'radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(167,139,250,0.45) 36%, rgba(96,165,250,0.22) 64%, transparent 100%)',
  ringBorder: 'rgba(124, 58, 237, 0.72)',
  ringGlow: '0 0 46px rgba(124, 58, 237, 0.5), inset 0 0 28px rgba(56, 189, 248, 0.25)',
  badgeGradient: 'from-[#1677FF] via-[#812BFF] to-[#E02BFF]',
  waveGradient:
    'linear-gradient(90deg, transparent 0%, rgba(167,139,250,0.24) 18%, rgba(124,58,237,0.58) 44%, rgba(255,255,255,0.92) 54%, rgba(14,165,233,0.52) 70%, transparent 100%)',
};

const SPARKS = [
  { angle: '0deg', dist: '132px', size: 14 },
  { angle: '36deg', dist: '98px', size: 9 },
  { angle: '72deg', dist: '148px', size: 12 },
  { angle: '108deg', dist: '106px', size: 8 },
  { angle: '144deg', dist: '138px', size: 13 },
  { angle: '180deg', dist: '126px', size: 10 },
  { angle: '216deg', dist: '146px', size: 12 },
  { angle: '252deg', dist: '96px', size: 9 },
  { angle: '288deg', dist: '136px', size: 14 },
  { angle: '324deg', dist: '112px', size: 10 },
];

export default function WelcomeSplash({ onEnter, onSelectTarget }) {
  const [phase, setPhase] = useState('entering'); // entering | revealing | exiting
  const [selectedTarget, setSelectedTarget] = useState(null);
  const [origin, setOrigin] = useState({ x: '50%', y: '50%' });
  const exitTimerRef = useRef(null);

  useEffect(() => {
    const revealTimer = setTimeout(() => {
      setPhase((prev) => (prev === 'exiting' ? prev : 'revealing'));
    }, 320);

    return () => {
      clearTimeout(revealTimer);
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    };
  }, []);

  const handleEnterNow = (target = 'home', event) => {
    if (phase === 'exiting') return;

    if (event?.currentTarget) {
      const rect = event.currentTarget.getBoundingClientRect();
      setOrigin({
        x: `${Math.round(rect.left + rect.width / 2)}px`,
        y: `${Math.round(rect.top + rect.height / 2)}px`,
      });
    } else {
      setOrigin({ x: '50%', y: '50%' });
    }

    setSelectedTarget(target);
    if (onSelectTarget) onSelectTarget(target);
    setPhase('exiting');

    exitTimerRef.current = setTimeout(() => {
      onEnter(target);
    }, 620);
  };

  const isRevealing = phase === 'revealing';
  const isExiting = phase === 'exiting';
  const activeTheme =
    INTRO_CARDS.find((card) => card.id === selectedTarget) || HOME_THEME;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Thiran X"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden px-6 text-[#0F172A] ${
        isExiting
          ? 'pointer-events-none bg-transparent'
          : isRevealing
          ? 'bg-[#EEF0FD]/55 opacity-100'
          : 'bg-[#EEF0FD]/92 opacity-100'
      }`}
      style={{
        transition: isExiting
          ? 'none'
          : 'background-color 600ms ease-out, backdrop-filter 600ms ease-out, opacity 300ms ease-out',
        backdropFilter: isExiting
          ? 'none'
          : isRevealing
          ? 'blur(10px) saturate(135%)'
          : 'blur(20px) saturate(140%)',
        WebkitBackdropFilter: isExiting
          ? 'none'
          : isRevealing
          ? 'blur(10px) saturate(135%)'
          : 'blur(20px) saturate(140%)',
        backgroundImage: isExiting
          ? 'none'
          : isRevealing
          ? 'radial-gradient(ellipse 65% 45% at 20% 10%, rgba(167, 139, 250, 0.14), transparent 60%), radial-gradient(ellipse 60% 45% at 85% 20%, rgba(96, 165, 250, 0.16), transparent 60%)'
          : 'radial-gradient(ellipse 65% 45% at 20% 10%, rgba(167, 139, 250, 0.24), transparent 60%), radial-gradient(ellipse 60% 45% at 85% 20%, rgba(96, 165, 250, 0.24), transparent 60%)',
      }}
    >
      {/* Opening Crystal Aurora Iris ambient bloom & aperture rings */}
      {!isExiting && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
          <span
            className="splash-open-aurora absolute top-1/2 left-1/2 h-[640px] w-[860px] rounded-full blur-3xl"
            style={{
              background:
                'radial-gradient(ellipse at 30% 45%, rgba(56,189,248,0.34) 0%, rgba(129,140,248,0.28) 38%, rgba(232,121,249,0.28) 68%, transparent 100%)',
            }}
          />
          <span
            className="splash-open-iris absolute top-1/2 left-1/2 h-[280px] w-[280px] rounded-full border-2 border-white/75"
            style={{
              boxShadow:
                '0 0 42px rgba(124, 58, 237, 0.28), inset 0 0 28px rgba(56, 189, 248, 0.22)',
            }}
          />
          <span
            className="splash-open-iris-2 absolute top-1/2 left-1/2 h-[240px] w-[240px] rounded-full border border-violet-300/70"
            style={{
              boxShadow: '0 0 36px rgba(192, 38, 211, 0.22)',
            }}
          />
        </div>
      )}

      {/* Crystal Orbital Sparkle Reveal (zero blocking sheet — page shows instantly behind arcs & sparkles) */}
      {isExiting && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
          {/* Soft tinted glow pulse radiating from click point */}
          <span
            className="splash-glow-pulse absolute h-[320px] w-[320px] rounded-full"
            style={{
              left: origin.x,
              top: origin.y,
              background: activeTheme.orbGradient,
            }}
          />

          {/* Twin sweeping orbital comet arcs */}
          <svg
            viewBox="0 0 360 360"
            fill="none"
            className="splash-arc-sweep absolute h-[340px] w-[340px] sm:h-[460px] sm:w-[460px]"
            style={{ left: origin.x, top: origin.y }}
          >
            <path
              d="M 55 180 A 125 125 0 0 1 286 112"
              stroke={activeTheme.ringBorder}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M 305 180 A 125 125 0 0 1 74 248"
              stroke="rgba(255,255,255,0.92)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
          <svg
            viewBox="0 0 360 360"
            fill="none"
            className="splash-arc-sweep-rev absolute h-[280px] w-[280px] sm:h-[380px] sm:w-[380px]"
            style={{ left: origin.x, top: origin.y }}
          >
            <path
              d="M 110 72 A 128 128 0 0 1 296 226"
              stroke="rgba(255,255,255,0.9)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M 250 288 A 128 128 0 0 1 64 134"
              stroke={activeTheme.ringBorder}
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>

          {/* 10 delicate 4-point star sparkles radiating outward from clicked button */}
          {SPARKS.map((sp, i) => (
            <svg
              key={i}
              viewBox="0 0 24 24"
              className="splash-spark-pop absolute"
              style={{
                left: origin.x,
                top: origin.y,
                width: `${sp.size}px`,
                height: `${sp.size}px`,
                color: i % 2 === 0 ? activeTheme.ringBorder : 'rgba(255,255,255,0.95)',
                '--spark-angle': sp.angle,
                '--spark-dist': sp.dist,
                filter: `drop-shadow(0 0 6px ${activeTheme.ringBorder})`,
              }}
            >
              <path
                d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z"
                fill="currentColor"
              />
            </svg>
          ))}

          {/* Crisp top hairline accent bar */}
          <div
            className={`splash-progress-line fixed inset-x-0 top-0 z-50 h-[2.5px] bg-gradient-to-r ${activeTheme.badgeGradient}`}
          />
        </div>
      )}

      <div
        className={`relative z-30 mx-auto flex w-full max-w-5xl flex-col items-center text-center transition-opacity duration-150 ${
          isExiting ? 'opacity-0' : 'splash-open-stage opacity-100'
        }`}
      >
        {/* Frame 2: THIRANX Logo Top Centre */}
        <div
          className={`mb-8 flex items-center gap-3 transition-all duration-300 ${
            isExiting ? 'pointer-events-none -translate-y-3 scale-95 opacity-0' : ''
          }`}
        >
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
        <div
          className={`space-y-1.5 transition-all duration-300 ${
            isExiting ? '-translate-y-3 scale-95 opacity-0' : ''
          }`}
        >
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl lg:text-[3.5rem]">
            {['FIND', 'THE', 'WORK', 'THAT'].map((word) => (
              <span
                key={word}
                className="mr-[0.26em] inline-block last:mr-0"
              >
                {word}
              </span>
            ))}
          </h1>
          <p className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl lg:text-[3.5rem]">
            {['MOVES', 'YOU.'].map((word) => (
              <span
                key={word}
                className="text-gradient-brand mr-[0.26em] inline-block last:mr-0"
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
            const isSelected = isExiting && selectedTarget === card.id;
            const isSiblingExiting = isExiting && selectedTarget !== card.id;

            return (
              <button
                key={card.id}
                type="button"
                onClick={(e) => handleEnterNow(card.id, e)}
                className={`glass-panel splash-card-frosted group relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/55 bg-white/8 px-6 py-8 transition-all duration-300 ${
                  isSelected
                    ? 'splash-card-confirm z-40 border-white/90 bg-white/40'
                    : isSiblingExiting
                    ? 'pointer-events-none opacity-0 transition-opacity duration-200'
                    : isRevealing
                    ? `-translate-y-1.5 shadow-[var(--card-hover-shadow)] ${card.hoverBorder} ${card.hoverGlow} hover:-translate-y-2.5 hover:bg-white/18 active:scale-[0.97]`
                    : `${card.hoverBorder} ${card.hoverGlow} hover:-translate-y-2 hover:bg-white/18 active:scale-[0.97]`
                }`}
                style={{
                  backdropFilter: 'blur(12px)',
                  WebkitBackdropFilter: 'blur(12px)',
                  boxShadow: isSelected ? card.activeGlow : undefined,
                }}
              >
                {/* Luminous diagonal sheen on initial open, hover, and launch */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-y-0 -left-1/3 w-1/2 bg-gradient-to-r from-transparent via-white/70 to-transparent ${
                    isSelected
                      ? 'splash-card-sheen'
                      : 'splash-open-sweep group-hover:opacity-65'
                  }`}
                />

                <div
                  className={`relative flex h-12 w-12 items-center justify-center rounded-full border transition-transform duration-300 ${card.ring} ${
                    isSelected ? 'scale-125' : 'group-hover:scale-110'
                  }`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <span className="relative mt-4 font-display text-lg font-extrabold tracking-wide text-[#0F172A]">
                  {card.label}
                </span>
                <div className="relative mt-4 flex flex-col items-center gap-1.5">
                  <span className="h-1.5 w-28 rounded-full bg-violet-500/20" />
                  <span
                    className={`h-1.5 w-16 rounded-full bg-gradient-to-r transition-all duration-500 ${
                      isSelected || isRevealing
                        ? `${card.barGradient} w-24`
                        : 'from-[#812BFF]/20 to-[#812BFF]/20 group-hover:w-24'
                    }`}
                  />
                </div>
                <span
                  className={`relative mt-3 inline-flex items-center gap-1 text-[11px] font-bold tracking-[0.14em] uppercase transition-all duration-300 ${card.accentText} ${
                    isSelected
                      ? 'translate-y-0 opacity-100'
                      : 'translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100'
                  }`}
                >
                  Enter
                  <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </button>
            );
          })}
        </div>

        {/* Frame 5 & 6: Prominent Gradient Pill CTA */}
        <div
          className={`mt-10 transition-all duration-300 ${
            isExiting ? 'pointer-events-none translate-y-3 scale-95 opacity-0' : ''
          }`}
        >
          <button
            type="button"
            onClick={(e) => handleEnterNow('home', e)}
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
