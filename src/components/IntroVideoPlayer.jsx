import React, { useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';

export const STORYBOARD_CHAPTERS = [
  {
    id: 'intro',
    range: '0–3s',
    startSec: 0,
    endSec: 3,
    title: 'Brand Introduction',
    caption: 'Logo animation with futuristic visuals and ambient lift.',
    image: '/images/hd-jobs-scene.webp',
    overlayHeading: 'THIRAN X',
    overlaySub: 'Your Success Starts Here',
  },
  {
    id: 'discover',
    range: '3–6s',
    startSec: 3,
    endSec: 6,
    title: 'Discover',
    caption: 'Student enters opportunity world with floating job cards.',
    image: '/images/linen-hero-portal.webp',
    overlayHeading: 'Discover Verified Roles',
    overlaySub: 'Explore jobs and internships curated for your profile',
  },
  {
    id: 'explore',
    range: '6–10s',
    startSec: 6,
    endSec: 10,
    title: 'Explore',
    caption: 'Show companies, jobs & internships with smooth 3D motion.',
    image: '/images/hd-jobs-scene.webp',
    overlayHeading: 'Top Verified Companies',
    overlaySub: 'Google · Microsoft · Amazon · TCS & verified partners',
  },
  {
    id: 'grow',
    range: '10–14s',
    startSec: 10,
    endSec: 14,
    title: 'Grow',
    caption: 'Show journey: apply, learn, grow and key features.',
    image: '/images/linen-hero-portal.webp',
    overlayHeading: 'Check Fit & Track Live',
    overlaySub: 'Eligibility checker, skill gaps & 5-stage tracker',
  },
  {
    id: 'reveal',
    range: '14–20s',
    startSec: 14,
    endSec: 18,
    title: 'Final Reveal',
    caption: 'Your brighter career launchpad awaits on THIRAN X.',
    image: '/images/hd-jobs-scene.webp',
    overlayHeading: 'THIRAN X',
    overlaySub: 'Find work that moves you forward.',
  },
];

const TOTAL_SECONDS = 18;

function formatSec(sec) {
  const s = Math.max(0, Math.min(TOTAL_SECONDS, Math.floor(sec)));
  return `0:${String(s).padStart(2, '0')}`;
}

export default function IntroVideoPlayer({
  autoPlay = false,
  startAt = 0,
  compact = false,
}) {
  const containerRef = useRef(null);
  const [playing, setPlaying] = useState(autoPlay);
  const [elapsed, setElapsed] = useState(startAt);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    setElapsed(startAt);
    if (autoPlay) setPlaying(true);
  }, [startAt, autoPlay]);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev + 0.1 >= TOTAL_SECONDS) {
          setPlaying(false);
          return TOTAL_SECONDS;
        }
        return prev + 0.1;
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [playing]);

  const activeChapter =
    STORYBOARD_CHAPTERS.find((c) => elapsed >= c.startSec && elapsed < c.endSec) ||
    STORYBOARD_CHAPTERS[STORYBOARD_CHAPTERS.length - 1];

  const progress = Math.min(100, (elapsed / TOTAL_SECONDS) * 100);

  const handleTogglePlay = () => {
    if (elapsed >= TOTAL_SECONDS) {
      setElapsed(0);
      setPlaying(true);
    } else {
      setPlaying((prev) => !prev);
    }
  };

  const handleScrub = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setElapsed(ratio * TOTAL_SECONDS);
  };

  const handleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    } else {
      el.requestFullscreen?.();
    }
  };

  return (
    <div
      ref={containerRef}
      className={`group relative overflow-hidden rounded-3xl border border-white/80 bg-[#0F172A] shadow-[0_24px_60px_-20px_rgba(79,70,229,0.4)] ${
        compact ? 'aspect-[16/9]' : 'aspect-[1932/580] min-h-[240px] sm:min-h-[300px]'
      }`}
    >
      {/* Animated visual backdrop */}
      <img
        src={activeChapter.image}
        alt={activeChapter.title}
        className={`h-full w-full object-cover object-center transition-all duration-700 ${
          playing ? 'scale-105' : 'scale-100'
        }`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F172A]/75 via-[#1E1B4B]/20 to-transparent"
      />

      {/* Top-left subtle THIRANX badge */}
      <div className="pointer-events-none absolute top-4 left-5 flex items-center gap-2">
        <span className="font-display text-sm font-extrabold tracking-tight text-white drop-shadow sm:text-base">
          THIRAN <span className="text-sky-300">X</span>
        </span>
        {elapsed > 0.2 && (
          <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
            {activeChapter.range} · {activeChapter.title}
          </span>
        )}
      </div>

      {/* Dynamic Chapter Overlay Text (crisp live vector text for every chapter) */}
      <div className="pointer-events-none absolute inset-x-6 bottom-16 text-center sm:inset-x-auto sm:bottom-20 sm:left-10 sm:text-left">
        <p className="font-display text-2xl font-extrabold text-white drop-shadow-md sm:text-4xl">
          {activeChapter.overlayHeading}
        </p>
        <p className="mt-1 text-xs font-medium text-indigo-100 drop-shadow sm:text-sm">
          {activeChapter.overlaySub}
        </p>
      </div>

      {/* Center Play Overlay when paused */}
      {!playing && (
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={elapsed >= TOTAL_SECONDS ? 'Replay video' : 'Play video'}
          className="absolute inset-0 flex items-center justify-center bg-slate-950/15 transition-colors hover:bg-slate-950/25"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/60 bg-white/25 text-white shadow-xl backdrop-blur-md transition-transform group-hover:scale-105">
            {elapsed >= TOTAL_SECONDS ? (
              <RotateCcw className="h-7 w-7" />
            ) : (
              <Play className="ml-1 h-7 w-7 fill-white" />
            )}
          </span>
        </button>
      )}

      {/* Bottom Interactive Controls Bar */}
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-[#0B102E]/92 via-[#0B102E]/65 to-transparent px-4 pt-6 pb-3.5 text-white sm:px-6">
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={playing ? 'Pause' : 'Play'}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-white/15"
        >
          {playing ? <Pause className="h-4 w-4 fill-white" /> : <Play className="h-4 w-4 fill-white" />}
        </button>
        <span className="font-mono-num shrink-0 text-xs font-semibold text-white/95">
          {formatSec(elapsed)} / {formatSec(TOTAL_SECONDS)}
        </span>
        <div
          role="slider"
          aria-label="Playback progress"
          aria-valuemin={0}
          aria-valuemax={TOTAL_SECONDS}
          aria-valuenow={Math.round(elapsed)}
          onClick={handleScrub}
          className="relative h-1.5 flex-1 cursor-pointer overflow-hidden rounded-full bg-white/30"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#A855F7] via-[#6366F1] to-[#38BDF8] transition-[width] duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
        <button
          type="button"
          onClick={() => setMuted((prev) => !prev)}
          aria-label={muted ? 'Unmute' : 'Mute'}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-white/15"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={handleFullscreen}
          aria-label="Toggle fullscreen"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-white/15"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
