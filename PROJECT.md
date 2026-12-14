# USDolla — Project Specification (as-built)

**Project:** USDolla
**Type:** Closed-Test Digital Wallet MVP
**Status:** Implemented — MVP berjalan (dev & production build)
**Currency Display:** USD (simulated balance), 1 DUSD = $1.00
**Last updated:** 14 Desember 2026

---

## 1. Project Overview

USDolla adalah aplikasi simulasi digital wallet dengan pengalaman pengguna terinspirasi Cash App dan Venmo.

Aplikasi memiliki dua antarmuka dalam satu aplikasi Next.js:

1. **User Dashboard (`/`)** — mobile-first: saldo, sandbox top-up, transfer P2P, dan riwayat transaksi.
2. **Admin Console (`/admin`)** — daftar seluruh akun, metrik, pembuatan akun tester, penyesuaian saldo (credit/debit), dan pengelolaan kode undangan di `/admin/invites`.

Keduanya memakai satu backend (Route Handlers), satu sistem autentikasi (JWT cookie), dan satu database PostgreSQL.

USDolla hanya untuk closed-test. Saldo adalah simulasi: bukan uang sungguhan, bukan rekening bank, tidak dapat dicairkan, dan tidak memiliki nilai tukar.

## 2. Technology Stack (aktual)

| Layer | Teknologi |
|---|---|
| Framework | Next.js `16.5.1` (App Router, Turbopack, Cache Components + Partial Prefetching) |
| UI | React `19.3.1`, Tailwind CSS `4.3.3`, `lucide-react` |
| ORM | Prisma 8 contract-first: `prisma@8.0.0-rc.43`, `@prisma/orm-postgres@8.0.0-rc.28` |
| Database | PostgreSQL 15 (`@prisma/orm-postgres/runtime`) |
| Auth | `jose` (JWT HS256), `bcryptjs` |
| Bahasa | TypeScript strict, `target: ES2022` |

Catatan: project **tidak** memakai `@prisma/client`, `schema.prisma`, `prisma.$transaction`, atau `prisma migrate dev` — CLI Prisma 8 yang terpasang tidak menyediakan perintah tersebut. Alur yang dipakai: `prisma contract emit` → `prisma db init` → seed via `tsx`.

## 3. Architecture

Pemisahan tanggung jawab:

- `prisma/contract.prisma` — sumber kebenaran skema (PSL Prisma 8).
- `prisma/db.ts` — singleton runtime `postgres({ contract, url })`; tidak ada koneksi per-request.
- `src/lib/dal.ts` — akses data (user, riwayat, daftar user admin, invite code, metrik).
- `src/lib/auth.ts` — session JWT, `getCurrentUser`, `requireUser`, `requireAdmin`, demo account mapping.
- `src/lib/invites.ts` — normalisasi/validasi kode undangan dan master code fallback.
- `src/lib/money.ts` — parsing/format uang berbasis integer cents (`BigInt`).
- `src/lib/api.ts` — helper `jsonError` dan `readJsonBody`.
- `src/app/api/**/route.ts` — Route Handlers: validasi, auth, business logic, transaksi DB.
- `src/components/*` — Server Components untuk presentasi; Client Components (`"use client"`) hanya untuk form/modal interaktif.

Peta file utama:

```
prisma/
  contract.prisma        # model User + Transaction + InviteCode, enum TxType
  contract.json          # generated (contract emit)
  contract.d.ts          # generated (contract emit)
  db.ts                  # runtime client + contract
  seed.ts                # dev seeder (production guard)
migrations/              # state/snapshot Prisma 8 (generated oleh db init)
scripts/
  bootstrap-admin.ts     # admin pertama untuk production
src/app/
  layout.tsx globals.css page.tsx icon.svg
  login/page.tsx register/page.tsx activity/page.tsx settings/page.tsx
  card/page.tsx notifications/page.tsx admin/page.tsx admin/invites/page.tsx
  api/auth/login|quick-login|register|logout/route.ts
  api/topup/route.ts api/transfer/route.ts
  api/admin/adjust|users|invites/route.ts
src/components/
  app-header.tsx app-nav.tsx screen-header.tsx back-button.tsx
  design-icon.tsx balance-card.tsx transaction-list.tsx wallet-actions.tsx
  auth-forms.tsx sign-out-button.tsx admin-adjust-form.tsx
  admin-create-user-form.tsx admin-create-invite-form.tsx
src/lib/
  auth.ts dal.ts money.ts api.ts invites.ts history.ts notifications.ts ui.ts
public/icons/            # 14 SVG hasil ekspor FigCraft
public/illustrations/    # ilustrasi auth + transfer success
Dockerfile docker-compose.yml .dockerignore DEPLOY.md
prisma.config.ts next.config.ts eslint.config.mjs .env.example
```

Dengan Cache Components aktif, halaman yang membaca cookie membungkus bagian dinamisnya dengan `<Suspense>`; shell statis di-prerender (PPR). Setelah mutasi, client memanggil `router.refresh()` agar data di-stream ulang.

## 4. Database Design (aktual)

### Enum `TxType`

