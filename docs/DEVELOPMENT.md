# Local development setup (Windows)

## Prerequisites

Install Node.js 22 LTS, Git, and pnpm 10. Open PowerShell in the project directory after cloning.

## 1. Clone and install

```powershell
git clone https://github.com/lewismoronya-del/project-04-neighborhood-investment-app.git
cd project-04-neighborhood-investment-app
corepack enable
pnpm install
```

## 2. Start the frontend

```powershell
pnpm dev:web
```

Open http://localhost:5173.

## 3. Create the D1 database

Authenticate Wrangler with your Cloudflare account:

```powershell
pnpm --filter @project-04/api exec wrangler login
pnpm --filter @project-04/api exec wrangler d1 create project-04-db
```

Copy the returned database ID into `workers/api/wrangler.toml`, replacing `REPLACE_WITH_CLOUDFLARE_D1_DATABASE_ID`.

## 4. Configure local Worker secrets

Copy the template:

```powershell
Copy-Item workers/api/.dev.vars.example workers/api/.dev.vars
```

Generate a secret locally (do not paste it into GitHub):

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Put the generated value in `workers/api/.dev.vars` as `BETTER_AUTH_SECRET`. Keep `BETTER_AUTH_URL=http://localhost:8787` and `WEB_ORIGIN=http://localhost:5173` for local development.

## 5. Run the API

In a second PowerShell window:

```powershell
pnpm dev:api
```

Check http://localhost:8787/api/v1/health. A successful D1 connection should report `database: "connected"`.

## 6. Database migrations

Do not apply application migrations until the Better Auth schema and the app migration sequence have been generated and reviewed together. This avoids foreign-key references to an incorrect Better Auth schema. The application uses Cloudflare D1 (SQLite), not PostgreSQL.

## 7. Tests

After dependencies are installed and test scripts are present:

```powershell
pnpm typecheck
pnpm build
pnpm test
```

## Notes

- Local `.dev.vars` and all real secrets are ignored by Git.
- The first seeded instruments and prices will be synthetic fixtures, explicitly marked TEST/SIMULATED.
- Never use the test prices as investment advice or as representations of actual NSE prices.
- Do not connect real-money deposits or brokerage execution to this MVP.
