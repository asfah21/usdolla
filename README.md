# USDolla — closed-test Digital US Dollar wallet

A mobile-first sandbox wallet built for a closed beta. Buy Digital US Dollas
(1 DUSD = $1), send them peer-to-peer, and track every movement. Admins can
inspect all testers and adjust balances manually.

> Sandbox only: no real money, no payment rails, invite-only registration.

## Stack

- **Next.js 16** App Router with Cache Components / PPR (`cacheComponents: true`)
- **Tailwind CSS 4** with a light indigo banking theme (Poppins, mobile-first)
- **Figma-to-code assets** — icons and illustrations exported from the iBank/FinPay kit via FigCraft
- **Prisma 8** contract-first (`prisma/contract.prisma` → `prisma/contract.json` / `.d.ts`)
- **PostgreSQL 15** via `@prisma/orm-postgres`
- **Auth** JWT (`jose`) in an HTTP-only `session` cookie, passwords hashed with `bcryptjs`

## Features

- Invite-only registration with single-use admin-issued codes (1–24 hour expiry); `INVITE_CODE` remains a master fallback
- Email + password login plus one-click demo logins
- Balance card: “Digital US Dolla Balance ($1 = 1 DUSD)”
- Top-up from $1.00 to $10,000.00 per operation
- P2P transfer by searchable recipient picker (name or email) with an optional note
- Atomic transfers: `SELECT ... FOR UPDATE` row locks, no overdraft, sender ≠ receiver
- Grouped transaction history (Today / Yesterday / date) with the kit’s coloured icons
- Dedicated **Activity** page with All / In / Out filters and a compact Balance/In/Out summary
- **Notifications** page opened from the bell (incoming money, invite usage, new testers)
- Mobile app shell: greeting header, gradient DUSD card, quick-action tiles, and the kit’s four-tab bottom nav (Home / Activity / Card / Settings)
- **Settings** page (account, card, admin tools, sign out) and **Card** detail page
- Logout confirmation dialog (“Sign out?” / Cancel / Sign out)
- History-aware back buttons on secondary pages (returns to the real previous page, with a safe fallback)
- Success screens with illustrations after top-up and transfer
- Admin console: metrics, all accounts, direct tester creation, Credit/Debit adjustments recorded as `ADMIN_ADJUST`
- Invite-code management: generate or enter a code manually, set expiry, see active/used/expired status

## Getting started

### 1. Database

```sql
CREATE ROLE usdolla LOGIN PASSWORD 'usdolla_dev_2026';
CREATE DATABASE usdolla_mvp OWNER usdolla;
```

### 2. Environment

```bash
cp .env.example .env
```

| Variable              | Purpose                                                  |
| --------------------- | -------------------------------------------------------- |
| `DATABASE_URL`        | PostgreSQL connection string                             |
| `JWT_SECRET`          | HS256 signing secret for session cookies                 |
| `INVITE_CODE`         | Master invite fallback (leave empty in production)       |
| `ALLOW_DEMO_LOGIN`    | `true` only for demo/staging; production defaults false  |
| `ALLOW_MASTER_INVITE` | `true` only for demo/staging; production defaults false  |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | Used by `npm run bootstrap:admin` in production |

### 3. Install, migrate, seed

```bash
npm install
npx prisma contract emit   # generate prisma/contract.json + contract.d.ts
npx prisma db init --yes   # apply the contract to the database
npm run db:seed            # demo users + 3 transactions
npm run dev
```

Open <http://localhost:3000>.

### Demo accounts

| Email                | Password      | Role  | Balance   |
| -------------------- | ------------- | ----- | --------- |
| `admin@usdolla.test` | `password123` | Admin | $1,000.00 |
| `alex@usdolla.test`  | `password123` | User  | $250.00   |
| `sarah@usdolla.test` | `password123` | User  | $100.00   |

The login page also has one-click demo buttons for Alex and the admin **in development**.
In production they are hidden, and `ALLOW_DEMO_LOGIN=false` disables the API too.

`npm run db:seed` refuses to run when `NODE_ENV=production` unless
`ALLOW_DEMO_SEED=true`; use `npm run bootstrap:admin` for a production admin.

## Scripts

| Script                  | Description                                  |
| ----------------------- | -------------------------------------------- |
| `npm run dev`           | Start the dev server                         |
| `npm run build`         | Emit the contract, then production build     |
| `npm run start`         | Serve the production build                   |
| `npm run lint`          | ESLint                                       |
| `npm run contract:emit` | Regenerate `prisma/contract.json` + `.d.ts`  |
| `npm run db:seed`       | Seed demo accounts (dev only, idempotent)    |
| `npm run bootstrap:admin` | Create the first production admin from env |

## Deploy

The VPS deployment guide (Hetzner + existing `postgres-db` + `nginx-proxy` +
`app-network` + `usdolla.db-ku.com`) is in [`DEPLOY.md`](./DEPLOY.md).

Docker files:

- `Dockerfile` — multi-stage, Next standalone runner + migrator target
- `docker-compose.yml` — app + one-off migrate/bootstrap services
- `.dockerignore`

Production `.env` must set `ALLOW_DEMO_LOGIN=false`,
`ALLOW_MASTER_INVITE=false`, and an empty `INVITE_CODE`.

## API

| Route                    | Method | Notes                                              |
| ------------------------ | ------ | -------------------------------------------------- |
| `/api/auth/login`        | POST   | `{ email, password }`                              |
| `/api/auth/quick-login`  | POST   | `{ demo: "alex" \| "admin" }`                      |
| `/api/auth/register`     | POST   | `{ name, email, password, inviteCode }`            |
| `/api/auth/logout`       | POST   | Clears the session cookie                          |
| `/api/topup`             | POST   | `{ amount }` — $1–$10,000                           |
| `/api/transfer`          | POST   | `{ email, amount, note? }` - atomic, no overdraft   |
| `/api/transfer/recipients` | GET  | `?q=` - search testers (authenticated)              |
| `/api/admin/adjust`      | POST   | `{ userId, direction, amount, note }` — admin only |
| `/api/admin/users`       | POST   | `{ name, email, password, isAdmin? }` — admin only |
| `/api/admin/invites`     | POST   | `{ code?, durationHours?, note? }` — admin only    |

## Implementation notes

- Prisma 8 returns `numeric` columns (balances, amounts) as **strings**. All money
  math is done in integer cents (`src/lib/money.ts`) to avoid float errors.
- `prisma/contract.prisma` is the source of truth; `contract.json` and
  `contract.d.ts` are generated and imported by `prisma/db.ts`.
- With Cache Components enabled, pages read cookies inside `<Suspense>` so the
  static shell can prerender; mutations call `router.refresh()` to re-stream data.
- Debit adjustments are recorded with the acting admin as receiver so every ledger
  entry has a counterparty.
- Invite codes are consumed inside the registration transaction with `FOR UPDATE`;
  used or expired codes return 403. `INVITE_CODE` stays as a master fallback.