Disimpan sebagai text (`pg/text@1`): `TOPUP`, `TRANSFER`, `ADMIN_ADJUST`.
Tidak ada kolom `direction`; arah (masuk/keluar) diturunkan dari relasi `senderId`/`receiverId` terhadap user yang login.

### Model `User`

| Field | Type | Rules |
|---|---|---|
| `id` | String (`text`) | PK, UUIDv7 dibuat client (`@onCreate(uuid(7))`) |
| `email` | String | Unique |
| `name` | String | Required |
| `passwordHash` | String | bcryptjs, cost 10 |
| `balance` | Decimal(15,2) | `@default(0)` |
| `isAdmin` | Boolean | `@default(false)` |
| `inviteCode` | String? | Kode yang dipakai saat registrasi |
| `createdAt` | DateTime | `@default(now())` |

Index: `createdAt`.
Relasi: `sentTransactions` (`Sender`), `receivedTransactions` (`Receiver`), `createdInvites` (`InviteCreatedBy`), `usedInvites` (`InviteUsedBy`).

### Model `InviteCode`

| Field | Type | Rules |
|---|---|---|
| `id` | String (`text`) | PK, UUIDv7 (`@onCreate(uuid(7))`) |
| `code` | String | Unique; disimpan uppercase (`A-Z0-9-`, 3–32 karakter) |
| `note` | String? | Opsional, maks 80 karakter |
| `expiresAt` | DateTime | Wajib; dibuat maksimum 24 jam ke depan |
| `usedAt` | DateTime? | Diisi saat registrasi berhasil (single-use) |
| `createdById` | String? | FK → User (admin pembuat), `onDelete: SetNull` |
| `usedById` | String? | FK → User (pemakai), `onDelete: SetNull` |
| `createdAt` | DateTime | `@default(now())` |

Index: `createdAt`, `expiresAt` (+ index FK otomatis).
Kode dinormalisasi `trim().toUpperCase()` di server; input manual dan hasil generate memakai alfabet yang sama.

### Model `Transaction`

| Field | Type | Rules |
|---|---|---|
| `id` | String (`text`) | PK, UUIDv7 (`@onCreate(uuid(7))`) |
| `senderId` | String? | FK → User, `onDelete: SetNull` |
| `receiverId` | String | FK → User, `onDelete: Cascade` |
| `type` | TxType | `TOPUP` / `TRANSFER` / `ADMIN_ADJUST` |
| `amount` | Decimal(15,2) | Positif, maksimal 2 desimal (divalidasi di app) |
| `note` | String? | Opsional (maks 140 karakter dari input) |
| `createdAt` | DateTime | `@default(now())` |

Index: `(senderId, createdAt)`, `(receiverId, createdAt)` (+ index FK otomatis).

Tidak ada kolom `reference`, `direction`, atau unique idempotency key (lihat §12).

### Delete behavior

- Hapus **sender** → transaksi tetap ada dengan `senderId = NULL`.
- Hapus **receiver** → transaksi ikut terhapus (cascade).
- Hapus **admin pembuat invite** → invite tetap ada dengan `createdById = NULL`.
- Hapus **user pemakai invite** → invite tetap ada dengan `usedById = NULL`; status `Used` tetap terbaca dari `usedAt`.
- Tidak ada operasi hapus transaksi di aplikasi.

### Semantik transaksi

| Aksi | sender | receiver | note |
|---|---|---|---|
| Top-up | `NULL` | user | `"Sandbox top-up"` |
| Transfer P2P | pengirim | penerima | catatan user (opsional) |
| Admin credit | `NULL` | target | `"Credit by admin: <alasan>"` |
| Admin debit | target | admin pelaksana | `"Debit by admin: <alasan>"` |

## 5. Money Handling

- Kolom `numeric` dikembalikan Prisma 8 sebagai **string**; jangan dihitung sebagai `number`.
- Semua matematika uang memakai **integer cents** (`BigInt`) di `src/lib/money.ts`:
  `parseAmountToCents`, `decimalToCents`, `centsToDecimal`, `formatCents`, `formatDecimal`.
- Tulis ke DB sebagai string desimal (`"1234.56"`); tampilkan dengan format `$1,234.56`.
- Parser menerima `"12"`, `"12.5"`, `"12.50"`; menolak nol, negatif, dan lebih dari 2 desimal.

## 6. Authentication & Session

Modul terpusat: `src/lib/auth.ts`.

- JWT HS256 ditandatangani `jose`, payload `{ sub: userId }`, masa berlaku **7 hari**.
- Cookie: nama `session`, `httpOnly`, `sameSite: lax`, `secure` hanya saat `NODE_ENV=production`, `path=/`, `maxAge` 604800 detik.
- Verifikasi: `jwtVerify` dengan algoritma `HS256`; token invalid/kosong → `null`.
- `getCurrentUser()` membaca cookie, memverifikasi JWT, lalu memuat user dari DB dan mengembalikan `{ id, email, name, isAdmin, balanceCents }`.
- `requireUser()` → redirect `/login`; `requireAdmin()` → redirect `/` bila bukan admin.
- `createSession(userId)` / `destroySession()` memakai `cookies()` dari `next/headers` di Route Handler.
- `passwordHash` tidak pernah dikirim ke client.

