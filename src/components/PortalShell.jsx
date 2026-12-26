import React, { useState } from 'react';
import { Globe, LogOut, Menu, ShieldCheck, X } from 'lucide-react';
import PastelAtmosphere from './PastelAtmosphere';
import AuthenticatorModal from './AuthenticatorModal';

export default function PortalShell({
  portalTitle,
  portalBadge,
  userName,
  userSubtitle,
  navItems,
  activeItem,
  onSelectItem,
  onGoPublicHome,
  onLogout,
  children,
}) {
  const [mobileDrawer, setMobileDrawer] = useState(false);
  const [securityModalOpen, setSecurityModalOpen] = useState(false);

  const handleNavClick = (id) => {
    if (id === 'logout') {
      onLogout();
      return;
    }
    onSelectItem(id);
    setMobileDrawer(false);
  };

  return (
    <div className="relative flex min-h-screen text-[var(--text-main)]">
      <PastelAtmosphere compact />
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 z-10 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-white/45 bg-white/5 p-4 backdrop-blur-md lg:flex">
        <div className="space-y-5 overflow-y-auto">
          <div className="flex items-center justify-between px-2 pt-1">
            <button
              type="button"
              onClick={onGoPublicHome}
              className="btn-press flex items-center gap-2.5 text-left"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#1677FF] via-[#812BFF] to-[#E02BFF] p-[2px] shadow-[0_6px_18px_-4px_rgba(129,43,255,0.48)] ring-2 ring-violet-400/20">
                <div className="flex h-full w-full items-center justify-center rounded-full bg-white/95 backdrop-blur-sm">
                  <svg viewBox="0 0 36 36" className="h-5 w-5" aria-hidden="true">
                    <defs>
                      <linearGradient id="thiranx-portal-mark" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#1677FF" />
                        <stop offset="52%" stopColor="#812BFF" />
                        <stop offset="100%" stopColor="#E02BFF" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M5 7 L13 7 L18 14.5 L23 7 L31 7 L21.5 18 L31 29 L23 29 L18 21.5 L13 29 L5 29 L14.5 18 Z"
                      fill="url(#thiranx-portal-mark)"
                    />
                  </svg>
                </div>
              </div>
              <div>
                <span className="font-display text-lg font-extrabold tracking-[0.12em]">
                  THIRAN X
                </span>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-text)]">
                  {portalBadge}
                </p>
              </div>
            </button>
          </div>

          <div className="glass-panel rounded-2xl p-3">
            <p className="truncate font-display text-sm font-bold text-[var(--text-main)]">
              {userName}
            </p>
            <p className="truncate text-[11px] text-[var(--text-secondary)]">{userSubtitle}</p>
          </div>

          <nav className="space-y-1" aria-label={`${portalTitle} navigation`}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeItem === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-all ${
                    item.id === 'logout'
                      ? 'mt-2 text-red-400 hover:bg-red-500/10'
                      : isActive
                        ? 'btn-accent font-bold text-white'
                        : 'text-[var(--text-secondary)] hover:bg-white/15 hover:text-[var(--text-main)]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge !== null && (
                    <span
                      className={`font-mono-num rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                        isActive
                          ? 'bg-[var(--accent-ink)] text-[var(--accent)]'
                          : 'border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-main)]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-[var(--border-color)] pt-3">
          <button
            type="button"
            onClick={() => setSecurityModalOpen(true)}
            className="btn-secondary flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent-text)]" /> 2FA Security
          </button>
          <button
            type="button"
            onClick={onGoPublicHome}
            className="btn-secondary flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold"
          >
            <Globe className="h-3.5 w-3.5 text-[#00BFFF]" /> Public Website
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/45 bg-white/5 px-4 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setMobileDrawer(true)}
            className="flex items-center gap-2 text-sm font-bold text-[var(--text-main)]"
          >
            <Menu className="h-5 w-5" />
            <span>{portalTitle}</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSecurityModalOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-text)]"
              aria-label="Open 2FA Security settings"
            >
              <ShieldCheck className="h-3.5 w-3.5" /> 2FA
            </button>
            <button
              type="button"
              onClick={onGoPublicHome}
              className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-2.5 py-1 text-xs font-semibold"
            >
              Public Site
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] p-1.5 text-red-400"
              aria-label="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Mobile Slide-Over Drawer */}
        {mobileDrawer && (
          <div
            onClick={() => setMobileDrawer(false)}
            className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-xs lg:hidden"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-72 flex-col justify-between border-r border-white/50 bg-white/18 p-4 backdrop-blur-2xl"
            >
              <div className="space-y-4 overflow-y-auto">
                <div className="flex items-center justify-between">
                  <span className="font-display text-lg font-extrabold tracking-[0.12em]">
                    THIRAN X
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileDrawer(false)}
                    className="rounded-lg p-1 text-[var(--text-secondary)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <nav className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeItem === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavClick(item.id)}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold ${
                          isActive
                            ? 'btn-accent font-bold text-white'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </div>
          </div>
        )}

        <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div key={activeItem} className="page-transition">
            {children}
          </div>
        </main>
      </div>

      <AuthenticatorModal
        open={securityModalOpen}
        onClose={() => setSecurityModalOpen(false)}
        userEmail={userName}
      />
    </div>
  );
}
