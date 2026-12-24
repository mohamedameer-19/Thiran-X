import React, { useState } from 'react';
import {
  ArrowRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  X,
} from 'lucide-react';

const NAV_LINKS = [
  { id: 'jobs', label: 'Jobs', match: ['jobs', 'job-details'] },
  { id: 'internships', label: 'Internships', match: ['internships', 'internship-details'] },
  { id: 'companies', label: 'Companies', match: ['companies', 'company-profile'] },
  { id: 'career-tools', label: 'Explore Tools', match: ['career-tools'] },
  { id: 'about', label: 'About Us', match: ['about', 'contact', 'privacy', 'terms'] },
];

export default function Navbar({
  currentPage,
  onNavigate,
  session,
  onLogout,
  onQuickSearch,
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleQuickSubmit = (e) => {
    e.preventDefault();
    onQuickSearch(quickQuery.trim());
    setSearchOpen(false);
    setQuickQuery('');
  };

  const goDashboard = () => {
    if (!session) {
      onNavigate('login');
      return;
    }
    onNavigate(`${session.role}-portal`);
    setMobileMenuOpen(false);
  };

  return (
    <header className="relative z-40 px-4 pt-3 pb-2 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex items-center justify-between gap-4 bg-transparent px-2 py-2.5 sm:px-4">
          {/* THIRANX Logo */}
          <button
            type="button"
            onClick={() => {
              onNavigate('home');
              setMobileMenuOpen(false);
            }}
            className="btn-press flex items-center text-left focus:outline-none"
          >
            <span className="font-display text-xl font-extrabold tracking-tight text-[#0F172A] sm:text-[22px]">
              THIRAN{' '}
              <span className="bg-gradient-to-br from-[#812BFF] via-[#4F46E5] to-[#06B6D4] bg-clip-text text-transparent">
                X
              </span>
            </span>
          </button>

          {/* Center Nav Links with vertical | separators */}
          <nav
            aria-label="Public navigation"
            className="hidden items-center text-sm font-medium text-[#334155] md:flex"
          >
            {NAV_LINKS.map((link, idx) => {
              const isActive = link.match.includes(currentPage);
              return (
                <React.Fragment key={link.id}>
                  {idx > 0 && (
                    <span aria-hidden="true" className="h-4 w-px bg-slate-300/85" />
                  )}
                  <button
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    className={`relative px-4 py-1 transition-colors lg:px-5 ${
                      isActive
                        ? 'font-semibold text-[#0F172A]'
                        : 'text-[#334155] hover:text-[#0F172A]'
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute right-3 bottom-0 left-3 h-[2px] rounded-full bg-gradient-to-r from-[#7C3AED] to-[#2563EB]"
                      />
                    )}
                  </button>
                </React.Fragment>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5 sm:gap-4">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Quick search opportunities"
              title="Quick Search"
              className={`btn-press flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition-colors ${
                searchOpen
                  ? 'border-indigo-300/80 bg-indigo-500/14 text-indigo-700'
                  : 'border-white/55 bg-transparent text-slate-700 hover:border-indigo-300/70 hover:bg-white/15 hover:text-indigo-700'
              }`}
            >
              {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
            </button>

            {session ? (
              <div className="hidden items-center gap-2 sm:flex">
                <button
                  type="button"
                  onClick={goDashboard}
                  className="btn-press inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#0EA5E9] px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_22px_-6px_rgba(79,70,229,0.5)]"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span className="capitalize">{session.role} Portal</span>
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  title="Logout"
                  className="btn-press inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/55 bg-transparent text-slate-700 backdrop-blur-sm transition-colors hover:border-red-300 hover:bg-white/15 hover:text-red-500"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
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
                  className="btn-press inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#0EA5E9] px-5 py-2 text-xs font-semibold text-white shadow-[0_10px_24px_-6px_rgba(79,70,229,0.52)] transition-all hover:brightness-105 sm:text-sm"
                >
                  Create profile <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle mobile menu"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/55 bg-transparent text-[#0F172A] backdrop-blur-sm md:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Expandable Quick Search Bar */}
        {searchOpen && (
          <form
            onSubmit={handleQuickSubmit}
            className="mx-auto mt-2 flex max-w-2xl items-center gap-2 rounded-full border border-white/55 bg-white/10 p-1.5 pl-4 shadow-[0_14px_34px_-14px_rgba(79,70,229,0.18)] backdrop-blur-md"
          >
            <Search className="h-4 w-4 shrink-0 text-indigo-600" />
            <input
              type="text"
              autoFocus
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Search jobs, internships, skills, or companies..."
              className="min-w-0 flex-1 bg-transparent text-xs font-medium text-[#0F172A] placeholder-slate-500 focus:outline-none sm:text-sm"
            />
            <button
              type="submit"
              className="rounded-full bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#0EA5E9] px-5 py-2 text-xs font-semibold text-white"
            >
              Search
            </button>
          </form>
        )}

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="mt-2 rounded-3xl border border-white/55 bg-white/14 p-4 shadow-xl backdrop-blur-xl md:hidden">
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-[#0F172A]">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => {
                    onNavigate(link.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`rounded-xl border border-white/45 px-3 py-2.5 text-left transition-colors ${
                    link.match.includes(currentPage)
                      ? 'bg-indigo-500/16 text-indigo-800'
                      : 'bg-transparent text-[#0F172A] hover:bg-white/15'
                  }`}
                >
                  {link.label}
                </button>
              ))}
            </div>
            {session ? (
              <div className="mt-3 flex gap-2 border-t border-white/40 pt-3">
                <button
                  type="button"
                  onClick={goDashboard}
                  className="flex-1 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#0EA5E9] py-2 text-xs font-semibold text-white capitalize"
                >
                  {session.role} Portal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="rounded-full border border-white/55 bg-transparent px-4 py-2 text-xs font-semibold text-slate-800 backdrop-blur-sm hover:bg-white/15"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="mt-3 flex gap-2 border-t border-white/40 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('login');
                    setMobileMenuOpen(false);
                  }}
                  className="flex-1 rounded-full border border-white/55 bg-transparent py-2 text-xs font-semibold text-[#0F172A] backdrop-blur-sm hover:bg-white/15"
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
      </div>
    </header>
  );
}