Secret diambil dari `JWT_SECRET` (wajib ada; melempar error bila kosong — tidak ada fallback hardcoded).

## 7. Invite-Only Registration

Halaman `/register` → `POST /api/auth/register`.

Sumber kode undangan (dua jalur):

1. **Kode DB** (`InviteCode`) - dibuat admin di `/admin/invites`. Single-use, berlaku 1-24 jam (default 24 jam).
2. **Master code** (`process.env.INVITE_CODE`) - fallback demo; hanya aktif jika `ALLOW_MASTER_INVITE=true` (dev default aktif, production default mati). Tidak single-use dan pencocokannya case-insensitive.

Validasi server:

| Aturan | Hasil gagal |
|---|---|
| `name` minimal 2 karakter | 400 |
| `email` cocok regex email | 400 |
| `password` minimal 8 karakter | 400 |
| `inviteCode` kosong | 403 |
| kode ada di DB tetapi sudah dipakai (`usedAt` terisi) | 403 “already been used” |
| kode ada di DB tetapi `expiresAt <= now` | 403 “expired” |
| kode tidak ada di DB dan bukan master code | 403 “invalid” |
| email belum terdaftar | 409 |
| error tak terduga | 500 |

Konsumsi kode bersifat atomik:

1. `db.transaction`: lock row invite dengan `SELECT id, "usedAt", "expiresAt" FROM "InviteCode" WHERE code = $1 FOR UPDATE`.
2. Bila valid: buat user, lalu update invite (`usedAt = now()`, `usedById = user.id`).
3. Master code tidak punya row DB → user dibuat tanpa konsumsi (fallback).
4. Bila pembuatan user/update gagal, transaksi rollback sehingga kode tidak “terbakar”.

User baru: `isAdmin = false`, `balance = 0`, `inviteCode` diisi kode yang dipakai (atau `ADMIN_CREATED` bila dibuat langsung oleh admin). Setelah dibuat langsung diberi session dan diarahkan ke `/`.

## 8. Routes & Pages

| Route | Tipe render | Akses |
|---|---|---|
| `/` | PPR (shell statis + konten dinamis) | user login; belum login → `/login` |
| `/activity` | PPR | user login |
| `/notifications` | PPR | user login |
| `/settings` | PPR | user login |
| `/card` | PPR | user login |
| `/admin` | PPR | admin; belum login → `/login`, bukan admin → `/` |
| `/admin/invites` | PPR | admin; belum login → `/login`, bukan admin → `/` |
| `/login` | Static | publik (tetap tampil walau sudah login) |
| `/register` | Static | publik |

### `/login`

- Layout auth: header ungu tanpa back arrow (login adalah entry point), brand USDolla, sheet putih `Rectangle 33` mulai `y=108`, ilustrasi lock 213×165, form email + password dengan toggle show/hide.
- Placeholder-only fields (`Email`, `Password`) dengan `sr-only` label; input 327×44 radius 15; tombol `Sign in` 44px.
- Error feedback dan loading state; teks `Forgot your password?` di kanan.
- Footer `Don't have an account? Sign Up` dan **Quick demo access** `Alex` / `Admin`.
- Redirect setelah login: semua user (termasuk admin) → `/`. Admin membuka console lewat tile **Admin** atau Settings.
- Quick login memanggil `POST /api/auth/quick-login`; hanya menerima `demo: "alex" | "admin"` (Sarah tidak punya tombol, tetap bisa login manual). Endpoint dan tombol demo hanya aktif jika `ALLOW_DEMO_LOGIN=true`; production default mati.

### `/register`

- Header dengan `BackButton` (kembali ke halaman sebelumnya, fallback `/login`), brand, sheet putih, ilustrasi phone 213×165.
- Field nama, email, password (toggle), dan invite code (auto-uppercase).
- Catatan `Invite-only · single-use · expires within 24 hours`; link ke `/login`.

### `/` User Dashboard

- Header ungu `#3629b7`: avatar 50px + `Hi, <nama depan>` 16 Medium; **bell 24px hanya untuk notifikasi** → `/notifications`, dengan badge jumlah notifikasi terbaru.
- **Sheet putih**: `Rectangle 33` `#FFFFFF` radius 30 mulai di bawah header; konten padding 24px. Tidak ada background off-white.
- **Balance card**: 327×204 (aspect ratio), gradient `#1e1671` / `#1573ff` / `#4eb4ff`, nama 24 Regular, label `Digital US Dolla Balance` 14 Medium, `$1 = 1 DUSD`, nomor `DUSD •••• 2026`, saldo 20 SemiBold, wordmark `DUSD`, strip pink di bawah.
- **Quick actions**: grid 3 kolom tile putih 104px dengan icon asli 24–28px.
  - User: `Buy DUSD`, `Send`, `Receive`, `Activity`, `Card`, `Settings`.
  - Admin: tambah `Admin` dan `Invites`.
