import { useState, useEffect, useMemo } from 'react';
import { StudentProfile, Opportunity, ApplicationTracking } from './types';
import { INITIAL_OPPORTUNITIES } from './data/opportunities';
import LandingPage from './components/LandingPage';
import OnboardingFlow from './components/OnboardingFlow';
import StudentDashboard from './components/StudentDashboard';
import OpportunityDetails from './components/OpportunityDetails';
import AdminPanel from './components/AdminPanel';
import LoginPage from './components/LoginPage';
import CategoryPortal from './components/CategoryPortal';
import AuthDashboard, { type DashTab } from './components/AuthDashboard';
import ProfileSettings from './components/ProfileSettings';
import ChatWidget from './components/ChatWidget';
import AllOpportunities from './components/AllOpportunities';
import AdminDashboard from './components/AdminDashboard';
import { useAuth } from './lib/auth';
import { promotePendingProfile, loadProfile, type StudentAppProfile } from './lib/profileStore';
import { fetchApplications, saveApplicationRemote, deleteApplicationRemote, syncUserRemote, fetchOpportunitiesRemote, saveOpportunityRemote, deleteOpportunityRemote } from './lib/serverApi';
import type { CategoryKey } from './types';

function ProfilePlaceholder({
  hasProfile,
  onBack,
}: {
  hasProfile: boolean;
  onBack: () => void;
}) {
  return (
    <main className="section-shell py-16">
      <section className="surface-panel-strong mx-auto flex w-full max-w-3xl flex-col gap-4 rounded-[2rem] p-8 text-center">
        <h1 className="display-font text-3xl font-bold text-white">Profil alani yakinda</h1>
        <p className="text-sm text-[var(--radar-muted)]">
          Bu ekran PROMPT 8'de doldurulacak. Simdilik profil akisinin placeholder gorunumu aktif.
        </p>
        <button type="button" onClick={onBack} className="button-primary mx-auto mt-2 px-5 py-3 text-sm">
          {hasProfile ? 'Dashboarda don' : 'Landinge don'}
        </button>
      </section>
    </main>
  );
}

