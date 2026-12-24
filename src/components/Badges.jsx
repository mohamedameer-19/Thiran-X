import React from 'react';
import {
  ShieldCheck,
  Clock,
  AlertTriangle,
  Wifi,
  Building2,
  MapPin,
  CheckCircle2,
  XCircle,
  Sparkles,
} from 'lucide-react';

export function CompanyVerificationBadge({ status, compact = false }) {
  if (status === 'verified') {
    return (
      <span
        className="status-emerald inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold"
        title="Domain & Admin Verified Company"
      >
        <ShieldCheck className="h-3.5 w-3.5" />
        {!compact && <span>Verified</span>}
      </span>
    );
  }
  if (status === 'pending') {
    return (
      <span
        className="status-amber inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold"
        title="Awaiting Admin Domain Verification"
      >
        <Clock className="h-3.5 w-3.5" />
        {!compact && <span>Pending Check</span>}
      </span>
    );
  }
  return (
    <span
      className="status-red inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold"
      title="Flagged for Suspicious Activity"
    >
      <AlertTriangle className="h-3.5 w-3.5" />
      {!compact && <span>Flagged</span>}
    </span>
  );
}

export function MatchRing({ percentage, size = 44 }) {
  const pxSize =
    size === 'sm' ? 40 : size === 'md' ? 48 : size === 'lg' ? 60 : Number(size) || 44;
  const strokeWidth = 4;
  const radius = (pxSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  const strokeColor =
    percentage >= 80
      ? 'text-[var(--accent)]'
      : percentage >= 60
      ? 'text-[var(--badge-emerald-text)]'
      : 'text-[var(--badge-amber-text)]';

  const textColor =
    percentage >= 80
      ? 'text-[var(--text-main)]'
      : percentage >= 60
      ? 'text-[var(--badge-emerald-text)]'
      : 'text-[var(--badge-amber-text)]';

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: pxSize, height: pxSize }}
      title={`Smart Match Score: ${percentage}%`}
    >
      <svg className="-rotate-90" width={pxSize} height={pxSize}>
        <circle
          cx={pxSize / 2}
          cy={pxSize / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-[var(--border-color)]"
        />
        <circle
          cx={pxSize / 2}
          cy={pxSize / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={`${strokeColor} transition-[stroke-dashoffset] duration-300 ease-out`}
        />
      </svg>
      <span className={`font-mono-num absolute text-[11px] font-bold ${textColor}`}>
        {percentage}%
      </span>
    </div>
  );
}

export function EligibilityBadge({ isEligible }) {
  if (isEligible) {
    return (
      <span className="status-emerald inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Eligible
      </span>
    );
  }
  return (
    <span className="status-red inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold">
      <XCircle className="h-3.5 w-3.5" />
      Criteria Gap
    </span>
  );
}

export function WorkModeBadge({ mode }) {
  const styles = {
    Remote: 'status-sky',
    Hybrid: 'status-accent',
    'On-site': 'bg-[var(--bg-input)] text-[var(--text-main)] ring-1 ring-inset ring-[var(--border-color)]',
  };
  const Icon = mode === 'Remote' ? Wifi : mode === 'Hybrid' ? Sparkles : Building2;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${
        styles[mode] || styles['On-site']
      }`}
    >
      <Icon className="h-3 w-3" />
      {mode}
    </span>
  );
}

export function ApplicationStatusPill({ status }) {
  const styles = {
    Applied: 'bg-[var(--bg-input)] text-[var(--text-main)] ring-1 ring-inset ring-[var(--border-color)]',
    'Under Review': 'status-amber',
    Shortlisted: 'status-accent',
    Interview: 'status-sky',
    Selected: 'status-emerald',
    Offer: 'status-emerald',
    Rejected: 'status-red',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        styles[status] || styles.Applied
      }`}
    >
      {status}
    </span>
  );
}

export function LocationChip({ city, district }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)]">
      <MapPin className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
      {city}
      {district && district !== city ? `, ${district}` : ''}
    </span>
  );
}
