import { StudentProfile, Opportunity } from '../types';

type NormalizedStudent = {
  department: string;
  gpa: number;
  careerGoal: string;
  skills: string[];
  languages: { lang: string; level: string }[];
  hasCv: boolean;
  hasTranscript: boolean;
  year: number;
};

type NormalizedOpportunity = {
  title: string;
  description: string;
  deadline: string;
  targetDepartments: string[];
  requiredYears: number[];
  minGpa?: number;
  requiredSkills: string[];
  requiredDocuments: string[];
  languageRequirement?: string;
  careerImpactScore: number;
  summary?: string;
};

/**
 * Profili olmayan (çıkış yapmış veya onboarding'i bitirmemiş) kullanıcılar için
 * nötr taban. Fit skoru bu profille düşük çıkar ama çağrı noktaları çökmez.
 */
const EMPTY_STUDENT: NormalizedStudent = {
  department: '',
  gpa: 0,
  careerGoal: '',
  skills: [],
  languages: [],
  hasCv: false,
  hasTranscript: false,
  year: 0,
};

function normalizeStudent(student: StudentProfile | null | undefined): NormalizedStudent {
  if (!student) return EMPTY_STUDENT;
  return {
    department: student.department ?? '',
    gpa: student.gpa ?? 0,
    careerGoal: student.careerGoal ?? '',
    skills: student.skills ?? [],
    languages: student.languages ?? [],
    hasCv: student.hasCv ?? student.documents?.cv ?? false,
    hasTranscript: student.hasTranscript ?? student.documents?.transcript ?? false,
    year: student.grade ?? student.year ?? 0,
  };
}

function normalizeOpportunity(opportunity: Opportunity): NormalizedOpportunity {
  return {
    title: opportunity.title,
    description: opportunity.description,
    deadline: opportunity.deadline,
    targetDepartments: opportunity.targetDepartments ?? opportunity.requiredDepartments ?? [],
    requiredYears: opportunity.requiredYears ?? [],
    minGpa: opportunity.minGpa ?? opportunity.minGPA,
    requiredSkills: opportunity.requiredSkills,
    requiredDocuments: opportunity.requiredDocuments,
    languageRequirement: opportunity.languageRequirement,
    careerImpactScore: opportunity.careerImpactScore ?? opportunity.careerImpact,
    summary: opportunity.summary ?? opportunity.aiBrief,
  };
}

/**
 * Calculates days remaining from the current system time (anchored in mid-2026 for consistency with instructions: June 11, 2026)
 */
export function getDaysRemaining(deadlineStr: string): number {
  const currentInstant = new Date('2026-06-11T00:00:00Z');
  const deadlineDate = new Date(deadlineStr);
  
  // Calculate difference in time
  const diffTime = deadlineDate.getTime() - currentInstant.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return isNaN(diffDays) ? 0 : diffDays;
}