- `Buy DUSD`, `Send`, dan `Receive` membuka **bottom sheet** native `<dialog>` (handle, judul 20, backdrop blur; tutup via X/Escape/klik backdrop). `Receive` menampilkan email user + tombol copy.
- Top-up modal: input nominal + preset **$25 / $100 / $500**, info batas $1–$10.000.
- Transfer modal: **searchable recipient picker** (cari nama/email, bisa ketik email manual), nominal, catatan opsional (maks 140).
- Setelah sukses, sheet berganti ke **success screen** dengan ilustrasi, judul, ringkasan nominal/penerima, dan tombol `Done`.
- **Recent activity**: 3 transaksi terbaru + link `See all` ke `/activity`.
- **Transaction rows**: icon kotak berwarna 40px, judul 14 Medium, subtitle 12, nominal 14 SemiBold (`+` brand, `−` pink), label hari `12 SemiBold #979797`.
- **Bottom nav** fixed 4 tab: `Home / Activity / Card / Settings`. Hanya tab aktif yang menampilkan label di dalam pill ungu 92×36; tab lain icon 20px saja. `Send` dibuka dari tile Home lewat query `/?action=send` (di-remount dengan `key`), lalu URL dibersihkan saat sheet ditutup. Admin tetap mengakses **Invites** lewat tile dashboard dan menu Settings (nav tetap 4 tab seperti kit).

### `/activity`

- Header ungu lega dengan `BackButton` (previous page, fallback `/`) + `Activity`.
- Tanpa balance card besar; sheet dimulai dengan summary 3 kolom: `Balance`, `In`, `Out`.
- Filter `All / In / Out` (link query `?filter=in|out`), list sampai 100 transaksi, dikelompokkan per hari.
- Empty state bila tidak ada transaksi.

### `/notifications`

- Bell di dashboard selalu menuju halaman ini; tidak pernah ke invites/activity.
- Notifikasi diturunkan dari event yang sudah ada (tanpa tabel baru):
  - user: incoming transfer, top-up, admin credit;
  - admin: invite code used dan tester baru.
- List dengan icon kit + waktu, badge jumlah notifikasi di bell, empty state.
- `BackButton` kembali ke halaman sebelumnya (fallback `/`).

### `/settings`

- Header ungu lega dengan `BackButton` (previous page, fallback `/`) + `Settings`; arrow dan judul sejajar satu baris (`items-center`, `leading-none`).
- Avatar 96px overlap sheet, nama + email (+ badge admin).
- Menu: `Account & card` → `/card`; `Admin console` dan `Invite codes` (admin); `App information`; `Sign out`.
- `Sign out` membuka **dialog konfirmasi** `Sign out?` / `Are you sure you want to sign out of your USDolla wallet?` dengan tombol `Cancel` dan `Sign out` (POST `/api/auth/logout`).

### `/card`

- Header ungu `ScreenHeader` (back + `Card`) seperti Settings, sheet putih radius 30, dan bottom nav dengan tab `Card` aktif.
- `BackButton` kembali ke halaman sebelumnya (fallback `/settings`).
- Baris: `Name`, `Card number` (`•••• •••• 2026`), `Type` (`DUSD sandbox`), `Valid from`, `Available balance`.
- Catatan `Sandbox preview — no real card is issued.`

### Theme

Light indigo banking, diadaptasi 1:1 dari kit **iBank / FinPay** (file `.fig` dibaca lewat FigCraft): brand `#3629b7`, brand-2 `#5655b9`, teks `#343434`, muted `#979797`, border `#ececf4`, aksen pink `#ff4267`, biru `#0890fe`, orange `#fb6b18`, teal `#52d5ba`. Font **Poppins** via `next/font/google` dengan skala asli: 24 SemiBold heading, 16 Medium nav/greeting, 14 Medium body, 12 Regular/Medium secondary, 20 SemiBold saldo, 24 Regular nama kartu. Tidak ada uppercase tracking kecil.

Lapisan **Rectangle 33** diimplementasikan eksplisit: parent `bg-brand`, sheet `rounded-t-[30px] bg-white`; sudut radius memperlihatkan ungu di belakangnya. Icon asli diekspor ke `public/icons/` (14 SVG) dan dirender lewat CSS mask `DesignIcon` agar bisa diwarnai; ilustrasi di `public/illustrations/`. Konten memakai container `max-w-md`, acuan visual 375×812.

### `/admin` Admin Console

- Proteksi server-side via `requireAdmin()`.
- Header ungu simple dengan `BackButton` (previous page, fallback `/settings`) + `Admin`, sheet putih `rounded-t-[30px]`.
- Metrik 2×2: **Testers**, **Total float** (jumlah saldo semua akun), **Transactions** (`Transaction` count via ORM aggregate), dan **Active invites** — memakai icon asli kit.
- Kartu gradient **Invite codes** menuju `/admin/invites` dengan jumlah kode aktif.
- Form **Create tester account**: nama, email, password sementara (min. 8), checkbox admin. Akun dibuat dengan saldo $0.00 dan langsung bisa login.
- Daftar akun: avatar inisial berwarna, nama (+ badge `Admin`), email, dan saldo rata kanan.
- Form adjustment: dropdown user, toggle Credit/Debit, nominal, alasan (wajib), feedback sukses/error, `router.refresh()` setelah sukses.

