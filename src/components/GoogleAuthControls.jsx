import React from 'react';
import { LogOut, User } from 'lucide-react';
import { getAvatarFromUser, getDisplayNameFromUser } from '../services/thiranSupabaseService';

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46c-.28 1.48-1.12 2.74-2.39 3.58v2.97h3.87c2.26-2.08 3.58-5.15 3.58-8.76z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-2.97c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.07C3.26 21.31 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.32a7.21 7.21 0 0 1 0-4.64V6.61H1.29a12 12 0 0 0 0 10.78l4-3.07z"
      />
      <path
        fill="#EA4335"
        d="M12 4.73c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.29 6.61l4 3.07c.94-2.84 3.59-4.95 6.71-4.95z"
      />
    </svg>
  );
}

export default function GoogleAuthControls({
  authUser,
  onGoogleSignIn,
  onOpenProfile,
  onSignOut,
  compact = false,
}) {
  if (authUser) {
    const avatarUrl = getAvatarFromUser(authUser);
    const fullName = getDisplayNameFromUser(authUser);
    return (
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenProfile}
          className="btn-press inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/45 py-1 pr-3 pl-1 text-xs font-semibold text-[#0F172A] shadow-xs backdrop-blur-md transition-colors hover:border-indigo-300 hover:bg-white/75"
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={fullName}
              className="h-6 w-6 shrink-0 rounded-full object-cover ring-1 ring-white sm:h-7 sm:w-7"
            />
          ) : (
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7C3AED] to-[#2563EB] text-[10px] font-bold text-white sm:h-7 sm:w-7">
              {fullName.slice(0, 1).toUpperCase()}
            </span>
          )}
          <span className="hidden max-w-[120px] truncate sm:inline">{fullName}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50/90 px-2 py-0.5 text-[11px] font-bold text-[#4F46E5]">
            <User className="h-3 w-3" />
            Profile
          </span>
        </button>
        <button
          type="button"
          onClick={onSignOut}
          className="btn-press inline-flex items-center gap-1.5 rounded-full border border-white/65 bg-white/35 px-3 py-1.5 text-xs font-semibold text-[#334155] backdrop-blur-md transition-colors hover:border-rose-300 hover:bg-rose-50/80 hover:text-rose-600"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className={compact ? 'hidden sm:inline' : 'inline'}>Sign Out</span>
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onGoogleSignIn}
      className="btn-press inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/80 bg-white/85 px-3.5 py-1.5 text-[11px] font-semibold text-[#0F172A] shadow-[0_8px_20px_-8px_rgba(79,70,229,0.28)] backdrop-blur-md transition-all hover:border-indigo-300 hover:bg-white sm:px-4 sm:py-2 sm:text-xs"
    >
      <GoogleMark />
      <span>Sign in with Google</span>
    </button>
  );
}
