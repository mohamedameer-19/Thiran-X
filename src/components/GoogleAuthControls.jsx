import React from 'react';
import { ArrowRight, LogOut, Plus, User } from 'lucide-react';
import { getAvatarFromUser, getDisplayNameFromUser } from '../services/thiranSupabaseService';

export default function GoogleAuthControls({
  authUser,
  session = null,
  profile = null,
  onNavigate,
  onOpenProfile,
  onPostOpportunity,
  onSignOut,
  compact = false,
}) {
  if (authUser || session) {
    const avatarUrl = getAvatarFromUser(authUser);
    const fullName = (
      getDisplayNameFromUser(authUser, profile) ||
      session?.name ||
      'Account'
    ).trim();
    return (
      <div className="flex flex-wrap items-center gap-2">
        {onPostOpportunity && (
          <button
            type="button"
            onClick={onPostOpportunity}
            className="btn-press inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#0EA5E9] px-3 py-1.5 text-[11px] font-semibold text-white shadow-[0_8px_20px_-6px_rgba(79,70,229,0.5)] transition-all hover:brightness-105 sm:px-3.5 sm:text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Post Opportunity</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            if (authUser && onOpenProfile) {
              onOpenProfile();
            } else if (session?.role) {
              onNavigate?.(`${session.role}-portal`);
            }
          }}
          title={`Open profile (${fullName})`}
          className="btn-press inline-flex items-center gap-1.5 rounded-full border border-white/55 bg-transparent py-0.5 pr-1.5 pl-0.5 text-[11px] font-semibold text-[#0F172A] backdrop-blur-sm transition-colors hover:border-indigo-300/70 hover:bg-white/15"
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={fullName}
              className="h-5 w-5 shrink-0 rounded-full object-cover ring-1 ring-white sm:h-6 sm:w-6"
            />
          ) : (
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7C3AED] to-[#2563EB] text-[10px] font-bold text-white sm:h-6 sm:w-6">
              {fullName.slice(0, 1).toUpperCase()}
            </span>
          )}
          <span className="hidden max-w-[84px] truncate text-[11px] sm:inline">{fullName}</span>
          <span className="inline-flex items-center gap-0.5 rounded-full bg-indigo-500/10 px-1.5 py-0.5 text-[10px] font-bold text-[#4F46E5]">
            <User className="h-2.5 w-2.5" />
            Profile
          </span>
        </button>
        <button
          type="button"
          onClick={onSignOut}
          className="btn-press inline-flex items-center gap-1.5 rounded-full border border-white/55 bg-transparent px-3 py-1.5 text-xs font-semibold text-[#334155] backdrop-blur-sm transition-colors hover:border-rose-300/70 hover:bg-rose-500/10 hover:text-rose-600"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className={compact ? 'hidden sm:inline' : 'inline'}>Sign Out</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 sm:gap-4">
      <button
        type="button"
        onClick={() => onNavigate?.('login')}
        className="text-xs font-medium text-[#1E293B] transition-colors hover:text-[#4F46E5] sm:text-sm"
      >
        Log in
      </button>
      <button
        type="button"
        onClick={() => onNavigate?.('signup')}
        className="btn-press inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#8B2CF5] via-[#4F46E5] to-[#06B6D4] px-4 py-1.5 text-[11px] font-semibold text-white shadow-[0_10px_24px_-6px_rgba(79,70,229,0.52)] transition-all hover:brightness-105 sm:gap-2 sm:px-5 sm:py-2 sm:text-sm"
      >
        Create profile <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
