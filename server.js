import express from 'express';
import dotenv from 'dotenv';
import { clerkMiddleware, getAuth } from '@clerk/express';
import { createClient } from '@supabase/supabase-js';

// override: true — sistem env'indeki boş değerlerin .env.local değerlerini ezmesini engeller
dotenv.config({ path: '.env.local', override: true });

const app = express();
app.use(express.json({ limit: '2mb' }));

/* ── Clerk middleware: her istekte session token'ı parse eder → req.auth ── */
app.use(
  clerkMiddleware({
    secretKey: process.env.CLERK_SECRET_KEY,
    publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  }),
);

/* ── Supabase admin (service-role, RLS bypass) — yalnızca sunucu-side ── */
const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

let supabaseAdmin = null;
if (SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
  supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
} else {
  console.warn(
    '[server] SUPABASE_SERVICE_ROLE_KEY eksik — profil/application endpoint\'leri boş dönecek. .env.local içine ekleyin.',
  );
}

/** Clerk session'ından userId çıkarır; yoksa 401. */
function requireClerkUserId(req, res) {
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ error: 'Oturum gerekli (Clerk session token eksik).' });
    return null;
  }
  return userId;
}

/* ════════════════════════════════════════════════════════════
   GEMINI proxy (mevcut)
   ════════════════════════════════════════════════════════════ */
app.post('/api/gemini', async (req, res) => {
  const { prompt, maxTokens = 100 } = req.body ?? {};
  try {
    const { GoogleGenAI } = await import('@google/genai');
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt,
      config: { maxOutputTokens: maxTokens },
    });
    res.json({ text: response.text });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(500).json({ error: message });
  }
});

/* ════════════════════════════════════════════════════════════
   PROFILE (Clerk kullanıcı profili → Supabase profiles)
   ════════════════════════════════════════════════════════════ */
app.get('/api/profile', async (req, res) => {
  const clerkUserId = requireClerkUserId(req, res);
  if (!clerkUserId) return;
  if (!supabaseAdmin) return res.status(503).json({ error: 'Supabase yapılandırılmadı.' });

  const { data, error } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .eq('clerk_user_id', clerkUserId)
    .maybeSingle();
  if (error) return res.status(500).json({ error: error.message });
  res.json({ profile: data ?? null });
});

app.post('/api/profile', async (req, res) => {
  const clerkUserId = requireClerkUserId(req, res);
  if (!clerkUserId) return;
  if (!supabaseAdmin) return res.status(503).json({ error: 'Supabase yapılandırılmadı.' });

  const p = req.body?.profile ?? {};
  const row = {
    clerk_user_id: clerkUserId,
    name: p.fullName ?? p.name ?? 'Öğrenci',
    university: p.university ?? '',
    department: p.department ?? '',
    grade: p.year ?? p.grade ?? null,
    gpa: p.gpa ?? null,
    career_goal: p.careerGoal ?? null,
    skills: p.skills ?? [],
    preferred_types: p.interests ?? p.preferredTypes ?? [],
    has_cv: p.documents?.cv ?? p.hasCv ?? false,
    has_transcript: p.documents?.transcript ?? p.hasTranscript ?? false,
    completed_onboarding: p.completedOnboarding ?? true,
    bio: p.bio ?? null,
    cv_filename: p.cvFileName ?? null,
  };
  // Server-side completeness hesaplama
  row.profile_completeness = calcProfileCompleteness(row);

  const { error } = await supabaseAdmin
    .from('profiles')
    .upsert(row, { onConflict: 'clerk_user_id' });
  if (error) return res.status(500).json({ error: error.message });
  res.json({ ok: true, profileCompleteness: row.profile_completeness });
});

/* ════════════════════════════════════════════════════════════
   APPLICATIONS (kaydedilen / başvurulan fırsatlar)
   ════════════════════════════════════════════════════════════ */
