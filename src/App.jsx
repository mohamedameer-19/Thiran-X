import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Info, Lock } from 'lucide-react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthViews from './components/AuthViews';
import StudentDashboard from './components/StudentDashboard';
import RecruiterWorkspace from './components/RecruiterWorkspace';
import AdminConsole from './components/AdminConsole';
import WelcomeSplash from './components/WelcomeSplash';
import PastelAtmosphere from './components/PastelAtmosphere';
import CandidateProfileModal from './components/CandidateProfileModal';
import PostOpportunityModal from './components/PostOpportunityModal';
import {
  AboutUsPage,
  CareerToolsPage,
  CompaniesDirectoryPage,
  CompanyProfilePage,
  ContactUsPage,
  ExploreInternshipsPage,
  ExploreJobsPage,
  HomePage,
  LegalPage,
  OpportunityDetailsPage,
} from './components/PublicPages';
import {
  PROFILE_REMOVED_MESSAGE,
  clearAuthIntent,
  getPendingOtpEmail,
  getSavedSession,
  isUserEmailConfirmed,
  restoreSupabaseSession,
  saveSession,
  setAuthIntent,
  setPendingOtpStorage,
  signInWithGoogle,
} from './services/authService';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import {
  fetchAllOpportunitiesFromSupabase,
  fetchCandidateProfile,
  fetchCompaniesWithCountsFromSupabase,
  fetchUserApplications,
  fetchVerifiedCompanies,
  fetchVerifiedOpportunities,
  mapSupabaseCompanyToUi,
  mapSupabaseOpportunityToUi,
  signOutLocal,
  submitOneClickApplication,
  subscribeToThiranXRealtime,
  updateCandidateProfile,
  updateProfileDisplayName,
} from './services/thiranSupabaseService';
import {
  hydrateFromRemoteSupabase,
  loadInitialDatabase,
  saveApplications,
  saveCategories,
  saveCompanies,
  saveContactMessage,
  saveJobs,
  saveRecentlyViewed,
  saveRecruiters,
  saveSavedOpportunities,
  saveStudents,
} from './services/portalService';
import { evaluateJobMatch, isJobExpired } from './utils/matching';

const PORTAL_PAGES = ['student-portal', 'recruiter-portal', 'admin-portal'];

const PAGE_TO_PATH = {
  home: '/',
  jobs: '/jobs',
  internships: '/internships',
  companies: '/companies',
  'career-tools': '/career-tools',
  about: '/about',
  contact: '/contact',
  privacy: '/privacy',
  terms: '/terms',
  login: '/login',
  signup: '/signup',
  'forgot-password': '/forgot-password',
  'auth-callback': '/auth/callback',
  profile: '/profile',
  'student-portal': '/student',
  'recruiter-portal': '/recruiter',
  'admin-portal': '/admin',
};

function getPathForState(targetPage, jobId, companyId) {
  if (targetPage === 'job-details' && jobId) return `/jobs/${encodeURIComponent(jobId)}`;
  if (targetPage === 'internship-details' && jobId)
    return `/internships/${encodeURIComponent(jobId)}`;
  if (targetPage === 'company-profile' && companyId)
    return `/companies/${encodeURIComponent(companyId)}`;
  return PAGE_TO_PATH[targetPage] || '/';
}

function parseRouteFromPathname(pathname, jobsList, companiesList) {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  if (clean.startsWith('/jobs/')) {
    const id = decodeURIComponent(clean.slice('/jobs/'.length));
    const match = jobsList.find((j) => j.job_id === id);
    return { page: 'job-details', jobId: match?.job_id || id };
  }
  if (clean.startsWith('/internships/')) {
    const id = decodeURIComponent(clean.slice('/internships/'.length));
    const match = jobsList.find((j) => j.job_id === id);
    return { page: 'internship-details', jobId: match?.job_id || id };
  }
  if (clean.startsWith('/companies/')) {
    const id = decodeURIComponent(clean.slice('/companies/'.length));
    const match = companiesList.find((c) => c.company_id === id);
    return { page: 'company-profile', companyId: match?.company_id || id };
  }
  if (clean === '/auth/callback') return { page: 'auth-callback' };
  if (clean === '/profile') return { page: 'profile' };
  if (clean === '/student-portal' || clean === '/student') return { page: 'student-portal' };
  if (clean === '/recruiter-portal' || clean === '/recruiter') return { page: 'recruiter-portal' };
  if (clean === '/admin-portal' || clean === '/admin') return { page: 'admin-portal' };
  if (clean === '/dashboard') {
    const saved = getSavedSession();
    if (saved?.role && ['student', 'recruiter', 'admin'].includes(saved.role)) {
      return { page: `${saved.role}-portal` };
    }
    return { page: 'login' };
  }
  const reverse = Object.entries(PAGE_TO_PATH).find(([, path]) => path === clean);
  return { page: reverse ? reverse[0] : 'home' };
}

class PageErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error.' };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-8 max-w-lg rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-8 text-center">
          <h1 className="font-display text-xl font-bold text-[var(--text-main)]">
            Unable to load this section
          </h1>
          <p className="mt-2 text-xs text-[var(--text-secondary)]">{this.state.message}</p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, message: '' });
              this.props.onRecover?.();
            }}
            className="btn-accent mt-5 rounded-xl px-5 py-2.5 text-xs font-bold"
          >
            Return to Home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const PRELOAD_ASSETS = [
  '/images/linen-hero-portal.webp',
  '/images/hd-jobs-scene.webp',
  '/images/hd-internships-girl-scene.jpg',
  '/images/hd-companies-skyline.jpg',
  '/images/hero-talent.jpg',
  '/images/linen-avatar-1.webp',
  '/images/linen-avatar-2.webp',
  '/images/linen-avatar-3.webp',
  '/images/linen-avatar-4.webp',
];

function warmAllImages() {
  if (typeof window === 'undefined') return;
  if (!window.__thiranxPreloadedImages) {
    window.__thiranxPreloadedImages = {};
  }
  PRELOAD_ASSETS.forEach((src) => {
    if (window.__thiranxPreloadedImages[src]) return;
    const img = new Image();
    img.loading = 'eager';
    img.decoding = 'sync';
    img.fetchPriority = 'high';
    img.src = src;
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
    window.__thiranxPreloadedImages[src] = img;
  });
}

// Start fetching & decoding immediately on module load before first render
warmAllImages();

