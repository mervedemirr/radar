import { useState, useEffect } from 'react';
import { StudentProfile, Opportunity, ApplicationTracking } from './types';
import { INITIAL_OPPORTUNITIES } from './data/opportunities';
import LandingPage from './components/LandingPage';
import OnboardingFlow from './components/OnboardingFlow';
import StudentDashboard from './components/StudentDashboard';
import OpportunityDetails from './components/OpportunityDetails';
import AdminPanel from './components/AdminPanel';

export default function App() {
  // 1. Core States
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [applications, setApplications] = useState<ApplicationTracking[]>([]);
  
  // Navigation State: 'landing' | 'onboarding' | 'dashboard'
  const [currentView, setCurrentView] = useState<'landing' | 'onboarding' | 'dashboard'>('landing');
  
  // Detail views and overlays
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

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

    // Load opportunities repository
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

    // Load user submission checklist tracking
    const savedApps = localStorage.getItem('dss_radar_applications');
    if (savedApps) {
      try {
        setApplications(JSON.parse(savedApps));
      } catch (err) {
        setApplications([]);
      }
    }
  }, []);

  // 3. Sync State mutations to localStorage
  const saveStudentProfile = (profile: StudentProfile) => {
    setStudent(profile);
    localStorage.setItem('dss_radar_student', JSON.stringify(profile));
  };

  const handleCompleteOnboarding = (profile: StudentProfile) => {
    saveStudentProfile(profile);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    if (window.confirm("Profili temizlemek ve çıkış yapmak istiyor musunuz? Girdiğiniz tüm GNO ve yetkinlikler silinecektir.")) {
      localStorage.removeItem('dss_radar_student');
      localStorage.removeItem('dss_radar_applications');
      setStudent(null);
      setApplications([]);
      setCurrentView('landing');
    }
  };

  // Add opportunities (Admin)
  const handleAddOpportunity = (opp: Opportunity) => {
    const updated = [opp, ...opportunities];
    setOpportunities(updated);
    localStorage.setItem('dss_radar_opportunities', JSON.stringify(updated));
  };

  // Delete opportunities (Admin)
  const handleDeleteOpportunity = (oppId: string) => {
    if (window.confirm("Bu ilanı veritabanından kalıcı olarak silmek istediğinizden emin misiniz?")) {
      const updated = opportunities.filter(o => o.id !== oppId);
      setOpportunities(updated);
      localStorage.setItem('dss_radar_opportunities', JSON.stringify(updated));
      
      // Cleanup orphan bookmarks
      const cleanedApps = applications.filter(a => a.opportunityId !== oppId);
      setApplications(cleanedApps);
      localStorage.setItem('dss_radar_applications', JSON.stringify(cleanedApps));
    }
  };

  // Add/remove bookmarks (Student action)
  const handleToggleSaveOpportunity = (oppId: string) => {
    const exists = applications.find(a => a.opportunityId === oppId);
    let updated: ApplicationTracking[] = [];

    if (exists) {
      // Remove it if it is just "saved"
      if (exists.status === 'saved') {
        updated = applications.filter(a => a.opportunityId !== oppId);
      } else {
        // Toggle state sequence to saved
        updated = applications.map(a => 
          a.opportunityId === oppId ? { ...a, status: 'saved' as const } : a
        );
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
    }

    setApplications(updated);
    localStorage.setItem('dss_radar_applications', JSON.stringify(updated));
  };

  // Update specific status preparing/applied
  const handleUpdateAppStatus = (oppId: string, status: 'applied' | 'preparing' | 'saved') => {
    const exists = applications.find(a => a.opportunityId === oppId);
    let updated: ApplicationTracking[] = [];

    if (exists) {
      updated = applications.map(a => 
        a.opportunityId === oppId 
          ? { 
              ...a, 
              status, 
              appliedAt: status === 'applied' ? new Date().toISOString().split('T')[0] : a.appliedAt 
            } 
          : a
      );
    } else {
      const newTrack: ApplicationTracking = {
        opportunityId: oppId,
        status,
        savedAt: new Date().toISOString().split('T')[0],
        appliedAt: status === 'applied' ? new Date().toISOString().split('T')[0] : undefined,
        documentProgress: {}
      };
      updated = [...applications, newTrack];
    }

    setApplications(updated);
    localStorage.setItem('dss_radar_applications', JSON.stringify(updated));
  };

  return (
    <div
      id="application-root-container"
      className={`app-shell min-h-[100dvh] font-sans antialiased ${currentView === 'landing' ? 'app-shell--landing' : ''}`}
    >
      
      {/* Dynamic Main View Router */}
      {currentView === 'landing' && (
        <LandingPage
          opportunities={opportunities}
          onStartOnboarding={() => setCurrentView('onboarding')}
          onViewOpportunity={(opp) => setSelectedOpportunity(opp)}
          onViewAdmin={() => setIsAdminOpen(true)}
          onGoToDashboard={() => setCurrentView('dashboard')}
          hasProfile={!!student?.completedOnboarding}
        />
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
          onOpenAdmin={() => setIsAdminOpen(true)}
        />
      )}

      {/* MODAL 1: PRE-CALCULATED REQUISITE SPECIFICATION DETAILS */}
      {selectedOpportunity && (
        <OpportunityDetails
          opportunity={selectedOpportunity}
          student={student || {
            name: 'Demo Öğrenci',
            university: 'Samsun Ondokuz Mayıs Üniversitesi',
            department: 'Yönetim Bilişim Sistemleri',
            year: 3,
            gpa: 3.12,
            careerGoal: 'Data Analyst',
            skills: ['python', 'sql', 'excel', 'power_bi', 'git_github'],
            documents: { cv: true, transcript: false, portfolio: true, linkedin: true, github: true },
            interests: ['staj', 'burs', 'sertifika'],
            completedOnboarding: false
          }}
          onClose={() => setSelectedOpportunity(null)}
          onToggleSave={handleToggleSaveOpportunity}
          isSaved={applications.some(a => a.opportunityId === selectedOpportunity.id && a.status === 'saved')}
        />
      )}

      {/* MODAL 2: FULL ADMINISTRATOR MANAGEMENT DESK */}
      {isAdminOpen && (
        <AdminPanel
          opportunities={opportunities}
          onAddOpportunity={handleAddOpportunity}
          onDeleteOpportunity={handleDeleteOpportunity}
          onClose={() => setIsAdminOpen(false)}
        />
      )}

    </div>
  );
}
