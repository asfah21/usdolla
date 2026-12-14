# Deploy USDolla on the Hetzner VPS

Target:

- App: `https://usdolla.db-ku.com`
- Container: `usdolla-app`
- Reverse proxy: `nginx-proxy` (Nginx Proxy Manager)
- Database: existing `postgres-db` container
- Shared Docker network: `app-network`

No new Postgres container is created. No app port is published to the host.

## 1. Prepare the shared network

```bash
docker network inspect app-network \
  --format '{{range .Containers}}{{.Name}} {{end}}'
```

The output should include `postgres-db` and `nginx-proxy`. Connect them if missing:

```bash
docker network connect app-network postgres-db
docker network connect app-network nginx-proxy
```

## 2. Create the database

Inspect the Postgres superuser name:

```bash
docker exec postgres-db env | grep POSTGRES
```

Create the role and database (replace the password):

```bash
docker exec -it postgres-db psql -U postgres -c \
  "CREATE ROLE usdolla LOGIN PASSWORD 'CHANGE_ME';"

docker exec -it postgres-db psql -U postgres -c \
  "CREATE DATABASE usdolla_mvp OWNER usdolla;"
```

If `usdolla_mvp` already exists, skip the database command.

## 3. Create `/opt/usdolla/.env`

```env
NODE_ENV=production
DATABASE_URL=postgresql://usdolla:CHANGE_ME@postgres-db:5432/usdolla_mvp?schema=public
JWT_SECRET=GENERATE_A_LONG_RANDOM_STRING
INVITE_CODE=
ALLOW_DEMO_LOGIN=false
ALLOW_MASTER_INVITE=false
ALLOW_DEMO_SEED=false

ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=A_STRONG_PASSWORD_AT_LEAST_12_CHARS
ADMIN_NAME=USDolla Admin
```

Generate the JWT secret with:

```bash
openssl rand -hex 48
```

`.env` is gitignored. Do not commit it.

## 4. Build and initialize

```bash
cd /opt/usdolla
docker compose build app
docker compose --profile tools build migrate
docker compose --profile tools run --rm migrate
docker compose --profile tools run --rm bootstrap
docker compose up -d app
```

Verify:

```bash
docker compose ps
docker compose logs -f app
```

`migrate` runs `prisma db init --yes` against the production database.
`bootstrap` creates the first admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

Do **not** run `npm run db:seed` in production: it creates demo accounts with
the public password `password123`.

## 5. Nginx Proxy Manager

Open the NPM admin (port 81 is bound to localhost; use an SSH tunnel):

```bash
ssh -L 81:127.0.0.1:81 root@SERVER_IP
```

Then open `http://localhost:81` and add a Proxy Host:

- Domain Names: `usdolla.db-ku.com`
- Scheme: `http`
- Forward Hostname / IP: `usdolla-app`
- Forward Port: `3000`
- Block Common Exploits: on
- Websockets: off
- SSL: Request a new certificate, Force SSL on

## 6. DNS

At the `db-ku.com` DNS provider:

```text
Type  : A
Name  : usdolla
Value : SERVER_PUBLIC_IP
TTL   : 300
```

Get the public IP with:

```bash
curl -4 ifconfig.me
```

If Cloudflare is used, set the record to DNS-only until the first Let's Encrypt
certificate is issued, then proxy it if desired.

## 7. Smoke test

1. Open `https://usdolla.db-ku.com/login`.
2. Sign in with the bootstrap admin.
3. Create the first invite code at `/admin/invites`.
4. Register a tester with that code.
5. Test top-up, send/receive, Activity, and admin adjustment.
6. Confirm that the Quick Demo access block is absent in production.

## 8. Backups

```bash
mkdir -p /opt/backups
docker exec postgres-db pg_dump -U usdolla usdolla_mvp \
  | gzip > "/opt/backups/usdolla-$(date +%F).sql.gz"
```

Add it to cron if needed.

## 9. Update deployment

```bash
cd /opt/usdolla
git pull
docker compose build app
docker compose up -d app
```

Run `migrate` again after a schema change.