app.get('/api/applications', async (req, res) => {
  const clerkUserId = requireClerkUserId(req, res);
  if (!clerkUserId) return;
  if (!supabaseAdmin) return res.status(503).json({ error: 'Supabase yapılandırılmadı.' });

  const { data, error } = await supabaseAdmin
    .from('applications')
    .select('opportunity_id, status, saved_at, applied_at, document_progress')
    .eq('clerk_user_id', clerkUserId)
    .order('updated_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });

  const apps = (data ?? []).map((a) => ({
    opportunityId: a.opportunity_id,
    status: a.status,
    savedAt: a.saved_at,
    appliedAt: a.applied_at ?? undefined,
    documentProgress: a.document_progress ?? {},
  }));
  res.json({ applications: apps });
});

app.post('/api/applications', async (req, res) => {
  const clerkUserId = requireClerkUserId(req, res);
  if (!clerkUserId) return;
  if (!supabaseAdmin) return res.status(503).json({ error: 'Supabase yapılandırılmadı.' });

  const { opportunityId, status, appliedAt, documentProgress } = req.body ?? {};
  if (!opportunityId || !status) {
    return res.status(400).json({ error: 'opportunityId ve status gerekli.' });
  }
  const { error } = await supabaseAdmin
    .from('applications')
    .upsert(
      {
        clerk_user_id: clerkUserId,
        opportunity_id: opportunityId,
        status,
        saved_at: new Date().toISOString().slice(0, 10),
        applied_at: appliedAt ?? null,
        document_progress: documentProgress ?? {},
      },
      { onConflict: 'clerk_user_id,opportunity_id' },
    );
  if (error) return res.status(500).json({ error: error.message });
  res.json({ ok: true });
});

app.delete('/api/applications/:oppId', async (req, res) => {
  const clerkUserId = requireClerkUserId(req, res);
  if (!clerkUserId) return;
  if (!supabaseAdmin) return res.status(503).json({ error: 'Supabase yapılandırılmadı.' });

  const { oppId } = req.params;
  const { error } = await supabaseAdmin
    .from('applications')
    .delete()
    .eq('clerk_user_id', clerkUserId)
    .eq('opportunity_id', oppId);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ ok: true });
});

/* ════════════════════════════════════════════════════════════
   USER SYNC (Clerk login/signup → Supabase users tablosu)
   Clerk'te var olan her kullanıcı giriş yapınca Supabase'de de
   bir satır oluşturur/günceller. Bu, "giriş işlemleri Supabase'de
   görünsün" ihtiyacını karşılar.
   ════════════════════════════════════════════════════════════ */
app.post('/api/users/sync', async (req, res) => {
  const clerkUserId = requireClerkUserId(req, res);
  if (!clerkUserId) return;
  if (!supabaseAdmin) return res.status(503).json({ error: 'Supabase yapılandırılmadı.' });

  const { email, fullName, avatarUrl, role } = req.body ?? {};

  // Önce var mı kontrol et (last_sign_in_at yalnızca mevcut satırda güncellenir)
  const { data: existing } = await supabaseAdmin
    .from('users')
    .select('id')
    .eq('clerk_user_id', clerkUserId)
    .maybeSingle();

  const payload = {
    clerk_user_id: clerkUserId,
    email: email ?? null,
    full_name: fullName ?? null,
    avatar_url: avatarUrl ?? null,
    role: role === 'admin' ? 'admin' : 'user',
    last_sign_in_at: new Date().toISOString(),
  };

  const { error } = await supabaseAdmin
    .from('users')
    .upsert(payload, { onConflict: 'clerk_user_id' });

  if (error) return res.status(500).json({ error: error.message });

  // İlk giriş ise (yeni kullanıcı) boş bir profiles satırı da seed et,
  // böylece profil akışı Clerk girişi ile Supabase'de başlamış olur.
  if (!existing) {
    await supabaseAdmin
      .from('profiles')
      .upsert(
        {
          clerk_user_id: clerkUserId,
          name: fullName || (email ? email.split('@')[0] : 'Öğrenci'),
          university: '',
          department: '',
          skills: [],
          preferred_types: [],
          has_cv: false,
          has_transcript: false,
          completed_onboarding: false,
        },
        { onConflict: 'clerk_user_id' },
      )
      .then(({ error: pe }) => {
        if (pe) console.warn('[server] profiles seed hatası:', pe.message);
      });
  }

  res.json({ ok: true, created: !existing });
});

/* ════════════════════════════════════════════════════════════
   VISITS — Kullanıcının ziyaret ettiği fırsatlar (user_visits)
   ════════════════════════════════════════════════════════════ */