### `/admin/invites` Invite Management

- Proteksi server-side via `requireAdmin()`; tautan kembali ke `/admin`.- Ringkasan **Active / Used / Expired** dari 100 kode terbaru.
- Form **New invite code**:
  - kode manual opsional (A–Z, 0–9, tanda hubung; 3–32 karakter) atau tombol **Generate** (`USD-XXXX-XXXX`),
  - durasi 1 / 6 / 12 / 24 jam (default 24, maksimum 24),
  - catatan opsional (maks 80 karakter).
  - Setelah sukses, kode ditampilkan besar dengan tombol **Copy** dan waktu kedaluwarsa.
- Daftar kode: status (`Active`/`Used`/`Expired`), waktu kedaluwarsa atau pemakai, catatan, pembuat, dan waktu dibuat.
- Master code dari `INVITE_CODE` tidak pernah ditampilkan di UI.

## 9. API Endpoints (aktual)

Semua endpoint memakai JSON dan mengembalikan `{ error: string }` saat gagal.

| Endpoint | Body | Sukses | Error utama |
|---|---|---|---|
| `POST /api/auth/login` | `{ email, password }` | `200 { ok, redirectTo }` | 400 kosong, 401 email/password salah |
| `POST /api/auth/quick-login` | `{ demo: "alex"\|"admin" }` | `200 { ok, redirectTo:"/" }` | 400 demo invalid, 404 akun demo belum di-seed |
| `POST /api/auth/register` | `{ name, email, password, inviteCode }` | `201 { ok, redirectTo:"/" }` | 400, 403 invite invalid/used/expired, 409 duplikat, 500 |
| `POST /api/auth/logout` | — | `303 → /login` (cookie dihapus) | — |
| `POST /api/topup` | `{ amount }` | `200 { ok, balance }` | 401, 400 di luar $1–$10.000, 500 |
| `POST /api/transfer` | `{ email, amount, note? }` | `200 { ok, balance }` | 401, 400 email/nominal/self, 404 penerima, 422 saldo kurang, 500 |
| `GET /api/transfer/recipients` | `?q=` (opsional) | `200 { recipients }` | 401 |
| `POST /api/admin/adjust` | `{ userId, direction: "credit"\|"debit", amount, note }` | `200 { ok, balance }` | 401, 403, 400 payload/nominal/alasan, 404 user, 422 saldo jadi negatif, 500 |
| `POST /api/admin/users` | `{ name, email, password, isAdmin? }` | `201 { ok, user }` | 400, 401, 403, 409 duplikat, 500 |
| `POST /api/admin/invites` | `{ code?, durationHours?, note? }` | `201 { ok, invite: { code, expiresAt, durationHours } }` | 400 durasi/kode, 401, 403, 409 duplikat/reserved, 500 |

Contoh respons sukses: `{ "ok": true, "balance": "290.00" }`.
`balance` pada respons adalah saldo user yang dimutasi (untuk transfer: saldo pengirim; untuk admin adjust: saldo target).

## 10. Business Rules

### Top-up (`/api/topup`)

1. Session wajib valid.
2. Nominal integer cents, `$1.00 ≤ amount ≤ $10,000.00`; selain itu 400.
3. Dalam satu `db.transaction`: lock row user (`SELECT id, balance ... FOR UPDATE`), tambah saldo, catat `TOPUP` dengan note `Sandbox top-up`.
4. Rollback otomatis bila salah satu langkah gagal.

### Transfer P2P (`/api/transfer`)

1. Session wajib valid; sender diambil dari session (bukan body).
2. Penerima dicari berdasarkan email (dinormalisasi lowercase); tidak ada → 404.
3. Sender = receiver → 400.
4. Nominal > 0 dan ≤ 2 desimal.
5. Dalam satu `db.transaction`: lock **kedua** row user dengan `fns.in(field.id, [senderId, receiverId])` + `FOR UPDATE`, baca saldo terbaru, tolak bila saldo kurang (422), debit sender, credit receiver, catat `TRANSFER` + note.
6. Semua langkah atomic.

### Admin adjustment (`/api/admin/adjust`)

1. Session valid + `isAdmin` dari DB (bukan dari request).
2. Target user harus ada; nominal valid; alasan minimal 2 karakter.
3. Lock row target (+ row admin untuk debit), hitung saldo baru, tolak bila negatif (422).
4. Catat `ADMIN_ADJUST`:
   - credit: `senderId = NULL`, `receiverId = target`
   - debit: `senderId = target`, `receiverId = admin`
5. Tidak ada perubahan saldo admin pada debit (debit bersifat mengurangi saldo target, dicatat dengan admin sebagai lawan transaksi).

### Admin membuat user langsung (`/api/admin/users`)

