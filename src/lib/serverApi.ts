/**
 * Server API yardımcıları — Clerk session token'ı alıp server.js (Express)
 * proxy'sine istek atar. server.js Supabase service-role key ile (RLS bypass)
   yazar, böylece frontend anon key'inin RLS engeline takılması önlenir.
 *
 * Tüm fonksiyonlar "best-effort"tir: ağ/sunucu hatasında fırlatır ama çağıran
 * localStorage optimistic state'i korur.
 */
import type { ApplicationTracking, Opportunity } from '../types';
import type { StudentAppProfile as AppProfile } from './profileStore';

async function getToken(): Promise<string | null> {
  // Dinamik import: auth.tsx → Clerk getToken. Döngüsel bağımlılık olmaması için
  // modül seviyesinde değil, çağrı anında resolve ederiz.
  const { getAuthToken } = await import('./auth');
  return getAuthToken();
}

async function serverFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const token = await getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const apiBase = import.meta.env.VITE_API_URL || '';
  return fetch(`${apiBase}${path}`, { ...init, headers });
}

/* ── Applications ── */

export async function fetchApplications(): Promise<ApplicationTracking[]> {
  const res = await serverFetch('/api/applications');
  if (!res.ok) throw new Error(`applications load failed: ${res.status}`);
  const { applications } = (await res.json()) as { applications: ApplicationTracking[] };
  return applications ?? [];
}

export async function saveApplicationRemote(
  oppId: string,
  status: 'applied' | 'preparing' | 'saved',
  appliedAt?: string,
  documentProgress?: { [k: string]: boolean },
): Promise<void> {
  const res = await serverFetch('/api/applications', {
    method: 'POST',
    body: JSON.stringify({ opportunityId: oppId, status, appliedAt, documentProgress }),
  });
  if (!res.ok) throw new Error(`application save failed: ${res.status}`);
}

export async function deleteApplicationRemote(oppId: string): Promise<void> {
  const res = await serverFetch(`/api/applications/${encodeURIComponent(oppId)}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error(`application delete failed: ${res.status}`);
}

/* ── Profile ── */

export async function fetchProfileRemote(): Promise<Partial<AppProfile> | null> {
  const res = await serverFetch('/api/profile');
  if (!res.ok) throw new Error(`profile load failed: ${res.status}`);
  const { profile } = (await res.json()) as { profile: Record<string, unknown> | null };
  if (!profile) return null;
  return {
    fullName: profile.name ?? '',
    university: profile.university ?? '',
    department: profile.department ?? '',
    gpa: Number(profile.gpa) || 0,
    year: Number(profile.grade) || 1,
    careerGoal: profile.career_goal ?? 'Data Analyst',
    skills: profile.skills ?? [],
    interests: profile.preferred_types ?? [],
    documents: {
      cv: Boolean(profile.has_cv),
      transcript: Boolean(profile.has_transcript),
      portfolio: false,
      linkedin: false,
      github: false,
    },
  } as Partial<AppProfile>;
}

export async function saveProfileRemote(profile: AppProfile): Promise<void> {
  const res = await serverFetch('/api/profile', {
    method: 'POST',
    body: JSON.stringify({ profile }),
  });
  if (!res.ok) throw new Error(`profile save failed: ${res.status}`);
}

/* ── User sync (Clerk login → Supabase users) ── */

/** Login olunca Clerk userId + email + name alır, users tablosuna upsert yapar.
 *  Clerk'te var olan her kullanıcı Supabase'de de bir satır oluşturur/günceller. */
export async function syncUserRemote(input: {
  email?: string | null;
  fullName?: string | null;
  avatarUrl?: string | null;
  role?: string | null;
}): Promise<void> {
  const res = await serverFetch('/api/users/sync', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(`user sync failed: ${res.status}`);
}

export async function submitRegistrationRemote(input: {
  category: string;
  fullName: string;
  email: string;
  university?: string;
  department?: string;
  year?: string;
  consent?: boolean;
}): Promise<void> {
  const res = await serverFetch('/api/registrations', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(`registration failed: ${res.status}`);
}

/* ── Opportunities (Canlı Fırsatlar Veritabanı) ── */

export async function fetchOpportunitiesRemote(includeInactive = false): Promise<Opportunity[]> {
  const url = includeInactive ? '/api/opportunities?include_inactive=true' : '/api/opportunities';
  const res = await serverFetch(url);
  if (!res.ok) throw new Error(`opportunities load failed: ${res.status}`);
  const { opportunities } = (await res.json()) as { opportunities: Opportunity[] };
  return opportunities ?? [];
}

export async function saveOpportunityRemote(opportunity: Opportunity): Promise<void> {
  const res = await serverFetch('/api/opportunities', {
    method: 'POST',
    body: JSON.stringify({ opportunity }),
  });
  if (!res.ok) throw new Error(`opportunity save failed: ${res.status}`);
}

export async function deleteOpportunityRemote(id: string): Promise<void> {
  const res = await serverFetch(`/api/opportunities/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error(`opportunity delete failed: ${res.status}`);
}

/* ── Admin Dashboard Metrikleri ── */

export interface OpportunityStatDto {
  id: string;
  title: string;
  company: string;
  category: string;
  visitCount: number;
  participantCount: number;
  savedCount: number;
  isActive: boolean;
}

export interface AdminDashboardDto {
  totalStudents: number;
  activeHackathons: number;
  activeBurs: number;
  activeUsers24h: number;
  totalParticipants: number;
  opportunityStats: OpportunityStatDto[];
  recentSignups: Array<{
    name: string;
    email: string | null;
    lastSeen: string | null;
  }>;
  generatedAt: string;
}

/**
 * Admin-only: platform büyüme metriklerini çeker.
 * x-admin-email başlığı server-side'da sert e-posta kontrolüne tabi tutulur.
 * Sadece 'demir.merve5570@gmail.com' için 200 döner, diğerleri 403 alır.
 */
export async function fetchAdminStats(email: string): Promise<AdminDashboardDto> {
  const res = await serverFetch('/api/admin/stats', {
    headers: { 'x-admin-email': email },
  });
  if (res.status === 403) throw new Error('admin_forbidden');
  if (!res.ok) throw new Error(`admin stats failed: ${res.status}`);
  const { stats } = (await res.json()) as { stats: AdminDashboardDto };
  return stats;
}