app.get('/api/visits', async (req, res) => {
  const clerkUserId = requireClerkUserId(req, res);
  if (!clerkUserId) return;
  if (!supabaseAdmin) return res.status(503).json({ error: 'Supabase yapılandırılmadı.' });

  const { data, error } = await supabaseAdmin
    .from('user_visits')
    .select('opportunity_id, visited_at')
    .eq('clerk_user_id', clerkUserId)
    .order('visited_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });

  const visitedIds = (data ?? []).map((v) => v.opportunity_id);
  res.json({ visitedIds });
});

app.post('/api/visits', async (req, res) => {
  const clerkUserId = requireClerkUserId(req, res);
  if (!clerkUserId) return;
  if (!supabaseAdmin) return res.status(503).json({ error: 'Supabase yapılandırılmadı.' });

  const { opportunityId } = req.body ?? {};
  if (!opportunityId) return res.status(400).json({ error: 'opportunityId gerekli.' });

  const { error } = await supabaseAdmin
    .from('user_visits')
    .upsert(
      {
        clerk_user_id: clerkUserId,
        opportunity_id: opportunityId,
        visited_at: new Date().toISOString(),
      },
      { onConflict: 'clerk_user_id,opportunity_id' },
    );
  if (error) return res.status(500).json({ error: error.message });
  res.json({ ok: true });
});

/* ════════════════════════════════════════════════════════════
   STATS — Kullanıcı istatistikleri (ziyaret, kayıt, başvuru, profil doluluk)
   ════════════════════════════════════════════════════════════ */
app.get('/api/stats', async (req, res) => {
  const clerkUserId = requireClerkUserId(req, res);
  if (!clerkUserId) return;
  if (!supabaseAdmin) return res.status(503).json({ error: 'Supabase yapılandırılmadı.' });

  try {
    // Ziyaret sayısı
    const { count: visitCount } = await supabaseAdmin
      .from('user_visits')
      .select('*', { count: 'exact', head: true })
      .eq('clerk_user_id', clerkUserId);

    // Application sayıları (status bazlı)
    const { data: apps } = await supabaseAdmin
      .from('applications')
      .select('status')
      .eq('clerk_user_id', clerkUserId);

    const saved = (apps ?? []).filter((a) => a.status === 'saved').length;
    const preparing = (apps ?? []).filter((a) => a.status === 'preparing').length;
    const applied = (apps ?? []).filter((a) => a.status === 'applied').length;

    // Profil doluluk
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('profile_completeness')
      .eq('clerk_user_id', clerkUserId)
      .maybeSingle();

    res.json({
      stats: {
        visitCount: visitCount ?? 0,
        savedCount: saved,
        preparingCount: preparing,
        appliedCount: applied,
        profileCompleteness: profile?.profile_completeness ?? 0,
      },
    });
  } catch (e) {
    res.status(500).json({ error: e.message ?? 'stats error' });
  }
});
/* ════════════════════════════════════════════════════════════
   OPPORTUNITIES (Canlı Fırsatlar Veritabanı)
   ════════════════════════════════════════════════════════════ */
app.get('/api/opportunities', async (req, res) => {
  if (!supabaseAdmin) return res.status(503).json({ error: 'Supabase yapılandırılmadı.' });

  const { data, error } = await supabaseAdmin
    .from('opportunities')
    .select('*')
    .eq('is_active', true)
    .order('deadline', { ascending: true });

  if (error) return res.status(500).json({ error: error.message });

  const opportunities = (data ?? []).map((o) => ({
    id: o.id,
    title: o.title,
    organization: o.organization ?? undefined,
    company: o.company,
    category: o.category,
    source: o.source,
    deadline: typeof o.deadline === 'string' ? o.deadline.slice(0, 10) : new Date(o.deadline).toISOString().slice(0, 10),
    isOnline: o.is_online,
    location: o.location,
    description: o.description,
    summary: o.summary ?? undefined,
    sourceUrl: o.source_url ?? undefined,
    originalUrl: o.original_url ?? '#',
    targetDepartments: o.target_departments ?? [],
    requiredDepartments: o.required_departments ?? [],
    requiredYears: o.required_years ?? [],
    minGpa: o.min_gpa ? Number(o.min_gpa) : undefined,
    minGPA: o.min_gpa ? Number(o.min_gpa) : 0,
    requiredSkills: o.required_skills ?? [],
    requiredDocuments: o.required_documents ?? [],
    languageRequirement: o.language_requirement ?? undefined,
    careerImpactScore: o.career_impact_score ?? undefined,
    isActive: o.is_active,
    difficulty: o.difficulty ?? 'Kolay',
    careerImpact: o.career_impact_score ?? 7,
    aiBrief: o.ai_brief ?? o.description,
  }));

  res.json({ opportunities });
});

app.post('/api/opportunities', async (req, res) => {
  if (!supabaseAdmin) return res.status(503).json({ error: 'Supabase yapılandırılmadı.' });

  const opp = req.body?.opportunity ?? {};
  if (!opp.id || !opp.title || !opp.company || !opp.category) {
    return res.status(400).json({ error: 'Eksik fırsat bilgileri (id, title, company, category gereklidir).' });
  }

  const row = {
    id: opp.id,
    title: opp.title,
    organization: opp.organization ?? null,
    company: opp.company,
    category: opp.category,
    source: opp.source ?? 'Radar',
    deadline: opp.deadline,
    is_online: Boolean(opp.isOnline),
    location: opp.location ?? 'Online',
    description: opp.description ?? '',
    summary: opp.summary ?? null,
    source_url: opp.sourceUrl ?? null,
    original_url: opp.originalUrl ?? null,
    target_departments: opp.targetDepartments ?? [],
    required_departments: opp.requiredDepartments ?? [],
    required_years: opp.requiredYears ?? [],
    min_gpa: opp.minGPA ?? opp.minGpa ?? null,
    required_skills: opp.requiredSkills ?? [],
    required_documents: opp.requiredDocuments ?? [],
    language_requirement: opp.languageRequirement ?? null,
    career_impact_score: opp.careerImpact ?? opp.careerImpactScore ?? 7,
    is_active: opp.isActive !== false,
    difficulty: opp.difficulty ?? 'Kolay',
    ai_brief: opp.aiBrief ?? null,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabaseAdmin.from('opportunities').upsert(row, { onConflict: 'id' });
  if (error) return res.status(500).json({ error: error.message });
  res.json({ ok: true });
});

app.delete('/api/opportunities/:id', async (req, res) => {
  if (!supabaseAdmin) return res.status(503).json({ error: 'Supabase yapılandırılmadı.' });
  const { id } = req.params;
  const { error } = await supabaseAdmin.from('opportunities').delete().eq('id', id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ ok: true });
});

/* ════════════════════════════════════════════════════════════
   ADMIN DASHBOARD STATS — Sadece yetkili mail adresine açık
   ════════════════════════════════════════════════════════════ */
const ADMIN_EMAIL = 'demir.merve5570@gmail.com';

app.get('/api/admin/stats', async (req, res) => {
  // ── Server-side katı email kontrolü ──
  const callerEmail = req.headers['x-admin-email'];
  if (!callerEmail || callerEmail.trim().toLowerCase() !== ADMIN_EMAIL) {
    return res.status(403).json({ error: 'Yetkisiz erişim.' });
  }

  if (!supabaseAdmin) {
    return res.status(503).json({ error: 'Supabase yapılandırılmadı.' });
  }

  try {
    const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    // Tüm sorgular paralel çalışır — N+1 sorgu yok
    const [
      { count: totalStudents },
      { count: activeHackathons },
      { count: activeBurs },
      { count: activeUsers24h },
      { data: recentSignups },
      { data: opportunitiesData },
      { data: visits },
      { data: applications },
    ] = await Promise.all([
      // 1) Toplam kayıtlı öğrenci sayısı
      supabaseAdmin
        .from('profiles')
        .select('*', { count: 'exact', head: true }),

      // 2) Aktif hackathon sayısı
      supabaseAdmin
        .from('opportunities')
        .select('*', { count: 'exact', head: true })
        .eq('category', 'hackathon')
        .eq('is_active', true)
        .gte('deadline', new Date().toISOString().slice(0, 10)),

      // 3) Aktif burs sayısı
      supabaseAdmin
        .from('opportunities')
        .select('*', { count: 'exact', head: true })
        .eq('category', 'burs')
        .eq('is_active', true)
        .gte('deadline', new Date().toISOString().slice(0, 10)),

      // 4) Son 24 saatte aktif olan kullanıcılar (giriş yapan)
      supabaseAdmin
        .from('users')
        .select('*', { count: 'exact', head: true })
        .gte('last_sign_in_at', since24h),

      // 5) Son 5 yeni kayıt (son aktivite feed için)
      supabaseAdmin
        .from('users')
        .select('full_name, email, last_sign_in_at')
        .order('last_sign_in_at', { ascending: false })
        .limit(5),

      // 6) Tüm fırsatlar (analiz için)
      supabaseAdmin
        .from('opportunities')
        .select('id, title, company, category, is_active'),

      // 7) Tüm user_visits
      supabaseAdmin
        .from('user_visits')
        .select('opportunity_id'),

      // 8) Tüm applications
      supabaseAdmin
        .from('applications')
        .select('clerk_user_id, opportunity_id, status'),
    ]);

    // Ziyaret sayılarını gruplayalım
    const visitCounts = {};
    (visits ?? []).forEach((v) => {
      visitCounts[v.opportunity_id] = (visitCounts[v.opportunity_id] || 0) + 1;
    });

    // Başvuru ve Kaydetme sayılarını gruplayalım + Benzersiz katılımcıları sayalım
    const participantCounts = {};
    const savedCounts = {};
    const uniqueParticipants = new Set();

    (applications ?? []).forEach((app) => {
      if (app.status === 'applied') {
        participantCounts[app.opportunity_id] = (participantCounts[app.opportunity_id] || 0) + 1;
        if (app.clerk_user_id) {
          uniqueParticipants.add(app.clerk_user_id);
        }
      } else {
        savedCounts[app.opportunity_id] = (savedCounts[app.opportunity_id] || 0) + 1;
      }
    });

    // Fırsat istatistikleri listesi
    const opportunityStats = (opportunitiesData ?? []).map((o) => ({
      id: o.id,
      title: o.title,
      company: o.company,
      category: o.category,
      visitCount: visitCounts[o.id] ?? 0,
      participantCount: participantCounts[o.id] ?? 0,
      savedCount: savedCounts[o.id] ?? 0,
      isActive: o.is_active ?? true,
    }));

    // Ziyaret sayısına göre en çok ziyaret edilenden aza doğru sıralama
    opportunityStats.sort((a, b) => b.visitCount - a.visitCount);

    const totalParticipants = uniqueParticipants.size;

    /** @type {AdminDashboardDto} */
    const dto = {
      totalStudents: totalStudents ?? 0,
      activeHackathons: activeHackathons ?? 0,
      activeBurs: activeBurs ?? 0,
      activeUsers24h: activeUsers24h ?? 0,
      totalParticipants,
      opportunityStats,
      recentSignups: (recentSignups ?? []).map((u) => ({
        name: u.full_name ?? u.email?.split('@')[0] ?? 'Kullanıcı',
        email: u.email,
        lastSeen: u.last_sign_in_at,
      })),
      generatedAt: new Date().toISOString(),
    };

    res.json({ stats: dto });
  } catch (err) {
    console.error('[admin/stats] Hata:', err);
    res.status(500).json({ error: err?.message ?? 'Admin stats hatası.' });
  }
});

/* ── Profile completeness hesaplama yardımcısı ── */
function calcProfileCompleteness(p) {
  let filled = 0;
  const total = 8;
  if (p.name && p.name !== 'Öğrenci') filled++;
  if (p.university) filled++;
  if (p.department) filled++;
  if (p.gpa && Number(p.gpa) > 0) filled++;
  if (p.grade && Number(p.grade) > 0) filled++;
  if (Array.isArray(p.preferred_types) && p.preferred_types.length > 0) filled++;
  if (p.has_cv) filled++;
  if (p.bio) filled++;
  return Math.round((filled / total) * 100);
}

const port = Number(process.env.PORT ?? 3001);

app.listen(port, () => {
  console.log(`Radar API (Clerk + Supabase + Gemini) listening on http://localhost:${port}`);
});