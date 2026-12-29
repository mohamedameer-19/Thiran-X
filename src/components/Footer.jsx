import React from 'react';
import { ArrowUpRight, Github, Globe, Linkedin, Twitter } from 'lucide-react';

export default function Footer({ onNavigate, companiesCount, activeRolesCount }) {
  return (
    <footer className="mt-10 border-t border-white/45 bg-transparent backdrop-blur-sm">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="space-y-4 lg:col-span-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="btn-press flex items-center gap-3 text-left"
            >
              <img
                src="/assets/aistudio/Logo_35f6bb7e.png"
                alt="THIRAN X logo"
                className="h-10 w-10 shrink-0 rounded-full object-cover shadow-[0_4px_14px_-4px_rgba(124,58,237,0.35)]"
              />
              <div>
                <span className="font-display text-2xl font-extrabold tracking-tight text-[#0F172A]">
                  THIRAN{' '}
                  <span className="bg-gradient-to-br from-[#812BFF] via-[#4F46E5] to-[#06B6D4] bg-clip-text text-transparent">
                    X
                  </span>
                </span>
                <p className="text-[11px] font-semibold text-[#5B21B6]">
                  Your Success Starts Here.
                </p>
              </div>
            </button>
            <p className="max-w-sm text-xs leading-relaxed text-[#475569]">
              Verified job and internship portal connecting students, freshers, and companies with transparent stipends, smart eligibility matching, and real-time hiring tracking.
            </p>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#334155]">
              <span className="rounded-full border border-white/55 bg-transparent px-3 py-1 backdrop-blur-sm">
                {companiesCount} Verified Employers
              </span>
              <span className="rounded-full border border-white/55 bg-transparent px-3 py-1 backdrop-blur-sm">
                {activeRolesCount} Active Roles
              </span>
            </div>
          </div>

          {/* Explore Links */}
          <div className="space-y-3 lg:col-span-2">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#0F172A]">
              Explore
            </h3>
            <ul className="space-y-2 text-xs text-[#475569]">
              {[
                { id: 'home', label: 'Home' },
                { id: 'jobs', label: 'Explore Jobs' },
                { id: 'internships', label: 'Explore Internships' },
                { id: 'companies', label: 'Verified Companies' },
                { id: 'career-tools', label: 'Explore Tools' },
              ].map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className="inline-flex items-center gap-1 transition-colors hover:text-[#4F46E5]"
                  >
                    {item.label} <ArrowUpRight className="h-3 w-3" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Company & Legal */}
          <div className="space-y-3 lg:col-span-3">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#0F172A]">
              Company &amp; Legal
            </h3>
            <ul className="space-y-2 text-xs text-[#475569]">
              {[
                { id: 'about', label: 'About Us', href: '/about' },
                { id: 'contact', label: 'Contact Us', href: '/contact' },
                { id: 'privacy', label: 'Privacy Policy', href: '/privacy' },
                { id: 'terms', label: 'Terms and Conditions', href: '/terms' },
              ].map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.id);
                    }}
                    className="transition-colors hover:text-[#4F46E5]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Portals & Social Media */}
          <div className="space-y-3 lg:col-span-3">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#0F172A]">
              Portals &amp; Connect
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="inline-flex h-9 items-center rounded-full border border-white/55 bg-transparent px-4 text-xs font-semibold text-[#0F172A] backdrop-blur-sm transition-colors hover:border-indigo-400 hover:bg-white/15 hover:text-[#4F46E5]"
              >
                Portal Login
              </button>
              <button
                type="button"
                onClick={() => onNavigate('signup')}
                className="btn-accent inline-flex h-9 items-center rounded-full px-4 text-xs font-semibold text-white"
              >
                Create Account
              </button>
            </div>
            <div className="flex items-center gap-2 pt-2">
              {[
                { label: 'GitHub', href: 'https://github.com/mohamedameer-19/Jb-Internship-Portal', Icon: Github },
                { label: 'LinkedIn', href: 'https://www.linkedin.com', Icon: Linkedin },
                { label: 'X / Twitter', href: 'https://x.com', Icon: Twitter },
                { label: 'Website', href: 'https://thiran-x-weld.vercel.app/', Icon: Globe },
              ].map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  title={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/55 bg-transparent text-[#475569] backdrop-blur-sm transition-colors hover:border-indigo-300 hover:bg-white/15 hover:text-[#4F46E5]"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-indigo-200/55 bg-white/10 p-4 text-xs text-[#334155]">
          <p className="font-display text-[11px] font-bold uppercase tracking-wider text-[#4F46E5]">
            Google APIs Compliance &amp; Data Use
          </p>
          <p className="mt-1.5 leading-relaxed">
            Thiran X uses Google Sign-In strictly to authenticate your account (name, email, and
            profile photo) for skill matching, application tracking, and verified opportunity
            posting.
          </p>
          <p className="mt-1.5 leading-relaxed">
            Thiran X uses Google Sign-In strictly for secure user authentication and profile
            identification. Thiran X complies with the Google APIs Terms of Service and Google API
            Services User Data Policy, and does not generate, process, or facilitate non-consensual
            intimate imagery (NCII) or harmful AI content.
          </p>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-indigo-100 pt-5 text-[11px] text-[#64748B] sm:flex-row sm:items-center">
          <p>© 2026 THIRAN X — Your Success Starts Here.</p>
          <p>OPPORTUNITY · SKILLS · PEOPLE · A BRIGHTER TOMORROW</p>
        </div>
      </div>
    </footer>
  );
}
