import React from 'react';

export default function PastelBrandLogo({ company, size = 'md' }) {
  const dim =
    size === 'sm'
      ? 'h-9 w-9 rounded-xl text-xs'
      : size === 'lg'
      ? 'h-12 w-12 rounded-2xl text-sm'
      : 'h-10 w-10 rounded-xl text-xs';

  const id = company?.company_id;
  const name = (company?.name || '').toLowerCase();

  if (id === 'comp-google' || name === 'google') {
    return (
      <div className={`flex shrink-0 items-center justify-center border border-slate-200/80 bg-white shadow-xs ${dim}`}>
        <svg viewBox="0 0 24 24" className={size === 'lg' ? 'h-7 w-7' : 'h-5 w-5'} aria-hidden="true">
          <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.45c-.28 1.5-1.12 2.77-2.39 3.62v3h3.87c2.26-2.08 3.57-5.15 3.57-8.83z" />
          <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1C3.25 21.32 7.31 24 12 24z" />
          <path fill="#FBBC05" d="M5.28 14.3A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.38-2.3V6.6H1.28A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.28 5.4l4-3.1z" />
          <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.68 1.28 6.6l4 3.1C6.23 6.86 8.88 4.75 12 4.75z" />
        </svg>
      </div>
    );
  }

  if (id === 'comp-microsoft' || name === 'microsoft') {
    return (
      <div className={`flex shrink-0 items-center justify-center border border-slate-200/80 bg-white shadow-xs ${dim}`}>
        <svg viewBox="0 0 24 24" className={size === 'lg' ? 'h-6 w-6' : 'h-5 w-5'} aria-hidden="true">
          <rect x="1" y="1" width="10" height="10" fill="#F25022" />
          <rect x="13" y="1" width="10" height="10" fill="#7FBA00" />
          <rect x="1" y="13" width="10" height="10" fill="#00A4EF" />
          <rect x="13" y="13" width="10" height="10" fill="#FFB900" />
        </svg>
      </div>
    );
  }

  if (id === 'comp-amazon' || name === 'amazon') {
    return (
      <div className={`flex shrink-0 flex-col items-center justify-center border border-slate-200/80 bg-white font-display font-black text-[#0F172A] shadow-xs ${dim}`}>
        <span className={size === 'lg' ? 'text-xl leading-none' : 'text-base leading-none'}>a</span>
        <svg viewBox="0 0 24 7" className="h-1.5 w-4 -mt-0.5" aria-hidden="true">
          <path d="M2 2 Q12 7 22 2" fill="none" stroke="#FF9900" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (id === 'comp-tcs' || name === 'tcs') {
    return (
      <div className={`flex shrink-0 items-center justify-center border border-teal-200/70 bg-teal-50/70 font-display font-extrabold text-[#0F766E] shadow-xs ${dim}`}>
        <span className={size === 'lg' ? 'text-sm tracking-tight' : 'text-[11px] tracking-tight'}>tcs</span>
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center border border-indigo-100 font-display font-extrabold shadow-xs ${dim} ${
        company?.logo_color || 'bg-indigo-600 text-white'
      }`}
    >
      {company?.logo_initials || company?.name?.slice(0, 2).toUpperCase() || 'TX'}
    </div>
  );
}
