import { supabase } from './supabase';
import type { CategoryKey, CategoryRegistration } from '../types';

/**
 * Kategori portalı kayıt formları — Supabase `category_registrations` tablosuna
 * yazar. Supabase yapılandırılmadıysa localStorage'a fallback eder (UI preview
 * için). Clerk kullanıcı id'si varsa (auth'dan) clerk_user_id olarak gönderilir.
 */

const STORAGE_KEY = 'dss_radar_registrations';

function loadLocal(): CategoryRegistration[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CategoryRegistration[]) : [];
  } catch {
    return [];
  }
}

function saveLocal(list: CategoryRegistration[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

export interface RegistrationInput {
  category: CategoryKey;
  fullName: string;
  email: string;
  university: string;
  department: string;
  year: string;
  consent: boolean;
  clerkUserId?: string | null;
}

/** Bir kaydı Supabase (veya fallback localStorage) içine yazar. */
export async function submitCategoryRegistration(
  input: RegistrationInput,
): Promise<CategoryRegistration> {
  const record: CategoryRegistration = {
    id: crypto.randomUUID(),
    category: input.category,
    fullName: input.fullName,
    email: input.email,
    university: input.university,
    department: input.department,
    year: input.year,
    consent: input.consent,
    createdAt: new Date().toISOString(),
  };

  if (supabase) {
    const { error } = await supabase.from('category_registrations').insert({
      clerk_user_id: input.clerkUserId ?? null,
      category: input.category,
      full_name: input.fullName,
      email: input.email,
      university: input.university,
      department: input.department,
      year: input.year,
      consent: input.consent,
    });
    if (error) {
      // RLS / ağ hatasında bile lokalde tut ki kullanıcı ilerleyebilsin
      console.warn('Supabase kayıt hatası, localStorage\'a fallback:', error.message);
      const list = loadLocal();
      saveLocal([...list, record]);
    }
  } else {
    const list = loadLocal();
    saveLocal([...list, record]);
  }

  return record;
}

/** E-posta + kategori bazında kayıt var mı? (gate kontrolü için) */
export function hasRegistration(category: CategoryKey, email?: string | null): boolean {
  const list = loadLocal();
  if (!email) return false;
  return list.some(
    (r) => r.category === category && r.email.toLocaleLowerCase('tr') === email.toLocaleLowerCase('tr'),
  );
}

/** Tüm lokal kayıtları döndürür (dashboard özeti için). */
export function getLocalRegistrations(): CategoryRegistration[] {
  return loadLocal();
}

/** Kullanıcının kayıt olduğu kategoriler (auth user e-postası üzerinden). */
export function getRegisteredCategories(email?: string | null): CategoryKey[] {
  if (!email) return [];
  const set = new Set<CategoryKey>();
  for (const r of loadLocal()) {
    if (r.email.toLocaleLowerCase('tr') === email.toLocaleLowerCase('tr')) {
      set.add(r.category);
    }
  }
  return Array.from(set);
}
