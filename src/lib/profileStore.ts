import { CATEGORY_META } from '../data/categories';
import type { CategoryKey, Opportunity, StudentProfile } from '../types';
import { calcFitScore, getDaysRemaining } from '../utils/scoring';
import { saveProfileRemote } from './serverApi';

/**
 * Öğrenci uygulama profili — giriş yapmış kullanıcının düzenlenebilir profili.
 * localStorage (email-keyed) + Supabase fallback. Kayıt formundan gelen "pending"
 * profil, Google login sonrası kullanıcının email'ine atanır.
 */

export interface StudentAppProfile {
  fullName: string;
  university: string;
  department: string;
  gpa: number;
  year: number;
  careerGoal: string;
  interests: string[];
  skills: string[];
  documents: { cv: boolean; transcript: boolean; portfolio: boolean; linkedin: boolean; github: boolean };
  cvFileName?: string;
  bio?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  updatedAt: string;
}

const PROFILE_PREFIX = 'dss_radar_profile:';
const PENDING_KEY = 'dss_radar_pending_profile';

function defaultDocs() {
  return { cv: false, transcript: false, portfolio: false, linkedin: false, github: false };
}

export function emptyProfile(): StudentAppProfile {
  return {
    fullName: '',
    university: '',
    department: '',
    gpa: 0,
    year: 1,
    careerGoal: 'Data Analyst',
    interests: [],
    skills: [],
    documents: defaultDocs(),
    githubUrl: '',
    linkedinUrl: '',
    updatedAt: '',
  };
}

export function loadProfile(email?: string | null): StudentAppProfile | null {
  if (!email) return null;
  try {
    const raw = localStorage.getItem(PROFILE_PREFIX + email);
    return raw ? (JSON.parse(raw) as StudentAppProfile) : null;
  } catch {
    return null;
  }
}

export function saveProfile(email: string, profile: StudentAppProfile): void {
  const withTs = { ...profile, updatedAt: new Date().toISOString() };
  localStorage.setItem(PROFILE_PREFIX + email, JSON.stringify(withTs));
  // Fire-and-forget: Supabase'e de yaz (Clerk token üzerinden server proxy).
  // UI anında localStorage'dan okur; server sync arka planda olur.
  void saveProfileRemote(withTs).catch((e) =>
    console.warn('[profileStore] Supabase sync hatası:', e?.message ?? e),
  );
}

/** Kayıt formunda login öncesi tutulan profil (login sonrası email'e atanır). */
export function loadPendingProfile(): StudentAppProfile | null {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    return raw ? (JSON.parse(raw) as StudentAppProfile) : null;
  } catch {
    return null;
  }
}

export function savePendingProfile(profile: StudentAppProfile): void {
  localStorage.setItem(PENDING_KEY, JSON.stringify({ ...profile, updatedAt: new Date().toISOString() }));
}

export function clearPendingProfile(): void {
  localStorage.removeItem(PENDING_KEY);
}

/** Pending profili login olan kullanıcının email'ine taşı. */
export function promotePendingProfile(email: string): StudentAppProfile | null {
  const pending = loadPendingProfile();
  if (pending) {
    saveProfile(email, pending);
    clearPendingProfile();
    return pending;
  }
  return null;
}

export interface Prediction {
  eligibilityPct: number;
  matchingCount: number;
  totalInCategory: number;
  topMatch: { title: string; company: string; fit: number; days: number } | null;
  level: 'Yüksek' | 'Orta' | 'Düşük';
  blurb: string;
}

export function toStudentProfile(p: StudentAppProfile | null | undefined): StudentProfile | null {
  if (!p) return null;
  return toStudentProfileInner(p);
}

function toStudentProfileInner(p: StudentAppProfile): StudentProfile {
  return {
    name: p.fullName || 'Öğrenci',
    university: p.university || '—',
    department: p.department || '—',
    year: p.year,
    grade: p.year as 1 | 2 | 3 | 4 | 5,
    gpa: p.gpa,
    careerGoal: p.careerGoal,
    skills: p.skills,
    documents: p.documents,
    interests: p.interests,
    completedOnboarding: true,
  };
}

/**
 * Öğrencinin profiline göre kategori bazlı tahmin:
 * uygunluk yüzdesi, eşleşen fırsat sayısı, en iyi eşleşme ve insan dilinde özet.
 * Hesaplama scoring.ts motorundan (calcFitScore) geçer.
 */
export function predictForCategory(
  category: CategoryKey,
  profile: StudentAppProfile,
  opportunities: Opportunity[],
): Prediction {
  const meta = CATEGORY_META[category];
  const student = toStudentProfile(profile);
  const inCat = opportunities.filter((o) => meta.oppFilter(o) && getDaysRemaining(o.deadline) >= 0);

  if (inCat.length === 0) {
    return {
      eligibilityPct: 0,
      matchingCount: 0,
      totalInCategory: 0,
      topMatch: null,
      level: 'Düşük',
      blurb: 'Bu kategoride şu an açık fırsat yok. Radar yeni fırsatları taradıkça tahminin güncellenir.',
    };
  }

  const scored = inCat.map((o) => ({ o, fit: calcFitScore(student, o), days: getDaysRemaining(o.deadline) }));
  scored.sort((a, b) => b.fit - a.fit);
  const avgFit = Math.round(scored.reduce((s, x) => s + x.fit, 0) / scored.length);
  const matching = scored.filter((x) => x.fit >= 50).length;
  const top = scored[0] ?? null;
  const level: Prediction['level'] = avgFit >= 65 ? 'Yüksek' : avgFit >= 40 ? 'Orta' : 'Düşük';
  const blurb =
    level === 'Yüksek'
      ? `Profilin bu kategorideki fırsatlara güçlü uyum sağlıyor. ${matching} fırsatta yüksek şansın var.`
      : level === 'Orta'
        ? `Profilin orta düzey uyum gösteriyor. ${matching} fırsatta iyi şansın var; eksik belge ve becerileri tamamlayarak artırabilirsin.`
        : `Şu an uyumun düşük. GNO, bölüm veya becerilerini geliştirdikçe şansın artar; ${matching} fırsat yine de başvurulabilir.`;

  return {
    eligibilityPct: avgFit,
    matchingCount: matching,
    totalInCategory: inCat.length,
    topMatch: top ? { title: top.o.title, company: top.o.company, fit: top.fit, days: top.days } : null,
    level,
    blurb,
  };
}
