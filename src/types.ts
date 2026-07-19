export interface StudentProfile {
  name: string;
  university: string;
  department: string;
  year: number; // 1, 2, 3, 4, 5
  grade?: 1 | 2 | 3 | 4 | 5;
  gpa: number; // 0.0 - 4.0
  careerGoal: string; // 'Data Analyst', 'AI Engineer', 'Software Developer', 'Business Analyst', 'Product Manager', 'Data Scientist'
  skills: string[]; // e.g., ['python', 'sql', ...]
  languages?: { lang: string; level: string }[];
  softSkills?: string[];
  certifications?: string[];
  preferredTypes?: OpportunityCategory[];
  hasCv?: boolean;
  hasTranscript?: boolean;
  documents: {
    cv: boolean;
    transcript: boolean;
    portfolio: boolean;
    linkedin: boolean;
    github: boolean;
  };
  interests: string[]; // e.g., ['burs', 'staj', 'hackathon', 'yarışma', 'sertifika', 'akademik']
  completedOnboarding: boolean;
}

export type OpportunityCategory = 'burs' | 'staj' | 'hackathon' | 'yarışma' | 'sertifika' | 'akademik';

export interface Opportunity {
  id: string;
  title: string;
  organization?: string;
  company: string;
  category: OpportunityCategory;
  opportunityType?: 'Internship' | 'Scholarship' | 'Job' | 'Event' | 'Hackathon' | 'Competition' | 'Training' | 'Conference' | 'Volunteer' | 'Research';
  source: string;
  deadline: string; // YYYY-MM-DD
  isOnline: boolean;
  location: string;
  description: string;
  summary?: string;
  sourceUrl?: string;
  originalUrl: string;
  targetDepartments?: string[];
  requiredDepartments: string[]; // e.g., ['Yönetim Bilişim Sistemleri', 'Bilgisayar Mühendisliği', 'Veri Bilimi']
  requiredYears?: number[]; // e.g., [3,4]
  minGpa?: number;
  minGPA: number; // e.g., 2.5
  requiredSkills: string[]; // e.g., ['python', 'sql']
  requiredDocuments: string[]; // e.g., ['cv', 'transcript']
  languageRequirement?: string;
  careerImpactScore?: number;
  isActive?: boolean;
  difficulty: 'Kolay' | 'Orta' | 'Zor';
  careerImpact: number; // 1 to 10 scale
  aiBrief: string; // Auto-extracted AI summary/bullet points
  status?: 'active' | 'expired' | 'pending';
}

export interface ApplicationTracking {
  opportunityId: string;
  status: 'applied' | 'preparing' | 'saved';
  savedAt: string;
  appliedAt?: string;
  documentProgress: { [docKey: string]: boolean }; // tracks checking individual requirements
}

export interface SkillCategory {
  id: string;
  name: string;
  skills: { id: string; name: string }[];
}

export interface CareerPreset {
  id: string;
  name: string;
  coreSkills: string[];
  description: string;
}

export interface ApiSourceConfig {
  id: string;
  name: string;
  type: 'official_api' | 'rss' | 'scraper' | 'manual';
  owner: string;
  baseUrl: string;
  docsUrl?: string;
  status: 'healthy' | 'degraded' | 'offline';
  cadence: string;
  latencyMs: number;
  recordsToday: number;
  nextSync: string;
  notes: string;
}

export interface AgentSnapshot {
  id: string;
  name: string;
  purpose: string;
  schedule: string;
  status: 'healthy' | 'warning' | 'offline';
  lastRun: string;
  nextRun: string;
}

/* ── v2.0: Fırsat Portalı + Auth tipleri ── */

/** Navbar'daki 5 kategori portalı anahtarı. */
export type CategoryKey = 'hackathon' | 'burs' | 'staj' | 'bootcamp' | 'etkinlik';

/** Kategori portallarına erişmek için doldurulan kayıt formu (Supabase'e yazılır). */
export interface CategoryRegistration {
  id: string;
  category: CategoryKey;
  fullName: string;
  email: string;
  university: string;
  department: string;
  year: string;
  consent: boolean;
  createdAt: string; // ISO timestamp
}

/** Authenticated kullanıcı (Clerk). */
export interface AuthUser {
  id: string;
  email: string | null;
  fullName: string | null;
  avatarUrl: string | null;
  provider: 'google' | 'email' | 'clerk' | 'mock';
  /** Clerk publicMetadata.role üzerinden okunur. Admin ataması scripts/create-admin.mjs ile yapılır. */
  role: 'admin' | 'user';
}