1. Session valid + `isAdmin` dari DB.
2. `name` minimal 2 karakter, email valid, password minimal 8 karakter; email harus unik (409 bila sudah ada).
3. Password di-hash bcrypt (cost 10); user dibuat dengan `balance = 0`, `isAdmin` dari body boolean, dan `inviteCode = "ADMIN_CREATED"`.
4. Endpoint tidak membuat session baru; tester login sendiri memakai password sementara yang dibagikan admin.

### Admin membuat invite code (`/api/admin/invites`)

1. Session valid + `isAdmin` dari DB.
2. `durationHours` default 24; rentang 0,5–24 jam. Di luar rentang → 400.
3. Kode manual: normalisasi uppercase, pola `A-Z0-9-` 3–32 karakter, harus unik, dan tidak boleh sama dengan master code (`409`).
4. Tanpa kode: generate `USD-XXXX-XXXX` dari alfabet tanpa karakter ambigu (`ABCDEFGHJKLMNPQRSTUVWXYZ23456789`), retry maksimal 6 kali bila bentrok.
5. `expiresAt = now + durationHours`; `createdById` diisi admin pembuat.
6. Tidak ada endpoint revoke/extend; kode hangus otomatis saat kedaluwarsa atau setelah dipakai sekali.

## 11. Data Access & Query Patterns

- ORM lane: `db.orm.public.User` / `db.orm.public.Transaction` / `db.orm.public.InviteCode` (`.where().first()`, `.create()`, `.update()`, `.include()`, `.orderBy()`, `.limit()`, `.all()`).
- SQL builder lane untuk row lock: `tx.sql.public.User.select('id','balance').where((f, fns) => ...).forUpdate().build()` lalu `tx.query(plan)`.
- Row lock invite saat registrasi: `tx.sql.public.InviteCode.select('id','usedAt','expiresAt').where((f, fns) => fns.eq(f.code, code)).forUpdate().build()`.
- Metrik total transaksi: `db.orm.public.Transaction.aggregate((a) => ({ total: a.count() }))`.
- Daftar invite: `include('createdBy').include('usedBy')`, urut `createdAt desc`, limit 100; status (`active`/`used`/`expired`) diturunkan di lapisan data.
- Riwayat: dua query (masuk via `receiverId`, keluar via `senderId`) masing-masing `include('sender')` / `include('receiver')`, lalu digabung, diurutkan, dipotong 25.
- Tidak ada `db.close()` di request handler (pool hidup selama proses); `db.close()` hanya di script seed.

## 12. Financial Integrity & Security (status aktual)

Sudah diterapkan:

1. Semua perubahan saldo memakai database transaction (`db.transaction`).
2. Row-level lock `FOR UPDATE` pada operasi saldo.
3. Perubahan saldo + pencatatan transaksi atomic.
4. Saldo tidak boleh negatif (transfer & debit).
5. Nominal > 0, maksimal 2 desimal.
6. Perhitungan uang memakai integer cents (`BigInt`), bukan floating point; DB memakai `Decimal(15,2)`.
7. `userId`, `senderId`, `isAdmin`, dan `balance` tidak pernah dipercaya dari client.
8. Identitas user berasal dari session JWT terverifikasi + data DB.
9. Otorisasi admin diperiksa di server.
10. Error response tidak membocorkan detail internal (pesan generik 500).
11. Cookie `httpOnly` + `sameSite=lax` + `secure` di production.
12. Invite dikonsumsi secara atomik: lock `FOR UPDATE`, cek `usedAt`/`expiresAt` di dalam transaksi, update `usedAt` + `usedById` bersamaan dengan pembuatan user.
13. Kode invite dibuat server-side (bukan dari client), input dinormalisasi, dan master code hanya berfungsi sebagai fallback.

**Belum diterapkan (gap yang diketahui):**

- Kolom `reference` unik / idempotency key untuk mencegah request duplikat (double submit masih mungkin menghasilkan dua transaksi).
- CSRF token eksplisit (mitigasi saat ini hanya `sameSite=lax` + `httpOnly`).
- Rate limiting pada login/register/transfer/admin.
- Quick-login demo dan master invite code dimatikan secara default saat `NODE_ENV=production`; keduanya harus diaktifkan eksplisit lewat env.
- Audit admin memakai relasi `receiverId`, bukan kolom `adminId` terpisah.
- Debit admin mengurangi saldo target tanpa mengkredit admin (lihat §10) — konsisten dengan top-up yang juga "mencetak" saldo simulasi.
- Invite code belum bisa dicabut/diperpanjang dari UI; tidak ada pengiriman email otomatis.
- `/login` tidak auto-redirect bila user sudah login.
- Notifikasi belum punya status read/unread (badge dihitung dari event terbaru dan tidak “cleared” setelah dibuka); belum ada push/email.
- Invite codes tidak dimasukkan ke bottom nav (tetap di Settings + tile dashboard admin) agar nav 4 tab sesuai kit.

## 13. Demo Accounts & Seeder

`prisma/seed.ts`, dijalankan via `npm run db:seed` (`tsx prisma/seed.ts`). Idempotent: bila `admin@usdolla.test` sudah ada, seed dilewati.

