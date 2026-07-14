#!/usr/bin/env node
/**
 * Supabase + Clerk bağlantı tanılama script'i.
 * Çalıştırma:  node scripts/diagnose.mjs
 *
 * Şunları test eder:
 * 1) .env.local env değişkenleri doğru parse ediliyor mu (tırnaklar dahil)
 * 2) Service-role key geçerli mi / Supabase'e ulaşılıyor mu
 * 3) users / profiles / applications tabloları ve clerk_user_id kolonları var mı
 * 4) users tablosuna test insert yapılabiliyor mu (RLS)
 */
import dotenv from 'dotenv';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '..', '.env.local') });

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ANON_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? process.env.VITE_SUPABASE_ANON_KEY;
const CLERK_SECRET = process.env.CLERK_SECRET_KEY;
const CLERK_PUB = process.env.VITE_CLERK_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

function mask(v) {
  if (!v) return 'YOK ✗';
  const clean = String(v).replace(/^["']|["']$/g, '');
  return `${clean.length} karakter — ${clean.slice(0, 24)}...`;
}

console.log('\n═══════════════════════════════════════════════');
console.log('  SUPABASE + CLERK BAĞLANTI TANILAMASI');
console.log('═══════════════════════════════════════════════\n');

console.log('── 1) ENV DEĞİŞKENLERİ ──');
console.log('  VITE_SUPABASE_URL:        ', SUPABASE_URL || 'YOK ✗');
console.log('  SUPABASE_SERVICE_ROLE_KEY:', mask(SERVICE_KEY));
console.log('    ↳ tırnak içeriyor mu?   ', SERVICE_KEY && (SERVICE_KEY.startsWith('"') || SERVICE_KEY.startsWith("'")) ? 'EVET ⚠️ (dotenv atar ama temizleyelim)' : 'HAYIR ✓');
console.log('  ANON_KEY:                 ', mask(ANON_KEY));
console.log('  CLERK_SECRET_KEY:         ', mask(CLERK_SECRET));
console.log('  CLERK_PUBLISHABLE_KEY:    ', mask(CLERK_PUB));

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.log('\n❌ Eksik env değişkeni — .env.local kontrol et.');
  process.exit(1);
}

const cleanKey = String(SERVICE_KEY).replace(/^["']|["']$/g, '');
const headers = {
  apikey: cleanKey,
  Authorization: `Bearer ${cleanKey}`,
  'Content-Type': 'application/json',
};

async function testTable(name, selectCol) {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${name}?select=${selectCol}&limit=1`, { headers });
    if (res.ok) {
      console.log(`  ✓ ${name} tablosu erişilebilir (${res.status})`);
      return true;
    }
    const body = await res.text();
    if (res.status === 404 || body.includes('does not exist') || body.includes('PGRST106')) {
      console.log(`  ✗ ${name} TABLOSU YOK — migration çalıştırılmamış!`);
    } else if (body.includes('column') && body.includes('does not exist')) {
      console.log(`  ✗ ${name} tablosu var ama "${selectCol}" KOLONU YOK — clerk migration çalıştırılmamış!`);
    } else {
      console.log(`  ✗ ${name} hatası (${res.status}): ${body.slice(0, 120)}`);
    }
    return false;
  } catch (e) {
    console.log(`  ✗ ${name} ağ hatası: ${e.message}`);
    return false;
  }
}

async function testInsert() {
  const testId = 'diag_test_' + Date.now();
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/users`, {
      method: 'POST',
      headers: { ...headers, Prefer: 'return=representation' },
      body: JSON.stringify({
        clerk_user_id: testId,
        email: 'diag@test.com',
        full_name: 'Diag Test',
        role: 'user',
      }),
    });
    if (res.ok) {
      console.log('  ✓ users tablosuna INSERT başarılı (RLS service-role ile bypass)');
      // Clean up
      await fetch(`${SUPABASE_URL}/rest/v1/users?clerk_user_id=eq.${testId}`, {
        method: 'DELETE',
        headers,
      });
      console.log('  ✓ Test kaydı silindi');
    } else {
      const body = await res.text();
      console.log(`  ✗ users INSERT hatası (${res.status}): ${body.slice(0, 150)}`);
    }
  } catch (e) {
    console.log(`  ✗ users INSERT ağ hatası: ${e.message}`);
  }
}

console.log('\n── 2) SUPABASE TABLO KONTROLÜ ──');
const usersOk = await testTable('users', 'id');
await testTable('profiles', 'clerk_user_id');
await testTable('applications', 'clerk_user_id');

if (usersOk) {
  console.log('\n── 3) INSERT TEST (service-role RLS bypass) ──');
  await testInsert();
}

console.log('\n═══════════════════════════════════════════════');
console.log('  TANILAMA TAMAMLANDI');
console.log('═══════════════════════════════════════════════\n');