export default function App() {
  // 1. Core States
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [applications, setApplications] = useState<ApplicationTracking[]>([]);
  
  // Navigation State
  const [currentView, setCurrentView] = useState<'landing' | 'onboarding' | 'dashboard' | 'profile' | 'login' | 'category' | 'auth-dashboard' | 'profile-settings' | 'all-opportunities' | 'admin-dashboard'>('landing');
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('hackathon');
  const { user: authUser, isSignedIn, signOut: authSignOut, isAdmin } = useAuth();

  // Email-bazlı admin kontrolü (Clerk publicMetadata'ya ek katman)
  const ADMIN_EMAIL = 'demir.merve5570@gmail.com';
  const isAdminUser = (authUser?.email ?? '').toLowerCase() === ADMIN_EMAIL;

  // Sayfa geçişlerinde scroll'u en üste sıfırla
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [currentView]);
  
  // Detail views and overlays
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  
  // Track visited opportunities for "Aktivitelerim" dashboard tab
  const [visitedIds, setVisitedIds] = useState<string[]>([]);

  // v5.0 — Modal için gerçek üye profilinden StudentProfile türet (uygunluk % doğru olsun)
  const modalStudent = useMemo(() => {
    const mp = authUser?.email ? loadProfile(authUser.email) : null;
    if (mp) {
      return {
        name: mp.fullName || authUser?.fullName || 'Öğrenci',
        university: mp.university || '—',
        department: mp.department || '—',
        year: mp.year,
        grade: mp.year as 1 | 2 | 3 | 4 | 5,
        gpa: mp.gpa,
        careerGoal: mp.careerGoal,
        skills: mp.skills,
        documents: mp.documents,
        interests: mp.interests,
        completedOnboarding: true,
      };
    }
    if (student?.completedOnboarding) return student;
    return {
      name: 'Demo Öğrenci',
      university: 'Samsun Ondokuz Mayıs Üniversitesi',
      department: 'Yönetim Bilişim Sistemleri',
      year: 3,
      gpa: 3.12,
      careerGoal: 'Data Analyst',
      skills: ['python', 'sql', 'excel', 'power_bi', 'git_github'],
      documents: { cv: true, transcript: false, portfolio: true, linkedin: true, github: true },
      interests: ['staj', 'burs', 'sertifika'],
      completedOnboarding: false,
    };
  }, [authUser, student]);

  // 2. Load initialized state on mount
  useEffect(() => {
    // Load student profile
    const savedStudent = localStorage.getItem('dss_radar_student');
    if (savedStudent) {
      try {
        const parsed = JSON.parse(savedStudent) as StudentProfile;
        setStudent(parsed);
        if (parsed.completedOnboarding) {
          setCurrentView('dashboard');
        }
      } catch (err) {
        console.error("Profile parsing error", err);
      }
    }

    // Load opportunities repository (Supabase live DB + localStorage fallback)
    const savedOpps = localStorage.getItem('dss_radar_opportunities');
    if (savedOpps) {
      try {
        setOpportunities(JSON.parse(savedOpps));
      } catch (err) {
        setOpportunities(INITIAL_OPPORTUNITIES);
      }
    } else {
      setOpportunities(INITIAL_OPPORTUNITIES);
      localStorage.setItem('dss_radar_opportunities', JSON.stringify(INITIAL_OPPORTUNITIES));
    }

    // Try fetching live opportunities from Supabase
    fetchOpportunitiesRemote(isAdminUser)
      .then((remoteOpps) => {
        if (remoteOpps && remoteOpps.length > 0) {
          setOpportunities(remoteOpps);
          localStorage.setItem('dss_radar_opportunities', JSON.stringify(remoteOpps));
        }
      })
      .catch((err) => {
        console.warn('[app] Supabase canlı fırsatlar çekilemedi, önbellek kullanılıyor:', err?.message ?? err);
      });

    // Load user submission checklist tracking
    const savedApps = localStorage.getItem('dss_radar_applications');
    if (savedApps) {
      try {
        setApplications(JSON.parse(savedApps));
      } catch (err) {
        setApplications([]);
      }
    }

    // Load visited opportunity history
    const savedVisited = localStorage.getItem('dss_radar_visited');
    if (savedVisited) {
      try {
        setVisitedIds(JSON.parse(savedVisited));
      } catch (err) {
        setVisitedIds([]);
      }
    }
  }, []);

  // Clerk login olunca: kullanıcıyı Supabase users tablosuna sync et
  // (giriş işlemi Supabase'de görünsün) + applications yükle.
  useEffect(() => {
    if (!isSignedIn || !authUser) return;
    let cancelled = false;
    (async () => {
      // 1) Kullanıcı kaydını Supabase'e yaz (her girişte)
      try {
        await syncUserRemote({
          email: authUser.email,
          fullName: authUser.fullName,
          avatarUrl: authUser.avatarUrl,
          role: authUser.role,
        });
      } catch (e) {
        console.warn('[app] kullanıcı sync hatası:', e?.message ?? e);
      }
      // 2) Kayıtlı applications'ları yükle
      try {
        const remote = await fetchApplications();
        if (cancelled || remote.length === 0) return;
        setApplications(remote);
        localStorage.setItem('dss_radar_applications', JSON.stringify(remote));
      } catch (e) {
        console.warn('[app] applications yüklenemedi:', e?.message ?? e);
      }
    })();
    return () => { cancelled = true; };
  }, [isSignedIn, authUser?.id]);

  // 3. Sync State mutations to localStorage
  const saveStudentProfile = (profile: StudentProfile) => {
    setStudent(profile);
    localStorage.setItem('dss_radar_student', JSON.stringify(profile));
  };

  const handleCompleteOnboarding = (profile: StudentProfile) => {
    saveStudentProfile(profile);
    setCurrentView('dashboard');
  };

  // v2.0 — Auth-driven navigation
  const [authReturnView, setAuthReturnView] = useState<'landing' | 'auth-dashboard' | 'category'>('landing');
  const [dashInitialTab, setDashInitialTab] = useState<DashTab>('basvurularim');
  const [allOppsOrigin, setAllOppsOrigin] = useState<'landing' | 'auth-dashboard' | 'category'>('landing');
  // Üye olan kişi landing'de başlar/döner; "Giriş Yap" sonrası da landing'e düşer.
  const handleGoToLogin = () => {
    setAuthReturnView('landing');
    setCurrentView('login');
  };
  const handleLoginFromPortal = () => {
    setAuthReturnView('category');
    setCurrentView('login');
  };
  // Normal dashboard girişi: sekmeyi varsayılana döndür (profil sekmesi yapışkan kalmasın).
  const handleGoToDashboard = () => {
    setDashInitialTab('basvurularim');
    setCurrentView('auth-dashboard');
  };
  const handleOpenCategory = (category: CategoryKey) => {
    setActiveCategory(category);
    setCurrentView('category');
  };
  // "Tüm Fırsatlar" landing'den, dashboard'dan ve portaldan açılıyor; "Geri" geldiği yere dönsün.
  const handleOpenAllOpportunities = (origin: 'landing' | 'auth-dashboard' | 'category' = 'landing') => {
    setAllOppsOrigin(origin);
    setCurrentView('all-opportunities');
  };
  // "Tüm Fırsatlar" → Profili Düzenle: Dashboard'un Profil sekmesine götür.
  // Üye değilse önce login, sonra aynı sekmeye düş.
  const handleOpenDashboardProfile = () => {
    setDashInitialTab('profil');
    if (!isSignedIn) {
      setAuthReturnView('auth-dashboard');
      setCurrentView('login');
      return;
    }
    setCurrentView('auth-dashboard');
  };
  const handleViewOpportunity = (opp: Opportunity) => {
    setSelectedOpportunity(opp);
    setVisitedIds((prev) => {
      const next = prev.includes(opp.id) ? prev : [opp.id, ...prev];
      localStorage.setItem('dss_radar_visited', JSON.stringify(next));
      return next;
    });
  };
  const handleAuthed = () => {
    // Pending profili (kayıt formundan) login olan kullanıcının email'ine taşı
    if (authUser?.email) {
      promotePendingProfile(authUser.email);
    }
    setCurrentView(authReturnView);
  };
  const handleAppLogout = () => {
    authSignOut();
    setCurrentView('landing');
  };
  const handleLandingLogout = () => {
    authSignOut();
    setCurrentView('landing');
  };

  // Auth-state sync: login'de giriş yaptıysa authReturnView'a, dashboard'da çıkış yaptıysa login'e
  useEffect(() => {
    if (isSignedIn && currentView === 'login') setCurrentView(authReturnView);
    if (!isSignedIn && currentView === 'auth-dashboard') setCurrentView('login');
  }, [isSignedIn, currentView, authReturnView]);

  const handleLogout = () => {
    if (window.confirm("Profili temizlemek ve çıkış yapmak istiyor musunuz? Girdiğiniz tüm GNO ve yetkinlikler silinecektir.")) {
      localStorage.removeItem('dss_radar_student');
      localStorage.removeItem('dss_radar_applications');
      localStorage.removeItem('dss_radar_visited');
      setStudent(null);
      setApplications([]);
      setVisitedIds([]);
      setCurrentView('landing');
    }
  };

  // Add opportunities (Admin)
  const handleAddOpportunity = (opp: Opportunity) => {
    const updated = [opp, ...opportunities];
    setOpportunities(updated);
    localStorage.setItem('dss_radar_opportunities', JSON.stringify(updated));
    void saveOpportunityRemote(opp).catch((e) => console.warn('[app] save opportunity sync error:', e?.message ?? e));
  };

  // Delete opportunities (Admin)
  const handleDeleteOpportunity = (oppId: string) => {
    if (window.confirm("Bu ilanı veritabanından kalıcı olarak silmek istediğinizden emin misiniz?")) {
      const updated = opportunities.filter(o => o.id !== oppId);
      setOpportunities(updated);
      localStorage.setItem('dss_radar_opportunities', JSON.stringify(updated));
      void deleteOpportunityRemote(oppId).catch((e) => console.warn('[app] delete opportunity sync error:', e?.message ?? e));
      
      // Cleanup orphan bookmarks
      const cleanedApps = applications.filter(a => a.opportunityId !== oppId);
      setApplications(cleanedApps);
      localStorage.setItem('dss_radar_applications', JSON.stringify(cleanedApps));
      const cleanedVisited = visitedIds.filter(id => id !== oppId);
      setVisitedIds(cleanedVisited);
      localStorage.setItem('dss_radar_visited', JSON.stringify(cleanedVisited));
    }
  };

  // Add/remove bookmarks (Student action) → Supabase + localStorage
  const handleToggleSaveOpportunity = (oppId: string) => {
    const exists = applications.find(a => a.opportunityId === oppId);
    let updated: ApplicationTracking[] = [];

    if (exists) {
      // Remove it if it is just "saved"
      if (exists.status === 'saved') {
        updated = applications.filter(a => a.opportunityId !== oppId);
        void deleteApplicationRemote(oppId).catch((e) => console.warn('[app] delete sync:', e?.message ?? e));
      } else {
        // Toggle state sequence to saved
        updated = applications.map(a => a.opportunityId === oppId ? { ...a, status: 'saved' as const } : a);
        void saveApplicationRemote(oppId, 'saved').catch((e) => console.warn('[app] save sync:', e?.message ?? e));
      }
    } else {
      // Add first entry in tracking index
      const newTrack: ApplicationTracking = {
        opportunityId: oppId,
        status: 'saved',
        savedAt: new Date().toISOString().split('T')[0],
        documentProgress: {}
      };
      updated = [...applications, newTrack];
      void saveApplicationRemote(oppId, 'saved').catch((e) => console.warn('[app] save sync:', e?.message ?? e));
    }

    setApplications(updated);
    localStorage.setItem('dss_radar_applications', JSON.stringify(updated));
  };

  // Update specific status preparing/applied → Supabase + localStorage
  const handleUpdateAppStatus = (oppId: string, status: 'applied' | 'preparing' | 'saved') => {
    const exists = applications.find(a => a.opportunityId === oppId);
    let updated: ApplicationTracking[] = [];
    const today = new Date().toISOString().split('T')[0];

    if (exists) {
      updated = applications.map(a => 
        a.opportunityId === oppId 
          ? { 
              ...a, 
              status, 
              appliedAt: status === 'applied' ? today : a.appliedAt 
            } 
          : a
      );
    } else {
      const newTrack: ApplicationTracking = {
        opportunityId: oppId,
        status,
        savedAt: today,
        appliedAt: status === 'applied' ? today : undefined,
        documentProgress: {}
      };
      updated = [...applications, newTrack];
    }

    setApplications(updated);
    localStorage.setItem('dss_radar_applications', JSON.stringify(updated));
    void saveApplicationRemote(oppId, status, status === 'applied' ? today : undefined).catch((e) =>
      console.warn('[app] status sync:', e?.message ?? e),
    );
  };

  return (
    <div
      id="application-root-container"
      className={`app-shell min-h-[100dvh] font-sans antialiased ${['landing', 'login', 'category', 'auth-dashboard'].includes(currentView) ? 'app-shell--landing' : ''}`}
    >
      
      {/* Dynamic Main View Router */}
      {currentView === 'landing' && (
        <LandingPage
          opportunities={opportunities}
          onStartOnboarding={() => setCurrentView('onboarding')}
          onViewOpportunity={handleViewOpportunity}
          onGoToDashboard={handleGoToDashboard}
          onGoToProfile={handleGoToDashboard}
          onLogin={handleGoToLogin}
          onLogout={handleLandingLogout}
          onOpenCategory={handleOpenCategory}
          onOpenAllOpportunities={() => handleOpenAllOpportunities('landing')}
          onGoToAdminDashboard={() => setCurrentView('admin-dashboard')}
          isAdminUser={isAdminUser}
          hasProfile={!!student?.completedOnboarding}
        />
      )}

      {currentView === 'login' && (
        <LoginPage onBack={() => setCurrentView('landing')} />
      )}

      {currentView === 'category' && (
        <CategoryPortal
          category={activeCategory}
          opportunities={opportunities}
          isSignedIn={isSignedIn}
          savedIds={applications.filter((a) => a.status === 'saved').map((a) => a.opportunityId)}
          onBack={() => setCurrentView('landing')}
          onOpenCategory={handleOpenCategory}
          onOpenAllOpportunities={() => handleOpenAllOpportunities('category')}
          onLogin={handleLoginFromPortal}
          onAuthed={handleAuthed}
          onGoToDashboard={handleGoToDashboard}
          onViewOpportunity={handleViewOpportunity}
          onToggleSaveOpportunity={handleToggleSaveOpportunity}
        />
      )}

      {currentView === 'auth-dashboard' && isSignedIn && (
        <AuthDashboard
          opportunities={opportunities}
          applications={applications}
          visitedIds={visitedIds}
          onOpenCategory={handleOpenCategory}
          onToggleSaveOpportunity={handleToggleSaveOpportunity}
          onUpdateAppStatus={handleUpdateAppStatus}
          onViewOpportunity={handleViewOpportunity}
          onLogout={handleAppLogout}
          onOpenProfile={() => setCurrentView('profile-settings')}
          onGoHome={() => setCurrentView('landing')}
          onOpenAllOpportunities={() => handleOpenAllOpportunities('auth-dashboard')}
          isAdmin={isAdmin}
          onOpenAdmin={() => setIsAdminOpen(true)}
          initialTab={dashInitialTab}
        />
      )}

      {currentView === 'all-opportunities' && (
        <AllOpportunities
          opportunities={opportunities}
          isSignedIn={isSignedIn}
          savedIds={applications.filter((a) => a.status === 'saved').map((a) => a.opportunityId)}
          visitedIds={visitedIds}
          onBack={() =>
            setCurrentView(
              allOppsOrigin === 'category'
                ? 'category'
                : allOppsOrigin === 'auth-dashboard' && isSignedIn
                  ? 'auth-dashboard'
                  : 'landing',
            )
          }
          onGoHome={() => setCurrentView('landing')}
          onLogin={handleGoToLogin}
          onViewOpportunity={handleViewOpportunity}
          onToggleSaveOpportunity={handleToggleSaveOpportunity}
          onOpenProfile={handleOpenDashboardProfile}
        />
      )}

      {currentView === 'profile-settings' && (
        <ProfileSettings onBack={() => setCurrentView(isSignedIn ? 'auth-dashboard' : 'landing')} />
      )}

      {currentView === 'onboarding' && (
        <OnboardingFlow 
          onComplete={handleCompleteOnboarding} 
        />
      )}

      {currentView === 'dashboard' && student && (
        <StudentDashboard
          student={student}
          opportunities={opportunities}
          applications={applications}
          onToggleSaveOpportunity={handleToggleSaveOpportunity}
          onUpdateAppStatus={handleUpdateAppStatus}
          onViewOpportunity={(opp) => setSelectedOpportunity(opp)}
          onLogout={handleLogout}
        />
      )}

      {currentView === 'profile' && (
        <ProfilePlaceholder
          hasProfile={!!student?.completedOnboarding}
          onBack={() => setCurrentView(student?.completedOnboarding ? 'dashboard' : 'landing')}
        />
      )}

      {/* MODAL 1: PRE-CALCULATED REQUISITE SPECIFICATION DETAILS */}
      {selectedOpportunity && (
        <OpportunityDetails
          opportunity={selectedOpportunity}
          student={modalStudent}
          onClose={() => setSelectedOpportunity(null)}
          onToggleSave={handleToggleSaveOpportunity}
          isSaved={applications.some(a => a.opportunityId === selectedOpportunity.id && a.status === 'saved')}
        />
      )}

      {/* MODAL 2: FULL ADMINISTRATOR MANAGEMENT DESK */}
      {isAdminOpen && isAdmin && (
        <AdminPanel
          opportunities={opportunities}
          onAddOpportunity={handleAddOpportunity}
          onDeleteOpportunity={handleDeleteOpportunity}
          onClose={() => setIsAdminOpen(false)}
        />
      )}

      {/* VIEW: ADMIN DASHBOARD (email-gated growth metrics) */}
      {currentView === 'admin-dashboard' && (
        <AdminDashboard
          onNavigateHome={() => setCurrentView('landing')}
          opportunities={opportunities}
          onAddOpportunity={handleAddOpportunity}
          onDeleteOpportunity={handleDeleteOpportunity}
        />
      )}

      {/* v3.0 — Global chat widget (landing + post-auth) */}
      <ChatWidget studentProfile={isSignedIn ? modalStudent : null} opportunities={opportunities} />
    </div>
  );
}