| Role | Email | Password | Balance |
|---|---|---|---:|
| Admin | `admin@usdolla.test` | `password123` | $1,000.00 |
| User | `alex@usdolla.test` | `password123` | $250.00 |
| User | `sarah@usdolla.test` | `password123` | $100.00 |

Tiga transaksi awal (konsisten dengan saldo):

1. `TOPUP` alex $300.00 — "Initial sandbox top-up"
2. `TRANSFER` alex → sarah $50.00 — "Coffee run"
3. `TOPUP` sarah $50.00 — "Top-up before the demo"

Seed memakai UUID tetap, `createdAt` tersebar (7/3/2/1 hari lalu), dan satu `db.transaction` untuk semua insert. Tidak ada konfigurasi `"prisma": { "seed": ... }` di `package.json` (tidak didukung alur Prisma 8 ini); digunakan script npm.

Seeder tidak membuat invite code. Kode undangan dibuat dari `/admin/invites` setelah login sebagai admin.

## 14. Scripts

| Script | Perintah | Fungsi |
|---|---|---|
| `npm run dev` | `next dev` | Dev server (Turbopack) |
| `npm run build` | `prisma contract emit` + `next build` (via `prebuild`) | Build produksi |
| `npm run start` | `next start` | Serve build produksi |
| `npm run lint` | `eslint` | Lint (generated/vendored di-ignore) |
| `npm run contract:emit` | `prisma contract emit` | Generate `contract.json` + `contract.d.ts` |
| `npm run db:seed` | `tsx prisma/seed.ts` | Seed demo (idempotent) |
| `npm run postinstall` | `prisma skills sync \|\| exit 0` | Sinkron skill Prisma |

Perintah DB satu kali: `npx prisma db init --yes` (setelah `contract emit`).

## 15. Environment Variables

`.env` (tidak di-commit) dan `.env.example` (template):

| Variable | Wajib | Contoh |
|---|---|---|
| `DATABASE_URL` | ya | `postgresql://usdolla:usdolla_dev_2026@localhost:5432/usdolla_mvp?schema=public` |
| `JWT_SECRET` | ya | string acak panjang (ganti sebelum deploy) |
| `INVITE_CODE` | tidak | `VIP2026` untuk dev; kosongkan di production |
| `ALLOW_DEMO_LOGIN` | tidak | `true` di dev; production default `false` |
| `ALLOW_MASTER_INVITE` | tidak | `true` di dev; production default `false` |
| `ALLOW_DEMO_SEED` | tidak | harus `true` untuk menjalankan seed demo saat production |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | tidak | dipakai `npm run bootstrap:admin` |

Tidak ada `AUTH_SECRET`; nama variabel yang dipakai adalah `JWT_SECRET`.

## 16. Local Setup (environment saat ini)

1. PostgreSQL 15 berjalan di `localhost:5432` (dijalankan via `pg_ctl`; service `postgresql-x64-15` butuh hak admin untuk start).
2. Role DB: `usdolla` / `usdolla_dev_2026`; database: `usdolla_mvp` (owner `usdolla`).
3. Alur: `npm install` → `npx prisma contract emit` → `npx prisma db init --yes` → `npm run db:seed` → `npm run dev`.

## 17. Verification Status

Sudah dijalankan dan lulus:

- `npx tsc --noEmit` — tanpa error.
- `npm run lint` — bersih (generated Prisma & folder skill dikecualikan).
- `npm run build` — sukses; route: `/`, `/activity`, `/notifications`, `/settings`, `/card`, `/admin`, `/admin/invites` PPR (◐), `/login` dan `/register` statis (○), semua API dinamis (ƒ).
- Smoke test API (dev server):
  - login benar 200; password salah 401.
  - quick-login alex 200; demo invalid 400.
  - register kode salah 403, kode master benar 201, email duplikat 409.
  - invite manual (input lowercase) → 201, ternormalisasi uppercase; registrasi dengan kode itu → 201.
  - reuse kode yang sudah dipakai → 403 “already been used”.
  - invite hasil generate → registrasi 201; invite kedaluwarsa → 403 “expired”; kode tidak dikenal → 403 “invalid”.
  - master code `vip2026` (lowercase) → 201 (fallback case-insensitive).
  - admin membuat user langsung → 201; email duplikat → 409; non-admin memanggil endpoint users/invites → 403.
  - top-up `0.99` → 400, `10000.01` → 400, `10000` → 200, `0.001` → 400.
  - transfer sukses 200; saldo kurang 422; self-transfer 400; nominal `0.001` → 400.
  - admin adjust sebagai user 403; sebagai admin 200 (credit & debit).
  - logout 303 + cookie terhapus.