export default function App() {
  const [showIntro, setShowIntro] = useState(false);
  const [animatePage, setAnimatePage] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
    warmAllImages();
  }, []);

  // Auth & Persistent Portal Database
  const [session, setSession] = useState(() => getSavedSession());
  const initialDb = useMemo(() => loadInitialDatabase(), []);

  const [students, setStudents] = useState(initialDb.students);
  const [recruiters, setRecruiters] = useState(initialDb.recruiters);
  const [companies, setCompanies] = useState(initialDb.companies);
  const [categories, setCategories] = useState(initialDb.categories);
  const [jobs, setJobs] = useState(initialDb.jobs);
  const [applications, setApplications] = useState(initialDb.applications);
  const [savedByStudent, setSavedByStudent] = useState(initialDb.savedByStudent);
  const [recentByStudent, setRecentByStudent] = useState(initialDb.recentByStudent);
  const [contactMessages, setContactMessages] = useState(initialDb.contactMessages);

  // Navigation & Selected Entity State (synced with browser URL history)
  const initialRoute = useMemo(
    () =>
      parseRouteFromPathname(
        typeof window !== 'undefined' ? window.location.pathname : '/',
        initialDb.jobs,
        initialDb.companies
      ),
    [initialDb]
  );

  const [page, setPage] = useState(() => {
    if (PORTAL_PAGES.includes(initialRoute.page)) {
      const saved = getSavedSession();
      if (!saved) return 'login';
      const expected = initialRoute.page.replace('-portal', '');
      return saved.role === expected ? initialRoute.page : `${saved.role}-portal`;
    }
    return initialRoute.page;
  });
  const [selectedJobId, setSelectedJobId] = useState(
    initialRoute.jobId || initialDb.jobs[0]?.job_id || null
  );
  const [selectedCompanyId, setSelectedCompanyId] = useState(
    initialRoute.companyId || initialDb.companies[0]?.company_id || null
  );
  const [publicSearchFilters, setPublicSearchFilters] = useState({
    query: '',
    location: '',
    category: 'all',
    workMode: 'all',
  });
  const [toast, setToast] = useState(null);

  // Live Supabase Auth, Verified Opportunities, Candidate Profile & Applications state
  const [authUser, setAuthUser] = useState(null);
  const [liveOpportunities, setLiveOpportunities] = useState([]);
  const [liveOpportunitiesLoading, setLiveOpportunitiesLoading] = useState(false);
  const [liveOpportunitiesError, setLiveOpportunitiesError] = useState(null);
  const [candidateProfile, setCandidateProfile] = useState(null);
  const [userApplications, setUserApplications] = useState([]);
  const [applyingOpportunityId, setApplyingOpportunityId] = useState(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileModalTab, setProfileModalTab] = useState('profile');
  const [verifiedCompanies, setVerifiedCompanies] = useState([]);
  const [verifiedCompaniesLoading, setVerifiedCompaniesLoading] = useState(false);
  const [liveJobs, setLiveJobs] = useState([]);
  const [liveInternships, setLiveInternships] = useState([]);
  const [liveCompanies, setLiveCompanies] = useState([]);
  const [livePortalLoading, setLivePortalLoading] = useState(Boolean(isSupabaseConfigured && supabase));
  const [postOppModalOpen, setPostOppModalOpen] = useState(false);
  const [googleOAuthModalUrl, setGoogleOAuthModalUrl] = useState(null);
  const [authNoticeError, setAuthNoticeError] = useState('');
  const [pendingOtpEmail, setPendingOtpEmail] = useState(() => getPendingOtpEmail());
  const [authCheckCompleted, setAuthCheckCompleted] = useState(
    !Boolean(isSupabaseConfigured && supabase)
  );
  const lastDeletedNoticeAtRef = useRef(0);
  const pageRef = useRef(page);
  useEffect(() => {
    pageRef.current = page;
  }, [page]);

  const pushRouteUrl = (nextPage, jobId = selectedJobId, companyId = selectedCompanyId) => {
    if (typeof window === 'undefined') return;
    const nextPath = getPathForState(nextPage, jobId, companyId);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({ page: nextPage, jobId, companyId }, '', nextPath);
    }
  };

  useEffect(() => {
    const onPopState = () => {
      const parsed = parseRouteFromPathname(window.location.pathname, jobs, companies);
      if (parsed.jobId) setSelectedJobId(parsed.jobId);
      if (parsed.companyId) setSelectedCompanyId(parsed.companyId);
      if (PORTAL_PAGES.includes(parsed.page)) {
        if (!session) {
          setPage('login');
          return;
        }
        const expectedRole = parsed.page.replace('-portal', '');
        if (session.role !== expectedRole) {
          setPage(`${session.role}-portal`);
          return;
        }
      }
      setPage(parsed.page);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [jobs, companies, session]);

  const notify = (text) => {
    setToast(text);
    window.clearTimeout(window.__winoraToastTimer);
    window.__winoraToastTimer = window.setTimeout(() => setToast(null), 4000);
  };

  const loadLiveOpportunities = async () => {
    setLiveOpportunitiesLoading(true);
    setLiveOpportunitiesError(null);
    try {
      const { data, error } = await fetchVerifiedOpportunities();
      if (error) {
        setLiveOpportunitiesError(error);
      } else {
        setLiveOpportunities(data);
      }
    } catch (err) {
      setLiveOpportunitiesError(err?.message || 'Unable to load opportunities from Supabase.');
    } finally {
      setLiveOpportunitiesLoading(false);
    }
  };

  const loadVerifiedCompanies = async () => {
    setVerifiedCompaniesLoading(true);
    try {
      const { data } = await fetchVerifiedCompanies();
      setVerifiedCompanies(Array.isArray(data) ? data : []);
    } catch {
      setVerifiedCompanies([]);
    } finally {
      setVerifiedCompaniesLoading(false);
    }
  };

  const loadLivePortalData = async ({ silent = false } = {}) => {
    if (!isSupabaseConfigured || !supabase) {
      setLivePortalLoading(false);
      return;
    }
    if (!silent) setLivePortalLoading(true);
    try {
      const [oppsRes, compsRes] = await Promise.all([
        fetchAllOpportunitiesFromSupabase(),
        fetchCompaniesWithCountsFromSupabase(),
      ]);
      if (!oppsRes?.error) {
        const mappedAll = (oppsRes?.data || []).map(mapSupabaseOpportunityToUi).filter(Boolean);
        setLiveJobs(mappedAll.filter((o) => !o.is_internship));
        setLiveInternships(mappedAll.filter((o) => o.is_internship));
      }
      if (!compsRes?.error) {
        const mappedCompanies = (compsRes?.data || []).map((c) => mapSupabaseCompanyToUi(c)).filter(Boolean);
        setLiveCompanies(mappedCompanies);
      }
    } catch {
      // Keep previously loaded live data on transient network errors
    } finally {
      if (!silent) setLivePortalLoading(false);
    }
  };

  const syncProfileIdentityIntoState = (nextProfile, nextAuthUser) => {
    if (nextProfile) {
      setCandidateProfile(nextProfile);
    }
    if (nextAuthUser) {
      setAuthUser(nextAuthUser);
    }
    const resolvedName = (
      nextProfile?.full_name ||
      nextProfile?.name ||
      nextAuthUser?.user_metadata?.full_name ||
      nextAuthUser?.user_metadata?.name ||
      ''
    ).trim();
    if (!resolvedName) return;

    setSession((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, name: resolvedName };
      saveSession(updated);
      return updated;
    });

    const matchEmail = (nextProfile?.email || nextAuthUser?.email || '').toLowerCase();
    const matchProfileId = nextProfile?.profile_id || '';
    setStudents((prev) => {
      const updated = prev.map((s) =>
        (matchProfileId && s.student_id === matchProfileId) ||
        (matchEmail && s.email?.toLowerCase() === matchEmail)
          ? { ...s, name: resolvedName }
          : s
      );
      const changed = updated.find((s, i) => s !== prev[i]);
      if (changed) saveStudents(updated, changed);
      return changed ? updated : prev;
    });
    setRecruiters((prev) => {
      const updated = prev.map((r) =>
        (matchProfileId && r.recruiter_id === matchProfileId) ||
        (matchEmail && r.email?.toLowerCase() === matchEmail)
          ? { ...r, name: resolvedName }
          : r
      );
      const changed = updated.some((r, i) => r !== prev[i]);
      if (changed) saveRecruiters(updated);
      return changed ? updated : prev;
    });
  };

  const forceSignOutDeletedProfile = async (reasonMessage = PROFILE_REMOVED_MESSAGE) => {
    const finalMessage = reasonMessage || PROFILE_REMOVED_MESSAGE;
    const now = Date.now();
    const shouldAnnounce = now - lastDeletedNoticeAtRef.current > 2000;
    lastDeletedNoticeAtRef.current = now;

    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    clearAuthIntent();
    saveSession(null);
    setAuthUser(null);
    setSession(null);
    setCandidateProfile(null);
    setUserApplications([]);
    setProfileModalOpen(false);
    setPostOppModalOpen(false);
    setPendingOtpEmail('');
    if (shouldAnnounce) {
      setAuthNoticeError(finalMessage);
      notify(finalMessage);
    }
    setPage('login');
    pushRouteUrl('login');
  };

  const loadProtectedUserData = async (userId) => {
    if (!userId) {
      setCandidateProfile(null);
      setUserApplications([]);
      return;
    }
    const [profRes, appsRes] = await Promise.all([
      fetchCandidateProfile(userId).catch(() => ({ data: null, error: null })),
      fetchUserApplications(userId).catch(() => ({ data: [], error: null })),
    ]);
    const loadedProfile = profRes?.data || null;
    setCandidateProfile(loadedProfile);
    setUserApplications(Array.isArray(appsRes?.data) ? appsRes.data : []);
    if (loadedProfile) {
      const profName = (loadedProfile.full_name || loadedProfile.name || '').trim();
      if (profName) {
        syncProfileIdentityIntoState(loadedProfile, null);
        setSession((prev) => {
          if (!prev) return prev;
          const nextRole = loadedProfile.role || prev.role;
          if (prev.name === profName && prev.role === nextRole) return prev;
          const updated = { ...prev, name: profName, role: nextRole };
          saveSession(updated);
          return updated;
        });
      }
    }
  };

  // Optional Supabase remote hydration + Auth session sync (including Google OAuth return)
  useEffect(() => {
    let active = true;
    const isOAuthReturn =
      typeof window !== 'undefined' &&
      (window.location.pathname.startsWith('/auth/callback') ||
        window.location.search.includes('code=') ||
        window.location.hash.includes('access_token='));

    let handledOAuthRedirect = false;
    const applyRestoredSession = (restored, nextUser = null) => {
      if (!active || !restored) return;
      if (nextUser) setAuthUser(nextUser);
      setAuthNoticeError('');
      setSession((prev) => {
        const merged =
          prev && prev.user_id === restored.user_id
            ? { ...prev, ...restored }
            : restored;
        saveSession(merged);
        return merged;
      });
      if (isOAuthReturn && !handledOAuthRedirect) {
        handledOAuthRedirect = true;
        const targetPortal = `${restored.role}-portal`;
        const nextPath = PAGE_TO_PATH[targetPortal] || '/';
        window.history.replaceState({ page: targetPortal }, '', nextPath);
        setPage(targetPortal);
        notify(`Welcome, ${restored.name}! Signed in with Google.`);
      }
    };

    const verifyAndHydrateAuth = async (fallbackUser = null) => {
      try {
        const restored = await restoreSupabaseSession({ isOAuthReturn });
        if (!active) return;
        if (restored) {
          const { data: userData } = await supabase.auth.getUser().catch(() => ({ data: null }));
          const verifiedUser = userData?.user || fallbackUser;
          if (!active) return;
          setAuthUser(verifiedUser || null);
          applyRestoredSession(restored, verifiedUser);
          if (verifiedUser?.id) {
            loadProtectedUserData(verifiedUser.id);
          }
        } else if (!fallbackUser) {
          setAuthUser(null);
        }
      } catch (err) {
        if (!active) return;
        if (err?.code === 'PROFILE_DELETED') {
          await forceSignOutDeletedProfile(err.message);
        } else if (err?.code === 'EMAIL_NOT_CONFIRMED') {
          const targetEmail = (err.email || fallbackUser?.email || getPendingOtpEmail() || '')
            .trim()
            .toLowerCase();
          saveSession(null);
          setSession(null);
          setAuthUser(null);
          if (targetEmail) {
            setPendingOtpStorage(targetEmail);
            setPendingOtpEmail(targetEmail);
          }
          // Keep user on /signup (or /login) so the 6-digit OTP box stays visible
          const targetPage = pageRef.current === 'signup' ? 'signup' : 'login';
          setPage(targetPage);
          pushRouteUrl(targetPage);
        } else {
          // Never swallow OAuth/profile setup errors silently — show them clearly on /login
          const msg = err?.message || 'Unable to complete sign-in. Please try again.';
          setAuthNoticeError(msg);
          notify(msg);
          setPage('login');
          pushRouteUrl('login');
        }
      } finally {
        if (active) setAuthCheckCompleted(true);
      }
    };

    // Always load public Verified Opportunities Feed, Jobs, Internships, & Companies from Supabase
    loadLiveOpportunities();
    loadVerifiedCompanies();
    loadLivePortalData();

    if (isSupabaseConfigured && supabase) {
      supabase.auth
        .getSession()
        .then(({ data }) => {
          if (!active) return;
          const user = data?.session?.user || null;
          if (user) {
            verifyAndHydrateAuth(user);
          } else {
            setAuthUser(null);
            setAuthCheckCompleted(true);
            if (typeof window !== 'undefined' && window.location.pathname.startsWith('/auth/callback')) {
              const params = new URLSearchParams(window.location.search);
              const errMsg = params.get('error_description') || params.get('error');
              const hasCode = params.has('code') || window.location.hash.includes('access_token=');
              if (errMsg || !hasCode) {
                if (errMsg) {
                  setAuthNoticeError(errMsg);
                  notify(errMsg);
                }
                setPage('login');
                pushRouteUrl('login');
              }
            }
          }
        })
        .catch(() => {
          if (active) setAuthCheckCompleted(true);
        });
    }
    hydrateFromRemoteSupabase()
      .then((remote) => {
        if (!active || !remote) return;
        if (remote.companies) setCompanies(remote.companies);
        if (remote.jobs) setJobs(remote.jobs);
        if (remote.applications) setApplications(remote.applications);
        if (remote.categories) setCategories(remote.categories);
      })
      .catch(() => {});

    let subscription = null;
    if (isSupabaseConfigured && supabase) {
      const { data } = supabase.auth.onAuthStateChange((event, nextSupabaseSession) => {
        if (!active) return;
        const user = nextSupabaseSession?.user || null;

        if (event === 'SIGNED_OUT' || !user) {
          setAuthUser(null);
          setSession(null);
          saveSession(null);
          setCandidateProfile(null);
          setUserApplications([]);
          setProfileModalOpen(false);
        } else if (
          event === 'INITIAL_SESSION' ||
          event === 'SIGNED_IN' ||
          event === 'TOKEN_REFRESHED' ||
          event === 'USER_UPDATED'
        ) {
          verifyAndHydrateAuth(user);
        }
      });
      subscription = data?.subscription || null;
    }

    let unsubscribeRealtime = () => {};
    if (isSupabaseConfigured && supabase) {
      unsubscribeRealtime = subscribeToThiranXRealtime(() => {
        if (!active) return;
        loadLivePortalData({ silent: true });
        loadLiveOpportunities();
        loadVerifiedCompanies();
      });
    }

    return () => {
      active = false;
      subscription?.unsubscribe?.();
      unsubscribeRealtime();
    };
  }, []);

  const navigate = (nextPage) => {
    if (PORTAL_PAGES.includes(nextPage)) {
      const emailUnverified =
        isSupabaseConfigured && authUser && !isUserEmailConfirmed(authUser);
      if (!session || emailUnverified) {
        if (emailUnverified) {
          const unverifiedEmail = (authUser.email || '').trim().toLowerCase();
          if (unverifiedEmail) {
            setPendingOtpStorage(unverifiedEmail);
            setPendingOtpEmail(unverifiedEmail);
          }
          notify('Please verify your email with the 6-digit OTP code before accessing your dashboard.');
        } else {
          notify('Please sign in to access your role portal.');
        }
        const targetPage = pageRef.current === 'signup' ? 'signup' : 'login';
        setPage(targetPage);
        pushRouteUrl(targetPage);
        window.scrollTo(0, 0);
        return;
      }
      const expectedRole = nextPage.replace('-portal', '');
      if (session.role !== expectedRole) {
        const redirectPage = `${session.role}-portal`;
        notify(`Signed in as ${session.role}. Redirecting to your dashboard.`);
        setPage(redirectPage);
        pushRouteUrl(redirectPage);
        window.scrollTo(0, 0);
        return;
      }
    }
    if (!showIntro) setAnimatePage(true);
    setPage(nextPage);
    pushRouteUrl(nextPage);
    window.scrollTo(0, 0);
  };

  const authoritativeDisplayName = (
    candidateProfile?.full_name ||
    candidateProfile?.name ||
    session?.name ||
    authUser?.user_metadata?.full_name ||
    authUser?.user_metadata?.name ||
    ''
  ).trim();

  const activeStudent = useMemo(() => {
    if (!session || session.role !== 'student') return null;
    const match = students.find(
      (s) =>
        s.student_id === session.profile_id ||
        s.email?.toLowerCase() === session.email?.toLowerCase()
    );
    if (match) {
      return authoritativeDisplayName && match.name !== authoritativeDisplayName
        ? { ...match, name: authoritativeDisplayName }
        : match;
    }
    const today = new Date().toISOString().slice(0, 10);
    return {
      student_id: session.profile_id,
      name: authoritativeDisplayName || session.name,
      email: session.email,
      degree: 'B.Tech Computer Science',
      cgpa: 8.0,
      batch: 2026,
      city: 'Bengaluru',
      district: 'Bengaluru Urban',
      preferred_work_mode: 'All',
      skills: ['JavaScript', 'React.js', 'SQL', 'Git'],
      resume_filename: '',
      resume_updated: today,
      status: 'Active',
    };
  }, [session, students, authoritativeDisplayName]);

  const activeRecruiter = useMemo(() => {
    if (!session || session.role !== 'recruiter') return null;
    return (
      recruiters.find(
        (r) =>
          r.recruiter_id === session.profile_id ||
          r.email?.toLowerCase() === session.email?.toLowerCase()
      ) || null
    );
  }, [session, recruiters]);

  // Ensure restored Supabase/Google sessions always have their own stored student/recruiter profile
  useEffect(() => {
    if (!session) return;
    if (session.role === 'student') {
      const exists = students.some(
        (s) =>
          s.student_id === session.profile_id ||
          s.email?.toLowerCase() === session.email?.toLowerCase()
      );
      if (!exists && activeStudent) {
        const nextStudents = [...students, activeStudent];
        setStudents(nextStudents);
        saveStudents(nextStudents, activeStudent);
      }
    } else if (session.role === 'recruiter') {
      const recExists = recruiters.some(
        (r) =>
          r.recruiter_id === session.profile_id ||
          r.email?.toLowerCase() === session.email?.toLowerCase()
      );
      if (!recExists) {
        const newRecruiter = {
          recruiter_id: session.profile_id,
          name: session.name,
          email: session.email,
          company_id: session.company_id || companies[0]?.company_id || 'comp-1',
          title: 'Talent Acquisition Lead',
          status: 'Active',
        };
        const nextRecruiters = [...recruiters, newRecruiter];
        setRecruiters(nextRecruiters);
        saveRecruiters(nextRecruiters);
      }
    }
  }, [session, activeStudent, students, recruiters, companies]);

  const savedIds = useMemo(() => {
    if (!activeStudent) return [];
    return savedByStudent[activeStudent.student_id] || [];
  }, [activeStudent, savedByStudent]);

  const recentIds = useMemo(() => {
    if (!activeStudent) return [];
    return recentByStudent[activeStudent.student_id] || [];
  }, [activeStudent, recentByStudent]);

  // Auth Callbacks
  const handleAuthSuccess = (nextSession, extra) => {
    setAuthNoticeError('');
    setSession(nextSession);
    saveSession(nextSession);
    setAuthCheckCompleted(true);
    if (isSupabaseConfigured && supabase && nextSession?.auth_provider === 'supabase') {
      supabase.auth
        .getUser()
        .then(({ data }) => {
          if (data?.user) {
            setAuthUser(data.user);
            loadProtectedUserData(data.user.id);
          }
        })
        .catch(() => {});
    }

    if (nextSession.role === 'student') {
      const exists = students.some(
        (s) => s.student_id === nextSession.profile_id || s.email === nextSession.email
      );
      if (!exists) {
        const today = new Date().toISOString().slice(0, 10);
        const newStudent = {
          student_id: nextSession.profile_id,
          name: nextSession.name,
          email: nextSession.email,
          degree: extra?.degree || 'B.Tech Computer Science',
          cgpa: extra?.cgpa || 8.0,
          batch: extra?.batch || 2026,
          city: extra?.city || 'Bengaluru',
          district: extra?.city || 'Bengaluru Urban',
          preferred_work_mode: 'All',
          skills: ['JavaScript', 'React.js', 'SQL', 'Git'],
          resume_filename: '',
          resume_updated: today,
          status: 'Active',
        };
        const updatedStudents = [...students, newStudent];
        setStudents(updatedStudents);
        saveStudents(updatedStudents, newStudent);
      }
    } else if (nextSession.role === 'recruiter') {
      let targetCompanyId = nextSession.company_id;
      if (extra?.newCompanyName) {
        const cleanDomain =
          extra.newCompanyDomain ||
          `${extra.newCompanyName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`;
        const initials = extra.newCompanyName
          .trim()
          .split(/\s+/)
          .map((w) => w[0])
          .join('')
          .slice(0, 2)
          .toUpperCase() || 'CO';
        const newCompany = {
          company_id: targetCompanyId,
          name: extra.newCompanyName,
          domain: cleanDomain,
          logo_initials: initials,
          logo_color: '#17152e',
          verified_status: 'pending',
          verified_at: null,
          verified_by: null,
          industry: 'Technology',
          company_size: '50-200',
          headquarters: extra.city || 'Bengaluru, Karnataka',
          website: `https://${cleanDomain}`,
          description: `${extra.newCompanyName} — newly registered recruiter organization awaiting domain trust verification.`,
          trust_metrics: {
            response_rate: 'New',
            avg_review_days: 'Pending',
            hires_this_quarter: 0,
            domain_dns_match: false,
          },
        };
        const nextCompanies = [...companies, newCompany];
        setCompanies(nextCompanies);
        saveCompanies(nextCompanies, newCompany);
      }

      const recExists = recruiters.some(
        (r) => r.recruiter_id === nextSession.profile_id || r.email === nextSession.email
      );
      if (!recExists) {
        const newRecruiter = {
          recruiter_id: nextSession.profile_id,
          name: nextSession.name,
          email: nextSession.email,
          company_id: targetCompanyId,
          title: 'Talent Acquisition Lead',
          status: 'Active',
        };
        const nextRecruiters = [...recruiters, newRecruiter];
        setRecruiters(nextRecruiters);
        saveRecruiters(nextRecruiters);
      }
    }

    const nextPortal = `${nextSession.role}-portal`;
    notify(`Welcome, ${nextSession.name}! Opened ${nextSession.role} portal.`);
    setPage(nextPortal);
    pushRouteUrl(nextPortal);
    window.scrollTo(0, 0);
  };

  const handleGoogleSignIn = async () => {
    try {
      setAuthIntent('login', 'student');
      const res = await signInWithGoogle('student', { isSignup: false });
      if (res?.blockedInIframe && res?.url) {
        setGoogleOAuthModalUrl(res.url);
      }
    } catch (err) {
      notify(err?.message || 'Unable to start Google Sign-In.');
    }
  };

  const handleOpenProfile = (tab = 'profile') => {
    if (!authUser) {
      navigate('login');
      return;
    }
    setProfileModalTab(tab);
    setProfileModalOpen(true);
  };

  const handleOpenPostOpportunity = () => {
    if (!authUser) {
      notify('Please sign in to post a verified opportunity.');
      navigate('login');
      return;
    }
    setPostOppModalOpen(true);
    loadVerifiedCompanies();
  };

  const handleUpdateDisplayName = async (newName) => {
    if (!authUser) {
      throw new Error('Please sign in first.');
    }
    try {
      const { profile: updatedProfile, authUser: updatedAuthUser } =
        await updateProfileDisplayName(authUser, newName);
      syncProfileIdentityIntoState(updatedProfile, updatedAuthUser);
      notify(`Profile name updated to "${updatedProfile?.full_name || newName}".`);
      return updatedProfile;
    } catch (err) {
      if (err?.code === 'PROFILE_DELETED') {
        await forceSignOutDeletedProfile();
      }
      throw err;
    }
  };

  const handleSaveCandidateProfile = async ({
    full_name,
    skills,
    resume_text,
    preferred_domain,
    preferred_work_mode,
  }) => {
    if (!authUser) {
      throw new Error('Please sign in first.');
    }
    try {
      const { profile: updatedProfile, authUser: updatedAuthUser } =
        await updateCandidateProfile(authUser, {
          full_name,
          skills,
          resume_text,
          preferred_domain,
          preferred_work_mode,
        });
      syncProfileIdentityIntoState(updatedProfile, updatedAuthUser);
      notify('Profile name, resume, skills, and preferences saved.');
      return updatedProfile;
    } catch (err) {
      if (err?.code === 'PROFILE_DELETED') {
        await forceSignOutDeletedProfile();
      }
      throw err;
    }
  };

  const handleApplyOpportunity = async (opportunity) => {
    if (!authUser) {
      notify('Please sign in to apply for this opportunity.');
      navigate('login');
      return;
    }
    if (!opportunity?.id) return;
    if (userApplications.some((a) => a.opportunity_id === opportunity.id)) {
      notify('You have already applied to this opportunity.');
      return;
    }

    setApplyingOpportunityId(opportunity.id);
    try {
      const created = await submitOneClickApplication({
        userId: authUser.id,
        opportunityId: opportunity.id,
      });
      const enrichedCreated = {
        ...created,
        opportunities: opportunity,
      };
      setUserApplications((prev) => [enrichedCreated, ...prev]);
      notify(`Applied to ${opportunity.title}! Track it anytime in your Profile.`);
    } catch (err) {
      if (err?.code === 'ALREADY_APPLIED') {
        await loadProtectedUserData(authUser.id);
      }
      notify(err?.message || 'Unable to submit application.');
    } finally {
      setApplyingOpportunityId(null);
    }
  };

  const handleLogout = async () => {
    try {
      await signOutLocal();
    } catch {
      // continue clearing local state cleanly
    }
    setAuthUser(null);
    setCandidateProfile(null);
    setUserApplications([]);
    setProfileModalOpen(false);
    setPostOppModalOpen(false);
    setSession(null);
    saveSession(null);
    setPage('home');
    pushRouteUrl('home');
    notify('You have been signed out cleanly.');
    window.scrollTo(0, 0);
  };

  // Public Search & Navigation Helpers
  const handleQuickSearch = (query) => {
    setPublicSearchFilters({ query, location: '', category: 'all', workMode: 'all' });
    navigate('jobs');
  };

  const handleLaunchSearch = ({ query, location, city, category, type, workMode }) => {
    setPublicSearchFilters({
      query: query || '',
      location: location || (city && city !== 'All' ? city : ''),
      category: category || 'all',
      workMode: workMode || 'all',
    });
    navigate(type === 'internship' ? 'internships' : 'jobs');
  };

  const handleOpenOpportunity = (job) => {
    setSelectedJobId(job.job_id);
    if (activeStudent) {
      const prev = recentByStudent[activeStudent.student_id] || [];
      const nextList = [job.job_id, ...prev.filter((id) => id !== job.job_id)].slice(0, 8);
      const nextMap = { ...recentByStudent, [activeStudent.student_id]: nextList };
      setRecentByStudent(nextMap);
      saveRecentlyViewed(nextMap);
    }
    const targetPage = job.is_internship ? 'internship-details' : 'job-details';
    setPage(targetPage);
    pushRouteUrl(targetPage, job.job_id, selectedCompanyId);
    window.scrollTo(0, 0);
  };

  const handleOpenCompany = (companyId) => {
    setSelectedCompanyId(companyId);
    setPage('company-profile');
    pushRouteUrl('company-profile', selectedJobId, companyId);
    window.scrollTo(0, 0);
  };

  // Student Features
  const handleToggleSave = (jobId) => {
    if (!activeStudent) {
      notify('Sign in as a Student to save opportunities to your shortlist.');
      navigate('login');
      return;
    }
    const prev = savedByStudent[activeStudent.student_id] || [];
    const exists = prev.includes(jobId);
    const nextList = exists ? prev.filter((id) => id !== jobId) : [jobId, ...prev];
    const nextMap = { ...savedByStudent, [activeStudent.student_id]: nextList };
    setSavedByStudent(nextMap);
    saveSavedOpportunities(nextMap);
    notify(exists ? 'Removed from saved opportunities.' : 'Saved to your shortlist.');
  };

  const handleUpdateStudent = async (updatedStudent) => {
    const prevStudent = students.find((s) => s.student_id === updatedStudent.student_id);
    const newName = String(updatedStudent.name || '').trim();
    const prevName = String(prevStudent?.name || authoritativeDisplayName || '').trim();

    if (authUser && newName.length >= 2 && newName !== prevName) {
      try {
        const { profile: updatedProfile, authUser: updatedAuthUser } =
          await updateProfileDisplayName(authUser, newName);
        const next = students.map((s) =>
          s.student_id === updatedStudent.student_id ? { ...updatedStudent, name: newName } : s
        );
        setStudents(next);
        saveStudents(next, { ...updatedStudent, name: newName });
        syncProfileIdentityIntoState(updatedProfile, updatedAuthUser);
        notify(`Name updated to "${newName}" across your profile and account.`);
        return updatedProfile;
      } catch (err) {
        if (err?.code === 'PROFILE_DELETED') {
          await forceSignOutDeletedProfile(err.message);
        }
        notify(err?.message || 'Unable to sync name to your Supabase profile.');
        throw err;
      }
    }

    const next = students.map((s) =>
      s.student_id === updatedStudent.student_id ? updatedStudent : s
    );
    setStudents(next);
    saveStudents(next, updatedStudent);
    notify('Student profile, skills, and eligibility updated.');
  };

  const handleApply = (jobOrId) => {
    const job =
      typeof jobOrId === 'string'
        ? liveAllOpportunities.find((j) => j.job_id === jobOrId) ||
          jobs.find((j) => j.job_id === jobOrId)
        : jobOrId;
    if (!job) {
      notify('Opportunity could not be found.');
      return;
    }
    if (job.source === 'supabase' && job.raw_opportunity) {
      handleApplyOpportunity(job.raw_opportunity);
      return;
    }
    if (isJobExpired(job.expiry_date) || job.is_archived) {
      notify('Applications blocked: this opportunity has expired or is archived.');
      return;
    }
    const company = companies.find((c) => c.company_id === job.company_id);
    if (company?.verified_status === 'flagged') {
      notify('Applications blocked: this company has been flagged during trust review.');
      return;
    }
    if (!session) {
      notify('Please log in as a Student to apply for this opportunity.');
      navigate('login');
      return;
    }
    if (session.role !== 'student' || !activeStudent) {
      notify('Switch to a Student account to submit job or internship applications.');
      return;
    }
    if (activeStudent.status === 'Suspended') {
      notify('Your student account is currently suspended. Contact Admin support.');
      return;
    }
    const alreadyApplied = applications.some(
      (a) => a.job_id === job.job_id && a.student_id === activeStudent.student_id
    );
    if (alreadyApplied) {
      notify('You have already applied to this opportunity.');
      return;
    }

    const evalResult = evaluateJobMatch(activeStudent, job);
    const today = new Date().toISOString().slice(0, 10);
    const initialNote = 'Submitted via Thiran X portal. Initial screening pending.';
    const newApp = {
      application_id: `app-${Date.now().toString().slice(-4)}`,
      job_id: job.job_id,
      student_id: activeStudent.student_id,
      student_name: activeStudent.name,
      student_cgpa: activeStudent.cgpa,
      student_batch: activeStudent.batch,
      student_city: activeStudent.city,
      student_district: activeStudent.district || activeStudent.city || '',
      student_skills: activeStudent.skills,
      resume_url: activeStudent.resume_filename || '',
      status: 'Applied',
      applied_date: today,
      updated_date: today,
      match_percentage: evalResult.matchPercentage,
      recruiter_note: initialNote,
      timeline: [{ stage: 'Applied', date: today, completed: true, note: initialNote }],
    };

    const nextApps = [newApp, ...applications];
    setApplications(nextApps);
    saveApplications(nextApps, newApp);
    notify(`Application submitted for ${job.title}! Track live progress in My Applications.`);
  };

  const handleReportJob = (jobId) => {
    let targetJob = null;
    const nextJobs = jobs.map((j) => {
      if (j.job_id === jobId) {
        targetJob = { ...j, reported_count: (j.reported_count || 0) + 1 };
        return targetJob;
      }
      return j;
    });
    setJobs(nextJobs);
    if (targetJob) {
      saveJobs(nextJobs, null, jobId, { reported_count: targetJob.reported_count });
    }
  };

  // Recruiter & Admin Handlers
  const handleUpdateApplicationStatus = (appId, nextStatus, note) => {
    const today = new Date().toISOString().slice(0, 10);
    let patchedApp = null;
    const nextApps = applications.map((app) => {
      if (app.application_id !== appId) return app;
      const existingTimeline = Array.isArray(app.timeline) ? [...app.timeline] : [];
      const effectiveNote = note ?? app.recruiter_note ?? '';
      const existingIdx = existingTimeline.findIndex((t) => t.stage === nextStatus);
      if (existingIdx === -1) {
        existingTimeline.push({
          stage: nextStatus,
          date: today,
          completed: true,
          note: effectiveNote,
        });
      } else {
        existingTimeline[existingIdx] = {
          ...existingTimeline[existingIdx],
          date: today,
          note: effectiveNote,
        };
      }
      patchedApp = {
        ...app,
        status: nextStatus,
        updated_date: today,
        recruiter_note: effectiveNote,
        timeline: existingTimeline,
      };
      return patchedApp;
    });
    setApplications(nextApps);
    if (patchedApp) {
      saveApplications(nextApps, null, appId, {
        status: patchedApp.status,
        updated_date: patchedApp.updated_date,
        recruiter_note: patchedApp.recruiter_note,
        timeline: patchedApp.timeline,
      });
    }
    notify(`Applicant moved to "${nextStatus}".`);
  };

  const handleCreateJob = (newJob) => {
    if (activeRecruiter?.status === 'Suspended') {
      notify('Your recruiter account is suspended and cannot publish opportunities.');
      return;
    }
    const targetCompany = companies.find((c) => c.company_id === newJob.company_id);
    if (targetCompany?.verified_status === 'flagged') {
      notify('Publishing blocked: this company is flagged under trust review.');
      return;
    }
    const nextJobs = [newJob, ...jobs];
    setJobs(nextJobs);
    saveJobs(nextJobs, newJob);
    notify(`Published "${newJob.title}" to Thiran X portal.`);
  };

  const handleUpdateJob = (jobId, patch) => {
    if (activeRecruiter?.status === 'Suspended') {
      notify('Your recruiter account is suspended and cannot edit opportunities.');
      return;
    }
    const nextJobs = jobs.map((j) => (j.job_id === jobId ? { ...j, ...patch } : j));
    setJobs(nextJobs);
    saveJobs(nextJobs, null, jobId, patch);
    notify('Opportunity listing updated.');
  };

  const handleArchiveJob = (jobId, archiveState) => {
    const nextJobs = jobs.map((j) =>
      j.job_id === jobId ? { ...j, is_archived: archiveState } : j
    );
    setJobs(nextJobs);
    saveJobs(nextJobs, null, jobId, { is_archived: archiveState });
    notify(archiveState ? 'Listing archived cleanly.' : 'Listing restored to active pool.');
  };

  const handleUpdateCompany = (companyId, patch) => {
    let updatedCompany = null;
    const nextCompanies = companies.map((c) => {
      if (c.company_id === companyId) {
        updatedCompany = { ...c, ...patch };
        return updatedCompany;
      }
      return c;
    });
    setCompanies(nextCompanies);
    saveCompanies(nextCompanies, updatedCompany);
    notify('Company profile updated.');
  };

  const handleVerifyCompany = (companyId, verifiedStatus) => {
    const today = new Date().toISOString().slice(0, 10);
    let updatedCompany = null;
    const nextCompanies = companies.map((c) => {
      if (c.company_id === companyId) {
        updatedCompany = {
          ...c,
          verified_status: verifiedStatus,
          verified_at: verifiedStatus === 'verified' ? today : null,
          verified_by: verifiedStatus === 'verified' ? session?.name || 'Thiran X Trust Desk' : null,
          trust_metrics: {
            ...(c.trust_metrics || {}),
            domain_dns_match:
              verifiedStatus === 'verified'
                ? true
                : verifiedStatus === 'flagged'
                  ? false
                  : Boolean(c.trust_metrics?.domain_dns_match),
          },
        };
        return updatedCompany;
      }
      return c;
    });
    setCompanies(nextCompanies);
    saveCompanies(nextCompanies, updatedCompany);
    notify(`Company trust status updated to "${verifiedStatus}".`);
  };

  const handleToggleStudentStatus = (studentId) => {
    let updatedStudent = null;
    const next = students.map((s) => {
      if (s.student_id === studentId) {
        updatedStudent = {
          ...s,
          status: s.status === 'Suspended' ? 'Active' : 'Suspended',
        };
        return updatedStudent;
      }
      return s;
    });
    setStudents(next);
    saveStudents(next, updatedStudent);
    notify(`Student account ${updatedStudent?.status === 'Suspended' ? 'suspended' : 'reactivated'}.`);
  };

  const handleToggleRecruiterStatus = (recruiterId) => {
    const next = recruiters.map((r) =>
      r.recruiter_id === recruiterId
        ? { ...r, status: r.status === 'Suspended' ? 'Active' : 'Suspended' }
        : r
    );
    setRecruiters(next);
    saveRecruiters(next);
    notify('Recruiter account status updated.');
  };

  const handleDismissReports = (jobId) => {
    const nextJobs = jobs.map((j) =>
      j.job_id === jobId ? { ...j, reported_count: 0 } : j
    );
    setJobs(nextJobs);
    saveJobs(nextJobs, null, jobId, { reported_count: 0 });
    notify('Reports dismissed after moderation review.');
  };

  const handleAddCategory = (name, description) => {
    const newCat = {
      category_id: `cat-${Date.now().toString().slice(-4)}`,
      name,
      description,
    };
    const next = [...categories, newCat];
    setCategories(next);
    saveCategories(next);
    notify(`Category "${name}" added.`);
  };

  const handleDeleteCategory = (categoryId) => {
    const next = categories.filter((c) => c.category_id !== categoryId);
    setCategories(next);
    saveCategories(next);
    notify('Category removed.');
  };

  const handleSubmitContact = (message) => {
    const next = [{ ...message, created_at: new Date().toISOString() }, ...contactMessages];
    setContactMessages(next);
    saveContactMessage(next, message);
    notify('Support inquiry recorded.');
  };

  const useSupabasePublicCatalog = Boolean(isSupabaseConfigured && supabase);
  const liveAllOpportunities = useMemo(
    () => [...liveJobs, ...liveInternships],
    [liveJobs, liveInternships]
  );
  const publicJobs = useSupabasePublicCatalog ? liveJobs : jobs;
  const publicInternships = useSupabasePublicCatalog ? liveInternships : jobs;
  const publicAllOpportunities = useSupabasePublicCatalog ? liveAllOpportunities : jobs;
  const publicCompanies = useSupabasePublicCatalog ? liveCompanies : companies;

  const activeRolesCount = useMemo(
    () => publicAllOpportunities.filter((j) => !j.is_archived && !isJobExpired(j.expiry_date)).length,
    [publicAllOpportunities]
  );
  const verifiedCompaniesCount = useMemo(
    () => publicCompanies.filter((c) => c.verified_status === 'verified').length,
    [publicCompanies]
  );

  // Toast UI (shared across public website and portals)
  const toastNode = toast && (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex max-w-md items-center gap-2.5 rounded-2xl border border-[var(--accent)] bg-[var(--bg-card)] px-4 py-3 text-xs font-semibold text-[var(--text-main)] shadow-2xl"
    >
      <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent-text)]" />
      <span>{toast}</span>
    </div>
  );

  // Shared Candidate Profile & Applications Modal + Iframe-safe Google Sign-In Dialog
  const globalModalsNode = (
    <>
      <CandidateProfileModal
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        authUser={authUser}
        profile={candidateProfile}
        opportunities={liveOpportunities}
        applications={userApplications}
        onSaveProfile={handleSaveCandidateProfile}
        onUpdateDisplayName={handleUpdateDisplayName}
        initialTab={profileModalTab}
      />
      <PostOpportunityModal
        open={postOppModalOpen}
        onClose={() => setPostOppModalOpen(false)}
        verifiedCompanies={verifiedCompanies}
        companiesLoading={verifiedCompaniesLoading}
        onRefreshCompanies={loadVerifiedCompanies}
        onCreated={async (created) => {
          await Promise.all([loadLiveOpportunities(), loadLivePortalData({ silent: true })]);
          notify(`Published "${created?.title || 'Opportunity'}" to the live verified feed.`);
        }}
      />
      {googleOAuthModalUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Continue Google Sign-In"
          onClick={() => setGoogleOAuthModalUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl border border-white/70 bg-white/95 p-6 text-center shadow-2xl"
          >
            <h2 className="font-display text-lg font-extrabold text-[#0F172A]">
              Sign in with Google
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#475569]">
              Google Sign-In opens in a new tab when viewed inside an embedded preview. Click below
              to continue securely with your Google account.
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <a
                href={googleOAuthModalUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setGoogleOAuthModalUrl(null)}
                className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#0EA5E9] px-5 py-2.5 text-xs font-semibold text-white shadow"
              >
                Open Google Sign-In in new tab →
              </a>
              <button
                type="button"
                onClick={() => setGoogleOAuthModalUrl(null)}
                className="rounded-full border border-slate-200 px-5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );

  // Keeps decoded GPU image bitmaps permanently warm across all tabs (zero pop-in delay)
  const imageWarmupNode = (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 h-px w-px overflow-hidden opacity-[0.002]"
    >
      {PRELOAD_ASSETS.map((src) => (
        <img
          key={src}
          src={src}
          alt=""
          loading="eager"
          decoding="sync"
          fetchpriority="high"
          width="1"
          height="1"
        />
      ))}
    </div>
  );

  const isPortalEmailVerified =
    !isSupabaseConfigured ||
    (authCheckCompleted && (!authUser || isUserEmailConfirmed(authUser)));

  // Dedicated Role Dashboards (Full-screen Sidebar PortalLayout)
  if (
    page === 'student-portal' &&
    session?.role === 'student' &&
    activeStudent &&
    isPortalEmailVerified
  ) {
    return (
      <>
        {imageWarmupNode}
        {showIntro && (
          <WelcomeSplash
            onSelectTarget={(target) => {
              if (target && target !== page) navigate(target);
            }}
            onEnter={() => {
              setShowIntro(false);
            }}
          />
        )}
        <StudentDashboard
          student={activeStudent}
          companies={companies}
          categories={categories}
          jobs={jobs}
          applications={applications}
          savedIds={savedIds}
          recentIds={recentIds}
          onToggleSave={handleToggleSave}
          onUpdateStudent={handleUpdateStudent}
          onApply={handleApply}
          onOpenOpportunity={handleOpenOpportunity}
          onGoPublicHome={() => navigate('home')}
          onLogout={handleLogout}
          onNotify={notify}
        />
        {toastNode}
      </>
    );
  }

  if (page === 'recruiter-portal' && session?.role === 'recruiter' && isPortalEmailVerified) {
    return (
      <>
        {imageWarmupNode}
        {showIntro && (
          <WelcomeSplash
            onSelectTarget={(target) => {
              if (target && target !== page) navigate(target);
            }}
            onEnter={() => {
              setShowIntro(false);
            }}
          />
        )}
        <RecruiterWorkspace
          session={session}
          recruiterStatus={activeRecruiter?.status || 'Active'}
          companies={companies}
          categories={categories}
          jobs={jobs}
          applications={applications}
          onUpdateApplicationStatus={handleUpdateApplicationStatus}
          onCreateJob={handleCreateJob}
          onUpdateJob={handleUpdateJob}
          onArchiveJob={handleArchiveJob}
          onUpdateCompany={handleUpdateCompany}
          onGoPublicHome={() => navigate('home')}
          onLogout={handleLogout}
          onNotify={notify}
        />
        {toastNode}
      </>
    );
  }

  if (page === 'admin-portal' && session?.role === 'admin' && isPortalEmailVerified) {
    return (
      <>
        {imageWarmupNode}
        {showIntro && (
          <WelcomeSplash
            onSelectTarget={(target) => {
              if (target && target !== page) navigate(target);
            }}
            onEnter={() => {
              setShowIntro(false);
            }}
          />
        )}
        <AdminConsole
          session={session}
          students={students}
          recruiters={recruiters}
          companies={companies}
          categories={categories}
          jobs={jobs}
          applications={applications}
          contactMessages={contactMessages}
          onToggleStudentStatus={handleToggleStudentStatus}
          onToggleRecruiterStatus={handleToggleRecruiterStatus}
          onVerifyCompany={handleVerifyCompany}
          onArchiveJob={handleArchiveJob}
          onDismissReports={handleDismissReports}
          onAddCategory={handleAddCategory}
          onDeleteCategory={handleDeleteCategory}
          onGoPublicHome={() => navigate('home')}
          onLogout={handleLogout}
        />
        {toastNode}
      </>
    );
  }

  const selectedCompany =
    publicCompanies.find((c) => c.company_id === selectedCompanyId) ||
    companies.find((c) => c.company_id === selectedCompanyId) ||
    publicCompanies[0] ||
    companies[0];
  const selectedJob =
    publicAllOpportunities.find((j) => j.job_id === selectedJobId) ||
    jobs.find((j) => j.job_id === selectedJobId) ||
    publicAllOpportunities[0] ||
    jobs[0];

  // Public Website Shell (Consistent Atmosphere + Header + Transitions across Home, Jobs, Internships, Companies & more)
  return (
    <>
      {imageWarmupNode}
      {showIntro && (
        <WelcomeSplash
          key="welcome-splash"
          onSelectTarget={(target) => {
            if (target && target !== page) navigate(target);
          }}
          onEnter={() => {
            setShowIntro(false);
          }}
        />
      )}
    <div className="relative flex min-h-screen flex-col text-[var(--text-main)]">
      <PastelAtmosphere />
      <div className="relative z-10 flex min-h-screen flex-col">
      <Navbar
        currentPage={page}
        onNavigate={navigate}
        session={session}
        onLogout={handleLogout}
        onQuickSearch={handleQuickSearch}
        authUser={authUser}
        profile={candidateProfile}
        onGoogleSignIn={handleGoogleSignIn}
        onOpenProfile={() => handleOpenProfile('profile')}
        onPostOpportunity={handleOpenPostOpportunity}
        onSignOut={handleLogout}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-4 sm:px-6 lg:px-10">
        <div key={`${page}-${selectedJobId || ''}-${selectedCompanyId || ''}`} className={animatePage ? 'page-transition' : ''}>
        <PageErrorBoundary resetKey={page} onRecover={() => navigate('home')}>
        {session && page !== 'home' && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-2.5 text-xs">
            <div className="flex items-center gap-2 text-[var(--text-secondary)]">
              <Info className="h-3.5 w-3.5 text-[var(--accent-text)]" />
              <span>
                Signed in as <strong className="text-[var(--text-main)]">{authoritativeDisplayName || session.name}</strong> ({session.role})
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate(`${session.role}-portal`)}
              className="btn-accent rounded-lg px-3 py-1 font-bold"
            >
              Open {session.role} Portal →
            </button>
          </div>
        )}

        {page === 'home' && (
          <HomePage
            student={activeStudent}
            session={session}
            onLogout={handleLogout}
            companies={publicCompanies}
            categories={categories}
            jobs={publicAllOpportunities}
            applications={applications}
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onNavigate={navigate}
            onOpenOpportunity={handleOpenOpportunity}
            onOpenCompany={handleOpenCompany}
            onLaunchSearch={handleLaunchSearch}
            onApply={handleApply}
            authUser={authUser}
            onGoogleSignIn={handleGoogleSignIn}
            onOpenProfile={() => handleOpenProfile('profile')}
            onPostOpportunity={handleOpenPostOpportunity}
            onSignOut={handleLogout}
            liveOpportunities={liveOpportunities}
            liveOpportunitiesLoading={useSupabasePublicCatalog && livePortalLoading}
            liveOpportunitiesError={liveOpportunitiesError}
            onRefreshOpportunities={() => {
              loadLiveOpportunities();
              loadLivePortalData();
            }}
            candidateProfile={candidateProfile}
            userApplications={userApplications}
            applyingOpportunityId={applyingOpportunityId}
            onApplyOpportunity={handleApplyOpportunity}
          />
        )}

        {page === 'jobs' && (
          <ExploreJobsPage
            student={activeStudent}
            companies={publicCompanies}
            categories={categories}
            jobs={publicJobs}
            applications={applications}
            savedIds={savedIds}
            initialFilters={publicSearchFilters}
            onToggleSave={handleToggleSave}
            onOpenOpportunity={handleOpenOpportunity}
            onApply={handleApply}
            isLoading={useSupabasePublicCatalog && livePortalLoading}
          />
        )}

        {page === 'internships' && (
          <ExploreInternshipsPage
            student={activeStudent}
            companies={publicCompanies}
            categories={categories}
            jobs={publicInternships}
            applications={applications}
            savedIds={savedIds}
            initialFilters={publicSearchFilters}
            onToggleSave={handleToggleSave}
            onOpenOpportunity={handleOpenOpportunity}
            onApply={handleApply}
            isLoading={useSupabasePublicCatalog && livePortalLoading}
          />
        )}

        {page === 'companies' && (
          <CompaniesDirectoryPage
            companies={publicCompanies}
            jobs={publicAllOpportunities}
            onOpenCompany={handleOpenCompany}
            isLoading={useSupabasePublicCatalog && livePortalLoading}
          />
        )}

        {page === 'company-profile' && (
          <CompanyProfilePage
            company={selectedCompany}
            jobs={publicAllOpportunities}
            companies={publicCompanies}
            applications={applications}
            student={activeStudent}
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onBack={() => navigate('companies')}
            onOpenOpportunity={handleOpenOpportunity}
            onApply={handleApply}
          />
        )}

        {(page === 'job-details' || page === 'internship-details') && (
          <OpportunityDetailsPage
            jobId={selectedJob?.job_id}
            student={activeStudent}
            companies={publicCompanies}
            jobs={publicAllOpportunities}
            applications={applications}
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onApply={handleApply}
            onReportJob={handleReportJob}
            onOpenCompany={handleOpenCompany}
            onBack={() => navigate(selectedJob?.is_internship ? 'internships' : 'jobs')}
            onNotify={notify}
          />
        )}

        {page === 'career-tools' && (
          <CareerToolsPage onNavigate={navigate} session={session} />
        )}

        {page === 'about' && <AboutUsPage onNavigate={navigate} />}

        {page === 'contact' && <ContactUsPage onSubmitContact={handleSubmitContact} />}

        {(page === 'privacy' || page === 'terms') && (
          <LegalPage type={page} onNavigate={navigate} />
        )}

        {(page === 'login' || page === 'signup' || page === 'forgot-password') && (
          <AuthViews
            mode={page}
            companies={companies}
            onNavigate={navigate}
            onAuthSuccess={handleAuthSuccess}
            onNotify={notify}
            externalError={authNoticeError}
            onClearExternalError={() => setAuthNoticeError('')}
            initialOtpEmail={pendingOtpEmail}
            onClearInitialOtpEmail={() => setPendingOtpEmail('')}
          />
        )}

        {page === 'auth-callback' && (
          <div className="mx-auto my-12 max-w-md rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-8 text-center">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-[#4F46E5]" />
            <h1 className="mt-4 font-display text-lg font-bold text-[var(--text-main)]">
              Completing Sign-In...
            </h1>
            <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
              Verifying your account profile securely.
            </p>
          </div>
        )}

        {page === 'profile' && !authUser && !session && (
          <div className="mx-auto my-8 max-w-lg rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-8 text-center">
            <Lock className="mx-auto h-10 w-10 text-[var(--accent-text)]" />
            <h1 className="mt-3 font-display text-xl font-bold">Please sign in</h1>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Sign in to view and edit your profile.
            </p>
            <button
              type="button"
              onClick={() => navigate('login')}
              className="btn-accent mt-5 rounded-xl px-5 py-2.5 text-xs font-bold"
            >
              Go to Login
            </button>
          </div>
        )}

        {page === 'profile' && (authUser || session) && (
          <div className="mx-auto my-8 max-w-lg rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-8 text-center">
            <h1 className="font-display text-xl font-bold text-[var(--text-main)]">
              {authoritativeDisplayName || session?.name || 'Your Profile'}
            </h1>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {authUser?.email || session?.email || ''}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => handleOpenProfile('profile')}
                className="btn-accent rounded-xl px-5 py-2.5 text-xs font-bold"
              >
                Edit Profile &amp; Skills
              </button>
              {session?.role && (
                <button
                  type="button"
                  onClick={() => navigate(`${session.role}-portal`)}
                  className="btn-secondary rounded-xl px-5 py-2.5 text-xs font-bold"
                >
                  Open Dashboard
                </button>
              )}
            </div>
          </div>
        )}

        {PORTAL_PAGES.includes(page) && !session && (
          <div className="mx-auto max-w-lg rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-8 text-center">
            <Lock className="mx-auto h-10 w-10 text-[var(--accent-text)]" />
            <h1 className="mt-3 font-display text-xl font-bold">Authentication Required</h1>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Please sign in to access your role dashboard.
            </p>
            <button
              type="button"
              onClick={() => navigate('login')}
              className="btn-accent mt-5 rounded-xl px-5 py-2.5 text-xs font-bold"
            >
              Go to Login
            </button>
          </div>
        )}
        </PageErrorBoundary>
        </div>
      </main>

      {['about', 'contact', 'privacy', 'terms'].includes(page) && (
        <Footer
          onNavigate={navigate}
          companiesCount={verifiedCompaniesCount}
          activeRolesCount={activeRolesCount}
        />
      )}

      {globalModalsNode}
      {toastNode}
      </div>
    </div>
    </>
  );
}
