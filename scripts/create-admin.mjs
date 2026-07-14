#!/usr/bin/env node
/**
 * Clerk Admin Kullanıcı Yöneticisi
 * --------------------------------
 * Clerk instance'ına admin kullanıcısı ekler veya mevcut bir kullanıcıyı
 * admin rolüne yükseltir. Rol, Clerk publicMetadata.role = "admin" olarak
 * yazılır ve frontend'de src/lib/auth.tsx içindeki useAuth().isAdmin ile
 * okunur.
 *
 * .env.local içinde CLERK_SECRET_KEY (sk_test_... veya sk_live_...) olmalıdır.
 * Bu anahtar ASLA frontend'e expose edilmez — yalnızca bu sunucu-side script
 * ve server.js içinde kullanılır.
 *
 * Kullanım:
 *   1) Yeni admin kullanıcı oluştur:
 *      node scripts/create-admin.mjs create \
 *          --email admin@radar.com --password "GucluSifre123!" \
 *          --first "Admin" --last "User"
 *
 *   2) Mevcut kullanıcıyı admin yap (e-posta ile):
 *      node scripts/create-admin.mjs promote --email admin@radar.com
 *
 *   3) Mevcut kullanıcıyı admin yap (Clerk user id ile):
 *      node scripts/create-admin.mjs promote --user-id user_2abc...
 *
 *   4) Admin rolünü kaldır:
 *      node scripts/create-admin.mjs demote --email admin@radar.com
 */

import dotenv from 'dotenv';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
// .env.local'ı kök dizinden yükle (override: true — system env'deki boş değerleri ez)
dotenv.config({ path: resolve(__dirname, '..', '.env.local'), override: true });

const SECRET_KEY = process.env.CLERK_SECRET_KEY;
const CLERK_API_BASE = 'https://api.clerk.com/v1';

if (!SECRET_KEY) {
  console.error('\n[HATA] CLERK_SECRET_KEY bulunamadı.');
  console.error('.env.local dosyasına CLERK_SECRET_KEY=sk_test_... (veya sk_live_...) ekleyin.\n');
  process.exit(1);
}

const baseHeaders = {
  Authorization: `Bearer ${SECRET_KEY}`,
  'Content-Type': 'application/json',
};

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      args[a.slice(2)] = argv[i + 1];
      i++;
    }
  }
  return args;
}

async function api(path, options = {}) {
  const res = await fetch(`${CLERK_API_BASE}${path}`, {
    ...options,
    headers: { ...baseHeaders, ...(options.headers ?? {}) },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const msg =
      Array.isArray(body?.errors)
        ? body.errors.map((e) => e.long_message ?? e.message).join('; ')
        : res.statusText;
    throw new Error(`Clerk API ${res.status}: ${msg}`);
  }
  return body;
}

async function findUserIdByEmail(email) {
  // Clerk: GET /users?email_address=... (ilk eşleşen)
  const data = await api(`/users?email_address=${encodeURIComponent(email)}&limit=10`);
  const users = data?.data ?? data ?? [];
  const match = users.find((u) =>
    (u.email_addresses ?? []).some(
      (e) => e.email_address.toLowerCase() === email.toLowerCase(),
    ),
  );
  return match?.id ?? null;
}

async function setRole(userId, role) {
  return api(`/users/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify({ public_metadata: { role } }),
  });
}

async function createUser({ email, password, firstName, lastName }) {
  return api(`/users`, {
    method: 'POST',
    body: JSON.stringify({
      first_name: firstName,
      last_name: lastName,
      email_address: [email],
      password,
      public_metadata: { role: 'admin' },
    }),
  });
}

async function main() {
  const positionals = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const command = positionals[0];
  const args = parseArgs(process.argv.slice(2));

  if (!command) {
    console.error('Komut gerekli: create | promote | demote');
    process.exit(1);
  }

  if (command === 'create') {
    if (!args.email || !args.password) {
      console.error('create için --email ve --password gerekli.');
      console.error(
        'Örnek: node scripts/create-admin.mjs create --email admin@radar.com --password "Sifre123!" --first Admin --last User',
      );
      process.exit(1);
    }
    console.log(`\n→ Clerk'e admin kullanıcısı oluşturuluyor: ${args.email}`);
    const user = await createUser({
      email: args.email,
      password: args.password,
      firstName: args.first ?? 'Admin',
      lastName: args.last ?? 'User',
    });
    console.log(`✓ Kullanıcı oluşturuldu (id: ${user.id})`);
    console.log(`✓ publicMetadata.role = "admin" olarak atandı.`);
    console.log('  Kullanıcı ilk girişinde e-posta doğrulaması yapacak (Clerk ayarına bağlı).\n');
    return;
  }

  if (command === 'promote' || command === 'demote') {
    const role = command === 'promote' ? 'admin' : 'user';
    let userId = args['user-id'];
    if (!userId && args.email) {
      console.log(`\n→ "${args.email}" e-postası Clerk'te aranıyor...`);
      userId = await findUserIdByEmail(args.email);
      if (!userId) {
        console.error(`✗ Bu e-posta ile kullanıcı bulunamadı: ${args.email}`);
        console.error(
          '  Kullanıcı önce Clerk dashboard üzerinden veya "create" komutu ile oluşturulmalı.',
        );
        process.exit(1);
      }
    }
    if (!userId) {
      console.error('promote/demote için --email veya --user-id gerekli.');
      process.exit(1);
    }
    console.log(`→ Kullanıcı ${userId} rolü "${role}" olarak güncelleniyor...`);
    await setRole(userId, role);
    console.log(`✓ publicMetadata.role = "${role}" olarak ayarlandı.\n`);
    return;
  }

  console.error(`Bilinmeyen komut: ${command}`);
  console.error('Komutlar: create | promote | demote');
  process.exit(1);
}

main().catch((err) => {
  console.error(`\n[HATA] ${err.message}\n`);
  process.exit(1);
});