- Render halaman `/`, `/activity`, `/notifications`, `/settings`, `/card`, `/admin`, dan `/admin/invites` dicek di dev server (saldo, riwayat, notifikasi, metrik, daftar akun, status invite tampil benar).
- UI redesign diverifikasi dengan screenshot headless Edge pada viewport **375×812** (DPR 2) untuk `/login`, `/register`, dashboard user/admin, `/activity`, `/notifications`, `/settings`, `/card`, `/admin`, `/admin/invites`; semua memakai sheet putih `Rectangle 33` dan tidak ada horizontal overflow.
- Icon asli hasil ekspor FigCraft (14 SVG di `public/icons/`) dicek render-nya di tile, nav, bell, back, dan eye; font Poppins memakai skala 24/20/16/14/12.
- Login lewat form asli berhasil (Sarah → `/`, greeting tampil); tile `Send` di dashboard membuka sheet, close membersihkan query, dan membuka lagi berhasil.
- Recipient picker transfer diuji: fokus field memuat `Alex Admin` + `Sarah Chen`, pencarian `sarah` menyisakan satu hasil, klik hasil mengisi email dan menutup dropdown; submit transfer tetap sukses.
- Back button memakai history: Home → Settings → back = Home; Home → Card → back = Home (bukan hard-code Settings); direct load `/settings` → back fallback ke `/`.
- Bell di dashboard selalu `href="/notifications"`; halaman notifikasi user dan admin tampil, badge menghitung notifikasi terbaru.
- Activity filter `?filter=in` hanya menampilkan transaksi masuk; nav menandai tab `Activity` aktif; balance card besar sudah dihapus dan diganti summary Balance/In/Out.
- Logout: dialog `Sign out?` muncul, `Cancel` menutup, konfirmasi `Sign out` mengarah ke `/login` dan cookie session hilang.
- Setelah logout lalu menekan Back, browser tidak menampilkan lagi halaman Settings/dialog lama: `PageShowGuard` memaksa reload saat halaman dipulihkan dari bfcache, dan server mengarahkan kembali ke `/login`.
- `npm run build` — sukses dengan `output: "standalone"`; `.next/standalone/server.js` terbentuk.
- Docker/VPS files disiapkan: `Dockerfile` (runner + migrator), `docker-compose.yml` (`app-network` external), `.dockerignore`, `DEPLOY.md`, `scripts/bootstrap-admin.ts`.
- Production gating: build `login.html` tidak memuat blok “Demo access”; `ALLOW_DEMO_LOGIN`/`ALLOW_MASTER_INVITE` default false saat `NODE_ENV=production`; seed demo menolak jalan di production.
- Alur UI top-up dan transfer diuji sampai success screen (`Top-up successful!`, `Transfer successful!`), lalu data uji dibersihkan.
- Data uji dibersihkan; database dikembalikan ke kondisi seed awal (3 user, 0 invite, saldo $1.000 / $250 / $100).

Acceptance yang belum diuji otomatis: double-submit/idempotency (belum ada mekanismenya), rate limiting, dan CSRF (belum diimplementasikan).

## 18. Definition of Done

| Kriteria | Status |
|---|---|
| Authentication berfungsi | ✅ |
| Invite-only registration | ✅ |
| User Dashboard | ✅ |
| Sandbox Top-Up | ✅ |
| P2P Transfer (atomic, row lock) | ✅ |
| Activity feed dari database | ✅ |
| Activity page dengan filter All/In/Out | ✅ |
| Notifications page dari bell | ✅ |
| Back button mengikuti history browser | ✅ |
| Settings page + logout confirmation | ✅ |
| Card detail page (sandbox preview) | ✅ |
| UI mengikuti kit iBank/FinPay (font, icon, sheet putih) | ✅ |
| Admin Console | ✅ |
| Admin balance adjustment | ✅ |
| Admin membuat user langsung | ✅ |
| Invite code management (single-use, maks 24 jam) | ✅ |
| Proteksi server-side (page & API) | ✅ |
| Tidak ada tombol utama placeholder | ✅ |
| Build produksi | ✅ |
| Docker/VPS deployment files | ✅ |
| Live deploy `usdolla.db-ku.com` | ⏳ belum dieksekusi di VPS |
| Dokumentasi menjalankan project (`README.md`) | ✅ |

## 19. Product Boundary

Tidak ada: uang sungguhan, payment gateway, integrasi rekening bank, penarikan dana, penukaran saldo, atau klaim nilai finansial. Quick demo login dan top-up tanpa sumber dana adalah bagian dari simulasi closed-test.

## 20. Production Deployment (VPS)

Target: Hetzner VPS, domain `usdolla.db-ku.com`, reverse proxy Nginx Proxy Manager (`nginx-proxy`), database container existing `postgres-db`, shared network `app-network`.

- `Dockerfile` multi-stage: `deps` → `builder` → `runner` (Next standalone) dan target `migrator` untuk `prisma db init` + bootstrap admin.
- `docker-compose.yml`: service `app` (tidak publish port, attach `app-network`) plus service `migrate`/`bootstrap` dengan profile `tools`.
- `npm run bootstrap:admin`: membuat admin production dari `ADMIN_EMAIL` / `ADMIN_PASSWORD`; bukan seed demo.
- `npm run db:seed` menolak berjalan saat `NODE_ENV=production` kecuali `ALLOW_DEMO_SEED=true`.
- Langkah lengkap ada di `DEPLOY.md`.
- Production env: `ALLOW_DEMO_LOGIN=false`, `ALLOW_MASTER_INVITE=false`, `INVITE_CODE=` kosong.
