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
  const { error } = await supabaseAdmin
    .from('profiles')
    .upsert(
      {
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
      },
      { onConflict: 'clerk_user_id' },
    );
  if (error) return res.status(500).json({ error: error.message });
  res.json({ ok: true });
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

const port = Number(process.env.PORT ?? 3001);

app.listen(port, () => {
  console.log(`Radar API (Clerk + Supabase + Gemini) listening on http://localhost:${port}`);
});