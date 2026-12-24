import React from 'react';

export default function PastelAtmosphere({ compact = false }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      style={{
        background:
          'linear-gradient(135deg, #f8f6ff 0%, #eff0ff 42%, #e6eaff 74%, #efe8ff 100%)',
      }}
    >
      {/* Luminous ambient sky blooms matching reference image */}
      <div
        className="absolute -top-24 left-[8%] h-[420px] w-[520px] rounded-full opacity-55 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(232,226,255,0.5) 55%, transparent 78%)',
        }}
      />
      <div
        className="absolute top-[-12%] right-[-6%] h-[460px] w-[540px] rounded-full opacity-55 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(56,189,248,0.34) 0%, rgba(99,102,241,0.22) 48%, transparent 76%)',
        }}
      />
      <div
        className="absolute bottom-[-18%] right-[12%] h-[480px] w-[620px] rounded-full opacity-50 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(232,121,249,0.32) 0%, rgba(139,92,246,0.28) 46%, rgba(56,189,248,0.16) 72%, transparent 84%)',
        }}
      />
      <div
        className="absolute bottom-[-10%] left-[-8%] h-[420px] w-[480px] rounded-full opacity-45 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(147,197,253,0.42) 0%, rgba(167,139,250,0.28) 52%, transparent 78%)',
        }}
      />

      {/* Thin iridescent orbital light arc sweeping behind the content */}
      <svg
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-55"
      >
        <defs>
          <linearGradient id="tx-orb-arc-1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="45%" stopColor="#a78bfa" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="tx-orb-arc-2" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#e879f9" stopOpacity="0.42" />
            <stop offset="55%" stopColor="#ffffff" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#60a5fa" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <path
          d="M 880 -40 C 1020 260, 1280 280, 1480 180"
          stroke="url(#tx-orb-arc-1)"
          strokeWidth="1.6"
        />
        <path
          d="M 540 960 C 820 710, 1180 680, 1500 840"
          stroke="url(#tx-orb-arc-2)"
          strokeWidth="1.8"
        />
      </svg>

      {/* Top-left airy pearl-lavender bubble */}
      <span
        className={`hero-float-b absolute -top-14 -left-12 rounded-full opacity-55 ${
          compact ? 'h-32 w-32' : 'h-40 w-40 sm:h-48 sm:w-48'
        }`}
        style={{
          background:
            'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.95) 0%, rgba(221,214,254,0.58) 40%, rgba(165,180,252,0.34) 76%, rgba(129,140,248,0.16) 100%)',
          boxShadow:
            'inset 2px 3px 14px rgba(255,255,255,0.92), inset -6px -10px 22px rgba(124,58,237,0.15), 0 14px 36px -12px rgba(99,102,241,0.18)',
        }}
      />

      {/* Top-right glossy sky-blue / electric-blue corner sphere */}
      <span
        className={`hero-float-a absolute -top-14 -right-12 rounded-full ${
          compact ? 'h-44 w-44 opacity-60' : 'h-48 w-48 opacity-85 sm:h-64 sm:w-64'
        }`}
        style={{
          background:
            'radial-gradient(circle at 30% 26%, rgba(224,242,254,0.96) 0%, rgba(96,165,250,0.8) 36%, rgba(79,70,229,0.68) 76%, rgba(124,58,237,0.4) 100%)',
          boxShadow:
            'inset 4px 6px 20px rgba(255,255,255,0.88), inset -10px -14px 28px rgba(49,46,129,0.24), 0 18px 44px -14px rgba(37,99,235,0.28)',
        }}
      />

      {/* Mid-right soft rose-violet sphere */}
      <span
        className={`hero-float-b absolute top-[44%] -right-10 rounded-full ${
          compact ? 'h-24 w-24 opacity-45' : 'h-28 w-28 opacity-75 sm:h-36 sm:w-36'
        }`}
        style={{
          background:
            'radial-gradient(circle at 28% 28%, rgba(255,255,255,0.92) 0%, rgba(232,121,249,0.5) 36%, rgba(139,92,246,0.52) 74%, rgba(79,70,229,0.25) 100%)',
          boxShadow:
            'inset 2px 4px 14px rgba(255,255,255,0.85), inset -6px -8px 20px rgba(109,40,217,0.2)',
        }}
      />

      {/* Bottom-left luminous blue-violet corner sphere */}
      <span
        className={`hero-float-a absolute -bottom-16 -left-14 rounded-full ${
          compact ? 'h-40 w-40 opacity-50' : 'h-52 w-52 opacity-80 sm:h-64 sm:w-64'
        }`}
        style={{
          background:
            'radial-gradient(circle at 32% 28%, rgba(240,249,255,0.96) 0%, rgba(147,197,253,0.78) 32%, rgba(129,140,248,0.64) 68%, rgba(168,85,247,0.4) 100%)',
          boxShadow:
            'inset 4px 6px 20px rgba(255,255,255,0.92), inset -10px -14px 26px rgba(67,56,202,0.22), 0 18px 46px -14px rgba(79,70,229,0.24)',
        }}
      />

      {/* Bottom center-right iridescent magenta-violet dome */}
      <span
        className={`hero-float-b absolute -bottom-28 right-[8%] rounded-full ${
          compact ? 'h-60 w-60 opacity-45' : 'h-72 w-72 opacity-75 sm:-bottom-36 sm:h-96 sm:w-96'
        }`}
        style={{
          background:
            'radial-gradient(circle at 46% 24%, rgba(255,255,255,0.9) 0%, rgba(240,171,252,0.62) 28%, rgba(168,85,247,0.56) 56%, rgba(99,102,241,0.46) 82%, rgba(59,130,246,0.24) 100%)',
          boxShadow:
            'inset 0 8px 26px rgba(255,255,255,0.92), inset 0 -18px 34px rgba(91,33,182,0.22), 0 -10px 44px -10px rgba(192,38,211,0.22)',
        }}
      />

      {/* Delicate floating micro-bubbles */}
      <span
        className="hero-float-a absolute top-[14%] left-[12%] h-7 w-7 rounded-full opacity-70 sm:h-9 sm:w-9"
        style={{
          background:
            'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.96) 0%, rgba(196,181,253,0.62) 55%, rgba(129,140,248,0.34) 100%)',
          boxShadow: 'inset 1px 2px 6px rgba(255,255,255,0.95)',
        }}
      />
      <span
        className="hero-float-b absolute bottom-[22%] right-[16%] h-5 w-5 rounded-full opacity-75 sm:h-6 sm:w-6"
        style={{
          background:
            'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.95) 0%, rgba(232,121,249,0.58) 55%, rgba(99,102,241,0.38) 100%)',
          boxShadow: 'inset 1px 2px 5px rgba(255,255,255,0.92)',
        }}
      />

      {/* Subtle 4-point star sparkles matching reference portal */}
      <svg viewBox="0 0 24 24" className="absolute top-[11%] right-[24%] h-4 w-4 text-white/90 drop-shadow-xs">
        <path d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z" fill="currentColor" />
      </svg>
      <svg viewBox="0 0 24 24" className="absolute top-[36%] left-[6%] h-3.5 w-3.5 text-white/85 drop-shadow-xs">
        <path d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z" fill="currentColor" />
      </svg>
      <svg viewBox="0 0 24 24" className="absolute bottom-[16%] right-[22%] h-4 w-4 text-white/90 drop-shadow-xs">
        <path d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z" fill="currentColor" />
      </svg>
      <svg viewBox="0 0 24 24" className="absolute bottom-[28%] left-[22%] h-3 w-3 text-violet-200/90">
        <path d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z" fill="currentColor" />
      </svg>
    </div>
  );
}