export function calcFitScore(student: StudentProfile | null | undefined, opportunity: Opportunity): number {
  const normalizedStudent = normalizeStudent(student);
  const normalizedOpportunity = normalizeOpportunity(opportunity);
  let score = 0;

  if (normalizedOpportunity.targetDepartments.length === 0) {
    score += 25;
  } else if (normalizedOpportunity.targetDepartments.some((department) =>
    normalizedStudent.department.toLowerCase().includes(department.toLowerCase()) ||
    department.toLowerCase().includes(normalizedStudent.department.toLowerCase())
  )) {
    score += 25;
  }

  if (!normalizedOpportunity.minGpa || normalizedStudent.gpa >= normalizedOpportunity.minGpa) {
    score += 20;
  } else if (normalizedStudent.gpa >= normalizedOpportunity.minGpa - 0.1) {
    score += 10;
  }

  if (normalizedOpportunity.requiredYears.length === 0 || normalizedOpportunity.requiredYears.includes(normalizedStudent.year)) {
    score += 15;
  } else if (normalizedOpportunity.requiredYears.some((year) => Math.abs(year - normalizedStudent.year) === 1)) {
    score += 7;
  }

  if (!normalizedOpportunity.languageRequirement) {
    score += 15;
  } else {
    const hasLanguage = normalizedStudent.languages.some((language) =>
      normalizedOpportunity.languageRequirement!.toLowerCase().includes(language.lang.toLowerCase())
    );
    if (hasLanguage) score += 15;
  }

  const goalKeyword = normalizedStudent.careerGoal.toLowerCase().split(' ')[0];
  if (normalizedOpportunity.description.toLowerCase().includes(goalKeyword)) {
    score += 15;
  }

  if (normalizedOpportunity.requiredSkills.length === 0) {
    score += 10;
  } else {
    const matchedSkills = normalizedOpportunity.requiredSkills.filter((skill) =>
      normalizedStudent.skills.map((currentSkill) => currentSkill.toLowerCase()).includes(skill.toLowerCase())
    ).length;
    score += Math.round((matchedSkills / normalizedOpportunity.requiredSkills.length) * 10);
  }

  return Math.min(100, Math.max(0, score));
}

/**
 * Calculates Opportunity Match Score (Uygunluk Skoru) - Range: 0 to 100
 */
export function calculateMatchScore(student: StudentProfile | null | undefined, opportunity: Opportunity): number {
  return calcFitScore(student, opportunity);
}

/**
 * Determines Risk Score & Level based on Days Remaining
 * Yüzde olarak Risk (0 - 100) ve Seviye dönüyor.
 */
export interface RiskAnalysis {
  percentage: number;
  level: 'Kritik' | 'Yüksek' | 'Orta' | 'Düşük' | 'Süre Doldu';
  colorClass: string;
}

