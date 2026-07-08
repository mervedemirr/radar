import type { ApplicationTracking, Opportunity, StudentProfile } from '../types';
import { supabase } from './supabase';

export async function loadStudentProfile(): Promise<StudentProfile | null> {
  if (!supabase) return null;

  const { data, error } = await supabase.from('profiles').select('*').maybeSingle();
  if (error) throw error;

  return data as StudentProfile | null;
}

export async function saveStudentProfile(profile: StudentProfile): Promise<void> {
  if (!supabase) return;

  const { error } = await supabase.from('profiles').upsert({
    name: profile.name,
    university: profile.university,
    department: profile.department,
    grade: profile.grade ?? profile.year,
    gpa: profile.gpa,
    career_goal: profile.careerGoal,
    skills: profile.skills,
    languages: profile.languages ?? [],
    soft_skills: profile.softSkills ?? [],
    certifications: profile.certifications ?? [],
    preferred_types: profile.preferredTypes ?? profile.interests ?? [],
    has_cv: profile.hasCv ?? profile.documents.cv,
    has_transcript: profile.hasTranscript ?? profile.documents.transcript,
    completed_onboarding: profile.completedOnboarding,
  });

  if (error) throw error;
}

export async function loadOpportunities(): Promise<Opportunity[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('opportunities')
    .select('*')
    .eq('is_active', true)
    .order('deadline', { ascending: true });

  if (error) throw error;

  return (data ?? []) as Opportunity[];
}

export async function saveOpportunity(opportunity: Opportunity): Promise<void> {
  if (!supabase) return;

  const { error } = await supabase.from('opportunities').upsert({
    id: opportunity.id,
    title: opportunity.title,
    organization: opportunity.organization ?? opportunity.company,
    company: opportunity.company,
    category: opportunity.category,
    source: opportunity.source,
    deadline: opportunity.deadline,
    is_online: opportunity.isOnline,
    location: opportunity.location,
    description: opportunity.description,
    summary: opportunity.summary ?? opportunity.aiBrief,
    source_url: opportunity.sourceUrl,
    original_url: opportunity.originalUrl,
    target_departments: opportunity.targetDepartments ?? opportunity.requiredDepartments,
    required_departments: opportunity.requiredDepartments,
    required_years: opportunity.requiredYears ?? [],
    min_gpa: opportunity.minGpa ?? opportunity.minGPA,
    required_skills: opportunity.requiredSkills,
    required_documents: opportunity.requiredDocuments,
    language_requirement: opportunity.languageRequirement,
    career_impact_score: opportunity.careerImpactScore ?? opportunity.careerImpact,
    is_active: opportunity.isActive ?? true,
    difficulty: opportunity.difficulty,
    ai_brief: opportunity.aiBrief,
  });

  if (error) throw error;
}

export async function loadApplications(): Promise<ApplicationTracking[]> {
  if (!supabase) return [];

  const { data, error } = await supabase.from('applications').select('*').order('updated_at', { ascending: false });
  if (error) throw error;

  return (data ?? []) as ApplicationTracking[];
}