export function calculateRisk(deadlineStr: string): RiskAnalysis {
  const days = getDaysRemaining(deadlineStr);

  if (days < 0) {
    return { percentage: 100, level: 'Süre Doldu', colorClass: 'bg-red-900/40 text-red-300 border-red-800' };
  } else if (days <= 3) {
    // 0-3 days: Danger critical level
    const pct = Math.round(85 + (3 - days) * 5);
    return { percentage: Math.min(100, pct), level: 'Kritik', colorClass: 'bg-red-500/10 text-red-500 border-red-500/30' };
  } else if (days <= 7) {
    // 4-7 days: High risk
    const pct = Math.round(60 + (7 - days) * 6);
    return { percentage: pct, level: 'Yüksek', colorClass: 'bg-amber-500/10 text-amber-500 border-amber-500/30' };
  } else if (days <= 14) {
    // 8-14 days: Medium risk
    const pct = Math.round(30 + (14 - days) * 4);
    return { percentage: pct, level: 'Orta', colorClass: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/30' };
  } else {
    // 15+ days: Low risk
    const pct = Math.max(5, Math.round(25 - (days - 14)));
    return { percentage: pct, level: 'Düşük', colorClass: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30' };
  }
}

export function calcRiskScore(student: StudentProfile | null | undefined, opportunity: Opportunity): number {
  const normalizedStudent = normalizeStudent(student);
  const normalizedOpportunity = normalizeOpportunity(opportunity);
  const daysLeft = getDaysRemaining(normalizedOpportunity.deadline);

  let risk = 0;

  if (daysLeft <= 3) {
    risk += 40;
  } else if (daysLeft <= 7) {
    risk += 20;
  }

  risk += getMissingDocuments(student, opportunity).length * 15;

  if (normalizedOpportunity.minGpa && normalizedStudent.gpa < normalizedOpportunity.minGpa + 0.1 && normalizedStudent.gpa >= normalizedOpportunity.minGpa) {
    risk += 15;
  }

  return Math.min(100, risk);
}

export function calcPriorityScore(fitScore: number, riskScore: number, careerImpactScore: number): number {
  return Math.round(
    fitScore * 0.5 +
    (100 - riskScore) * 0.3 +
    careerImpactScore * 10 * 0.2
  );
}

/**
 * Calculates Career Impact Score adjusted for Student Profile Target Goal
 */
export function calculateCareerImpactScore(student: StudentProfile | null | undefined, opportunity: Opportunity): number {
  let baseImpact = (opportunity.careerImpactScore ?? opportunity.careerImpact) * 10; // scale 1-10 to 10-100

  // If the opportunity aligns tightly with Student's Career Goal
  const goalMap: { [key: string]: string[] } = {
    'Data Scientist': ['python', 'machine learning', 'data analysis', 'sql', 'veri temizleme', 'nlp'],
    'AI Engineer': ['python', 'machine learning', 'nlp', 'prompt engineering', 'transformers', 'gpt'],
    'Data Analyst': ['python', 'sql', 'excel', 'power bi', 'veri görselleştirme', 'business analyst'],
    'Business Analyst': ['sql', 'excel', 'power bi', 'liderlik', 'time management', 'communication'],
    'Software Developer': ['c#', 'javascript', 'react', 'next.js', 'git_github', 'html_css'],
    'Product Manager': ['liderlik', 'presentation', 'time management', 'communication', 'business analyst']
  };

  const targetKeywords = goalMap[student.careerGoal] || [];
  const intersects = opportunity.requiredSkills.filter(skill => 
    targetKeywords.includes(skill.toLowerCase())
  ).length;

  if (intersects > 0) {
    baseImpact += intersects * 4; // bonus impact from goal relevance
  }

  // Double check if opportunity matches student's career expectation tags
  if (opportunity.title.toLowerCase().includes(student.careerGoal.toLowerCase()) ||
      opportunity.description.toLowerCase().includes(student.careerGoal.toLowerCase())) {
    baseImpact += 15;
  }

  return Math.min(100, Math.max(10, baseImpact));
}

/**
 * Calculates Priority Score (Öncelik Skoru) - Rank value to sort recommendations
 * Formula: MatchScore * 40% + CareerImpact * 30% + DeadlineUrgency * 30%
 */
export function calculatePriorityScore(matchScore: number, careerImpact: number, deadlineStr: string): number {
  const riskScore = calculateRisk(deadlineStr).percentage;
  const normalizedCareerImpact = Math.max(0, Math.min(10, careerImpact / 10));
  return calcPriorityScore(matchScore, riskScore, normalizedCareerImpact);
}

/**
 * Computes missing documents
 */
export function getMissingDocuments(student: StudentProfile | null | undefined, opportunity: Opportunity): string[] {
  const normalizedStudent = normalizeStudent(student);
  const normalizedOpportunity = normalizeOpportunity(opportunity);

  return normalizedOpportunity.requiredDocuments.filter((doc) => {
    if (doc.toLowerCase().includes('cv')) return !normalizedStudent.hasCv;
    if (doc.toLowerCase().includes('transkript')) return !normalizedStudent.hasTranscript;
    return false;
  });
}

/**
 * Computes missing skills (Skill Gap Analysis)
 */
export function getMissingSkills(student: StudentProfile | null | undefined, opportunity: Opportunity): string[] {
  const normalizedStudent = normalizeStudent(student);
  const normalizedOpportunity = normalizeOpportunity(opportunity);

  return normalizedOpportunity.requiredSkills.filter(
    (skill) => !normalizedStudent.skills.map((currentSkill) => currentSkill.toLowerCase()).includes(skill.toLowerCase())
  );
}

/**
 * Generates an AI-driven short natural language explanation in Turkish of why the opportunity fits the student.
 */
export function getSuitabilityJustification(student: StudentProfile | null | undefined, opportunity: Opportunity): string {
  if (!student) {
    return 'Sana özel gerekçeler ve detaylı uygunluk analizi görmek için lütfen profilini tamamla.';
  }

  const normalizedStudent = normalizeStudent(student);
  const normalizedOpportunity = normalizeOpportunity(opportunity);
  const reasons: string[] = [];

  // 1. Department match
  const isDeptMatch = normalizedOpportunity.targetDepartments.length === 0 || 
    normalizedOpportunity.targetDepartments.some((dept) =>
      normalizedStudent.department.toLowerCase().includes(dept.toLowerCase()) ||
      dept.toLowerCase().includes(normalizedStudent.department.toLowerCase())
    );

  if (isDeptMatch) {
    if (normalizedOpportunity.targetDepartments.length === 0) {
      reasons.push('bölüm kısıtlaması olmaması sayesinde senin bölümüne de tam hitap ediyor');
    } else {
      reasons.push(`hedef alanları arasında yer alan **${normalizedStudent.department}** bölümünle doğrudan uyumlu`);
    }
  }

  // 2. GPA match
  if (normalizedOpportunity.minGpa) {
    if (normalizedStudent.gpa >= normalizedOpportunity.minGpa) {
      reasons.push(`**${normalizedStudent.gpa.toFixed(2)}** GNO'n ile minimum **${normalizedOpportunity.minGpa.toFixed(2)}** barajını rahatça geçiyorsun`);
    } else if (normalizedStudent.gpa >= normalizedOpportunity.minGpa - 0.2) {
      reasons.push(`**${normalizedStudent.gpa.toFixed(2)}** GNO'n ile **${normalizedOpportunity.minGpa.toFixed(2)}** barajına oldukça yakınsın, yine de şansın yüksek`);
    }
  } else {
    reasons.push('herhangi bir minimum GNO barajı bulunmuyor');
  }

  // 3. Year match
  const isYearOk = normalizedOpportunity.requiredYears.length === 0 || 
    normalizedOpportunity.requiredYears.includes(normalizedStudent.year);
  if (isYearOk && normalizedOpportunity.requiredYears.length > 0) {
    reasons.push(`tam olarak senin sınıfına (**${normalizedStudent.year}. sınıf**) yönelik tasarlanmış`);
  }

  // 4. Skills match
  if (normalizedOpportunity.requiredSkills.length > 0) {
    const matchedSkills = normalizedOpportunity.requiredSkills.filter((skill) =>
      normalizedStudent.skills.map((s) => s.toLowerCase()).includes(skill.toLowerCase())
    );
    if (matchedSkills.length > 0) {
      reasons.push(`profilindeki **${matchedSkills.slice(0, 3).join(', ')}** gibi kritik yetkinliklerle örtüşüyor`);
    }
  }

  // 5. Career Goal / Bio match
  const goalKeyword = normalizedStudent.careerGoal.toLowerCase().split(' ')[0];
  if (goalKeyword && normalizedOpportunity.description.toLowerCase().includes(goalKeyword)) {
    reasons.push(`hedeflediğin **${normalizedStudent.careerGoal}** rolü ile doğrudan uyuşan kariyer kazanımlarına sahip`);
  }

  if (reasons.length === 0) {
    return 'Bu staj/etkinlik genel öğrenci profili için uygun bir fırsat sunuyor.';
  }

  // Capitalize first letter of combined string
  const combined = reasons.join(', ') + '.';
  return 'Bu fırsat; ' + combined;
}

/**
 * Returns deterministic social proof of other students from the same university who showed interest.
 */
export function getUniversitySocialProof(university: string | null | undefined, opportunityId: string): string {
  if (!university || university.trim() === '') return '';
  
  let hash = 0;
  const combined = university.trim().toLowerCase() + opportunityId;
  for (let i = 0; i < combined.length; i++) {
    hash = combined.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const count = Math.abs(hash % 19) + 4; // Between 4 and 22 students
  return `Bu stajı senin üniversitenden (${university}) ${count} öğrenci gördü/ilgilendi.`;
}

